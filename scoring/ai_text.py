"""Have Gemini reword the dashboard's template sentences, once, ahead of time.

The website never calls the model: it reads data/engine/ai_text.json, which maps
each template sentence to its accepted rewording. A rewording is kept only if it
passes the checks below; otherwise the template sentence stays on screen.

Only the sentences are sent. They hold no names, and all of the data is synthetic.
The key is read from GEMINI_API_KEY (environment or .env.local) and never printed.

Run from the repo folder:
    python -m scoring.ai_text --dry-run   how much would be sent, no calls
    python -m scoring.ai_text --trial     one request, shows before and after
    python -m scoring.ai_text             the rest; safe to stop and run again
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MEMBERS = ROOT / "data" / "engine" / "members.json"
OUT = ROOT / "data" / "engine" / "ai_text.json"

MODEL = "gemini-3.5-flash-lite"
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
BATCH_TEXTS = 8                # texts per request
BATCH_CHARS = 1600             # and never more text than this
PAUSE = 6                      # seconds between requests, about 10 a minute
RETRY_WAITS = [20, 45, 90]     # seconds, for a busy or rate limited service
FIELDS = ["reasonShort", "transactionSummary", "surveyNote"]

PROMPT = 3                     # raise this to redo every sentence after changing the wording below
INSTRUCTION = (
    "You rewrite short notes about a coop member so they read like a colleague "
    "explaining them aloud. Write warm, plain, full sentences and join related "
    "facts. Change the sentence structure; do not copy the note word for word. "
    "Keep every number, date, amount, and topic name exactly as written and in "
    "the same order. Keep the words 'overdue', 'low', 'under', 'less than', "
    "'no', and 'not' wherever the note has them. Add nothing: no advice, no "
    "judgement about the person, no new facts. Stay close to the same length. "
    "Do not use dashes to join clauses. Example note: 'PHP 500 overdue. Savings "
    "cover under 1 month of installments. Overall 40.' Example rewrite: 'This "
    "member has PHP 500 overdue, and their savings cover under 1 month of "
    "installments. The overall score is 40.' Give the overall score its own "
    "sentence: never say the other facts cause it or add up to it. Return one "
    "item for each input, with the same i."
)
SCHEMA = {
    "type": "ARRAY",
    "items": {
        "type": "OBJECT",
        "properties": {"i": {"type": "INTEGER"}, "text": {"type": "STRING"}},
        "required": ["i", "text"],
    },
}

NUMBER = re.compile(r"\d[\d,]*(?:\.\d+)?")
TOPICS = re.compile(r"day-to-day|resilience|goals|confidence", re.I)
MONTHS = re.compile(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b")
NEGATION = re.compile(r"\b(?:no|not|nothing|none|never|without)\b|n't\b", re.I)
# words whose presence must not change, so a meaning cannot quietly flip
KEPT = ["overdue", "low", "weakest", "under", "less than", "rough", "90 days"]
BANNED = re.compile(
    r"creditworth|eligib|approv|denied|deny|risk|loan|borrow|trustworth|reliabl|responsib"
    r"|should|recommend|advis|excellent|poor|bad\b|worr|concern|struggl|—|–",
    re.I,
)


# phrases that would claim the other facts produce a score
CAUSE = re.compile(
    r"\b(?:bring(?:s|ing)?|put(?:s|ting)?|result(?:s|ing)?|lead(?:s|ing)?|giv(?:es|ing)|mak(?:es|ing)"
    r"|because|therefore|thus|due to|for an overall|with an overall|for a total)\b",
    re.I,
)


def has(word, text):
    return re.search(rf"\b{word}\b", text, re.I) is not None


def problem(original, new):
    """Why a rewording is rejected, or None if it can be used."""
    if not new or len(new) > len(original) * 1.4 + 30:
        return "empty or much longer"
    if [n.replace(",", "") for n in NUMBER.findall(original)] != [n.replace(",", "") for n in NUMBER.findall(new)]:
        return "numbers changed"
    if [t.lower() for t in TOPICS.findall(original)] != [t.lower() for t in TOPICS.findall(new)]:
        return "topics changed"
    if MONTHS.findall(original) != MONTHS.findall(new):
        return "dates changed"
    if bool(NEGATION.search(original)) != bool(NEGATION.search(new)):
        return "a 'no' or 'not' was added or lost"
    for word in KEPT:
        if has(word, original) != has(word, new):
            return f"'{word}' was added or lost"
    if CAUSE.search(new) and not CAUSE.search(original):
        return "claims that one fact causes another"
    banned = BANNED.search(new)
    if banned and not BANNED.search(original):
        return f"uses '{banned.group(0)}'"
    return None


def pending(records, done):
    """Template sentences without a rewording yet, lowest scores first."""
    texts = {}
    for record in sorted(records, key=lambda r: (r["overallScore"], r["id"])):
        for field in FIELDS:
            text = record.get(field, "")
            if text and text not in done:
                texts[text] = None
    return list(texts)


def batches(texts):
    batch, size = [], 0
    for text in texts:
        if batch and (len(batch) == BATCH_TEXTS or size + len(text) > BATCH_CHARS):
            yield batch
            batch, size = [], 0
        batch.append(text)
        size += len(text)
    if batch:
        yield batch


def api_key():
    key = os.environ.get("GEMINI_API_KEY", "")
    env = ROOT / ".env.local"
    if not key and env.exists():
        for line in env.read_text(encoding="utf-8-sig").splitlines():
            name, _, value = line.partition("=")
            if name.strip() == "GEMINI_API_KEY":
                key = value.strip().strip("\"'")
    if not key:
        sys.exit("No GEMINI_API_KEY in the environment or .env.local.")
    return key


class Stop(Exception):
    """Something a retry will not fix. What is already saved is kept."""


def post(body, key):
    request = urllib.request.Request(
        URL, data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": key},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def ask(batch, key):
    """({index: rewording}, tokens used). Retries a busy service, then gives up."""
    config = {"responseMimeType": "application/json", "responseSchema": SCHEMA,
              "maxOutputTokens": 2000, "thinkingConfig": {"thinkingLevel": "minimal"}}
    body = {
        "systemInstruction": {"parts": [{"text": INSTRUCTION}]},
        "contents": [{"role": "user", "parts": [{"text": json.dumps(
            [{"i": i, "text": t} for i, t in enumerate(batch)])}]}],
        "generationConfig": config,
    }
    waits = list(RETRY_WAITS)
    while True:
        try:
            reply = post(body, key)
            break
        except urllib.error.HTTPError as error:
            detail = error.read().decode(errors="replace")
            if error.code == 400 and "thinking" in detail.lower() and "thinkingConfig" in config:
                del config["thinkingConfig"]
                continue
            if error.code == 429 and "perday" in detail.lower().replace("_", "").replace(" ", ""):
                raise Stop("The daily free limit is used up. Run again after it resets.")
            if error.code not in (429, 500, 503) or not waits:
                raise Stop(f"Gemini answered {error.code}: {detail[:400]}")
            why = f"Gemini answered {error.code}"
        except (urllib.error.URLError, TimeoutError) as error:
            if not waits:
                raise Stop(f"Could not reach Gemini: {error}")
            why = "Could not reach Gemini"
        wait = waits.pop(0)
        print(f"  {why}. Trying again in {wait} seconds.")
        time.sleep(wait)
    tokens = reply.get("usageMetadata", {}).get("totalTokenCount", 0)
    try:
        parts = reply["candidates"][0]["content"]["parts"]
        items = json.loads("".join(p.get("text", "") for p in parts if not p.get("thought")))
        return {item["i"]: item["text"].strip() for item in items}, tokens
    except (KeyError, IndexError, TypeError, ValueError, AttributeError):
        return {}, tokens


def save(rewrites):
    OUT.write_text(json.dumps(
        {"synthetic": True, "model": MODEL, "prompt": PROMPT, "rewrites": rewrites}, indent=2, ensure_ascii=False,
    ) + "\n", encoding="utf-8")


def main():
    options = argparse.ArgumentParser(description="Reword the dashboard sentences with Gemini.")
    options.add_argument("--dry-run", action="store_true", help="count only, no calls")
    options.add_argument("--trial", action="store_true", help="one request, show the results")
    args = options.parse_args()

    records = json.loads(MEMBERS.read_text(encoding="utf-8"))["data"]
    saved = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    rewrites = saved["rewrites"] if saved.get("prompt") == PROMPT else {}
    work = list(batches(pending(records, rewrites)))
    chars = sum(len(t) for batch in work for t in batch)
    print(f"{len(rewrites)} sentences done. {sum(map(len, work))} to do in {len(work)} requests, "
          f"roughly {len(work) * 1200:,} tokens in all.")
    if args.dry_run or not work:
        return

    key = api_key()
    used = kept = rejected = 0
    if args.trial:
        work = work[:1]
    try:
        for n, batch in enumerate(work, 1):
            if n > 1:
                time.sleep(PAUSE)
            answers, tokens = ask(batch, key)
            used += tokens
            for i, original in enumerate(batch):
                new = answers.get(i, "")
                why = problem(original, new)
                if why is None:
                    rewrites[original] = new
                    kept += 1
                else:
                    rejected += 1
                if args.trial:
                    print(f"\nTemplate: {original}\nGemini:   {new}\n" + ("Kept." if why is None else f"Rejected: {why}."))
            save(rewrites)
            print(f"Request {n} of {len(work)}: {kept} kept, {rejected} rejected, {used:,} tokens so far.")
    except Stop as stop:
        print(stop)
    except KeyboardInterrupt:
        print("Stopped.")
    print(f"Saved {len(rewrites)} rewordings to {OUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
