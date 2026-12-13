"""Make up the help requests for the demo. SYNTHETIC: no member asked for anything.

A topic is only given to a member whose figures support it, so the page stays
believable. That also means no pattern in these requests is a finding.
The seed is fixed, so every run writes the same file.

Run from the repo folder:  python -m scoring.help_requests
"""
import csv
import json
import random
from datetime import datetime, timedelta, timezone
from pathlib import Path

from scoring import credit

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "data"
MEMBERS = ROOT / "data" / "engine" / "members.json"
OUT = DATA / "help_requests.csv"

SEED = 2026
ANSWERED = 5                  # the oldest requests are marked answered
MANILA = timezone(timedelta(hours=8))
FIRST_DAY = datetime(2026, 12, 1, tzinfo=MANILA)
DAYS = 12                     # requests fall on 1 to 12 December 2026

# topic, who can ask it, and one message per request
TOPICS = [
    ("Late payment", lambda r, f: f["overdue_amount"] >= 0.5, [
        "I am behind on my loan payment. Can we talk about how to catch up?",
        "I missed a payment and I am not sure what to do next.",
        "Can I get more time to pay the amount that is overdue?",
        "I want to settle what I owe, but not all at once. Is that possible?",
    ]),
    ("Low savings", lambda r, f: f["months_covered"] < 1, [
        "I have very little saved right now. What can I start with?",
        "I find it hard to keep money in savings. Is there a smaller way to begin?",
        "Can someone show me how to build my savings back up?",
    ]),
    ("Daily expenses", lambda r, f: (r["scoreParts"]["dayToDay"] or 100) < 40, [
        "My income has not been enough for our daily expenses lately.",
        "I keep running short before the month ends.",
        "I need help budgeting for food and bills.",
    ]),
    ("Emergency funds", lambda r, f: (r["scoreParts"]["resilience"] or 100) < 40, [
        "If something unexpected happens, I have nothing set aside.",
        "How can I prepare for an emergency? I am not ready for one.",
        "I am worried about what we would do if someone got sick.",
    ]),
    ("Savings goal", lambda r, f: r["overallScore"] >= 60, [
        "I want to save for a goal next year. Which account fits?",
        "Can someone help me plan my savings?",
    ]),
]


def make(records, figures):
    """The request rows, newest first."""
    rng = random.Random(SEED)
    chosen, used = [], set()
    for topic, fits, messages in TOPICS:
        pool = [r["id"] for r in records if r["id"] not in used and fits(r, figures[r["id"]])]
        for member, message in zip(rng.sample(pool, len(messages)), messages):
            used.add(member)
            chosen.append((member, topic, message))

    rng.shuffle(chosen)
    times = sorted(
        (FIRST_DAY + timedelta(days=rng.randrange(DAYS), hours=rng.randrange(8, 18), minutes=rng.randrange(60))
         for _ in chosen),
        reverse=True,
    )
    return [
        {
            "request_id": f"H{len(chosen) - i:03d}",
            "member_id": member,
            "topic": topic,
            "message": message,
            "created_at": when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "status": "answered" if i >= len(chosen) - ANSWERED else "unanswered",
        }
        for i, ((member, topic, message), when) in enumerate(zip(chosen, times))
    ]


def main():
    records = json.loads(MEMBERS.read_text(encoding="utf-8"))["data"]
    figures = credit.score_members(credit.load_data(DATA)).set_index("member_id").to_dict("index")
    rows = make(records, figures)
    with OUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} made up help requests to {OUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
