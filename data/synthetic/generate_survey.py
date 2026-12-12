#!/usr/bin/env python3
"""Assemble synthetic survey responses from the hand-written bank in sentence_bank.py.

All responses are synthetic. Run from the folder that holds data/members.csv and
truth/member_truth_monthly.csv:   python3 generate_survey.py
Writes data/survey_responses.txt, data/survey_index.csv and
truth/survey_sentence_truth.csv. Reads the two input files and never writes them.
"""
import csv
import datetime as dt
import random
import re
from collections import Counter, defaultdict
from pathlib import Path

import sentence_bank as B

# ------------------------------------------------------------------ settings
SEED = 20261212
ROOT = Path(".")
MEMBERS = ROOT / "data" / "members.csv"
MONTHLY = ROOT / "truth" / "member_truth_monthly.csv"
OUT_TEXT = ROOT / "data" / "survey_responses.txt"
OUT_INDEX = ROOT / "data" / "survey_index.csv"
OUT_TRUTH = ROOT / "truth" / "survey_sentence_truth.csv"

OLD_START, OLD_END = dt.date(2025, 12, 1), dt.date(2026, 8, 31)
RECENT_START, RECENT_END = dt.date(2026, 9, 1), dt.date(2026, 11, 30)

SHARE_RECENT, SHARE_OLD_ONLY = 0.35, 0.20
SHARE_TWO_DATES = 0.50
P_SECOND_ALSO_RECENT = 0.30
TOUCH_SHARES = {1: 0.12, 2: 0.28, 3: 0.42}          # the rest touch 4
INDICATOR_SENTENCES = {1: [2, 3], 2: [3, 4, 4, 5], 3: [3, 4, 4, 5, 5, 6], 4: [4, 5, 5, 6, 7]}
INDICATOR_WEIGHTS = {"D": 0.30, "R": 0.25, "G": 0.22, "C": 0.23}
SHARE_OTHER = 0.10
SHARE_AMBIGUOUS = 0.05
SHARE_IMPERFECT = 0.15
IMPERFECT_MIX = {"hopeful": 0.50, "vague": 0.28}    # the rest are off-topic
P_EVENT, P_DEBT, P_OCCUPATION = 0.85, 0.55, 0.30
MAX_REUSE = 3
P_TYPO, P_CAPITAL = 0.18, 0.25

DEMO = {  # name: (kind, survey months chosen to show the member's situation)
    "Marilou Bantayan": ("recent", ["2026-06", "2026-10"]),
    "Precy Ramos": ("old", ["2026-06", "2026-08"]),
    "Danilo Ceniza": ("old", ["2026-04", "2026-08"]),
    "Editha Solano": ("recent", ["2026-03", "2026-11"]),
    "Luz Amparo": ("old", ["2026-01", "2026-08"]),
}
TUITION_MONTHS = {"Luz Amparo": {"2026-01", "2026-08"}}   # from the Prompt 1 README

INDICATORS = ["D", "R", "G", "C"]
COLUMN = {"D": "day_to_day", "R": "resilience", "G": "goals", "C": "confidence"}
BAND_NAME = {"S": "struggling", "M": "managing", "W": "doing well"}
SENTIMENT = {"+": "positive", "=": "neutral", "-": "negative"}
OCCUPATION = {"vendor": "market vendor", "banana": "banana farmworker",
              "farmer": "rice or corn farmer", "fisher": "fisherfolk",
              "store": "sari-sari store owner", "salaried": "salaried employee"}
EVENT = {"e_funeral": "funeral", "e_hosp": "hospitalization",
         "e_lost": "lost work", "e_harvest": "poor harvest or catch"}
EVENT_TAGS = set(EVENT) | {"tuition", "debt"}

TYPOS = [("savings", "savngs"), ("enough", "enuf"), ("money", "mony"), ("really", "realy"),
         ("little", "litle"), ("because", "bec"), ("expenses", "expences"),
         ("emergency", "emergncy"), ("already", "alredy"), ("month", "mnth"), ("with", "wit"),
         ("before", "b4"), ("tomorrow", "tmrw"), ("you", "u"), ("manage", "mange"),
         ("confident", "confidnt"), ("groceries", "grocries"), ("motorbike", "motorbke"),
         ("right now", "rn"), ("thank you", "thank u"), ("future", "futre"),
         ("because", "coz"), ("please", "pls"), ("still", "stil"), ("about", "abt")]


def band(score):
    return "S" if score < 40 else "M" if score < 60 else "W"


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


# ---------------------------------------------------------------------- bank
def load_bank():
    """Parse the bank, then add a fixed set of typos and capitals to some entries."""
    entries = []

    def parse(block, kind, ind=None, bnd=None, ind2=None):
        for line in block.strip().split("\n"):
            body, _, conds = line.partition("|")
            entries.append(dict(
                mark=body[0], text=body[2:].strip(), kind=kind, ind=ind, band=bnd, ind2=ind2,
                conds={c.strip() for c in conds.split(",") if c.strip()}))

    for (ind, bnd), block in B.CELLS.items():
        parse(block, "normal", ind, bnd)
    for (ind, ind2, bnd), block in B.AMBIGUOUS.items():
        parse(block, "ambiguous", ind, bnd, ind2)
    for ind, block in B.HOPEFUL.items():
        parse(block, "hopeful", ind)
    for ind, block in B.VAGUE.items():
        parse(block, "vague", ind)
    parse(B.OTHER_START, "other_start")
    parse(B.OTHER_ANY, "other_any")
    parse(B.OTHER_END, "other_end")
    parse(B.OFFTOPIC, "offtopic")

    rng = random.Random(SEED + 1)
    seen = {e["text"] for e in entries}
    for e in entries:
        text = e["text"]
        if rng.random() < P_TYPO:
            options = [(a, b) for a, b in TYPOS if re.search(rf"\b{a}\b", text)]
            if options:
                a, b = rng.choice(options)
                text = re.sub(rf"\b{a}\b", b, text, count=1)
        if rng.random() < P_CAPITAL:
            text = text[0].upper() + text[1:]
        if text != e["text"] and text not in seen:
            seen.add(text)
            e["text"] = text
    assert len({e["text"] for e in entries}) == len(entries), "duplicate text in bank"
    return entries


def eligible(e, ctx):
    """True if the sentence does not contradict the member's situation that month."""
    c = e["conds"]
    occupations = {OCCUPATION[t] for t in c if t in OCCUPATION}
    if occupations and ctx["occupation"] not in occupations:
        return False
    for tag, event in EVENT.items():
        if tag in c and ctx["event"] != event:
            return False
    if "tuition" in c and not ctx["tuition"]:
        return False
    if "debt" in c and ctx["debt"] != "yes":
        return False
    if "nodebt" in c and ctx["debt"] != "no":
        return False
    if "steady" in c and ctx["event"] in ("lost work", "poor harvest or catch"):
        return False
    if "calm" in c and ctx["event"]:
        return False
    if "land" in c and ctx["occupation"] not in (OCCUPATION["farmer"], OCCUPATION["banana"]):
        return False
    month = int(ctx["month"][5:])
    if "nov_dec" in c and month not in (11, 12):
        return False
    if "dec_jan" in c and month not in (12, 1):
        return False
    # everyday work sentences do not fit a month with lost work or a poor harvest or catch
    if occupations and e["kind"] == "normal" and not (c & set(EVENT)):
        if ctx["event"] == "lost work":
            return False
        if ctx["event"] == "poor harvest or catch" and e["mark"] == "+":
            return False
    return True


# ------------------------------------------------------------------ who, when
def pick_respondents(rng, members):
    by_name = {m["full_name"]: m["member_id"] for m in members}
    demo_ids = {by_name[n]: v for n, v in DEMO.items()}
    others = [m["member_id"] for m in members if m["member_id"] not in demo_ids]
    rng.shuffle(others)

    n_recent = round(SHARE_RECENT * len(members))
    n_old = round(SHARE_OLD_ONLY * len(members))
    recent = [i for i, v in demo_ids.items() if v[0] == "recent"]
    old = [i for i, v in demo_ids.items() if v[0] == "old"]
    need_r, need_o = n_recent - len(recent), n_old - len(old)
    recent += others[:need_r]
    old += others[need_r:need_r + need_o]

    n_two = round(SHARE_TWO_DATES * (len(recent) + len(old)))
    pool = [i for i in recent + old if i not in demo_ids]
    two = set(rng.sample(pool, n_two - len(demo_ids))) | set(demo_ids)

    def day_in(start, end):
        return start + dt.timedelta(days=rng.randrange((end - start).days + 1))

    surveys = []
    for mid in sorted(recent + old):
        if mid in demo_ids:
            dates = [dt.date.fromisoformat(f"{m}-{rng.randint(3, 27):02d}") for m in demo_ids[mid][1]]
        else:
            is_recent = mid in recent
            first = day_in(RECENT_START, RECENT_END) if is_recent else day_in(OLD_START, OLD_END)
            dates = [first]
            if mid in two:
                also_recent = is_recent and rng.random() < P_SECOND_ALSO_RECENT
                window = (RECENT_START, RECENT_END) if also_recent else (OLD_START, OLD_END)
                second = day_in(*window)
                while abs((second - first).days) < 30 or second.month == first.month:
                    second = day_in(*window)
                dates.append(second)
        surveys += [(mid, d) for d in dates]
    return surveys, set(demo_ids)


# ------------------------------------------------------------------ assembly
def exact_list(rng, total, shares, rest):
    out = []
    for key, share in shares.items():
        out += [key] * round(share * total)
    out += [rest] * (total - len(out))
    rng.shuffle(out)
    return out


def weighted_sample(rng, items, weights, k):
    items = list(items)
    out = []
    for _ in range(k):
        pick = rng.choices(items, [weights[i] for i in items])[0]
        items.remove(pick)
        out.append(pick)
    return out


def plan_responses(rng, surveys, members, monthly, demo_ids):
    info = {m["member_id"]: m for m in members}
    truth = {(r["member_id"], r["month"]): r for r in monthly}
    plans = []
    for mid, date in surveys:
        month = date.isoformat()[:7]
        row = truth[(mid, month)]
        ctx = dict(member=mid, month=month, date=date,
                   occupation=info[mid]["occupation"], event=row["current_event"],
                   debt=row["outside_debt"],
                   tuition=month in TUITION_MONTHS.get(info[mid]["full_name"], set()),
                   bands={i: band(int(row[COLUMN[i]])) for i in INDICATORS},
                   demo=mid in demo_ids)
        plans.append(ctx)

    n = len(plans)
    touches = exact_list(rng, n, TOUCH_SHARES, 4)
    # demo members get rich responses: swap small counts with non-demo responses
    for i, p in enumerate(plans):
        if p["demo"] and touches[i] < 3:
            j = rng.choice([j for j, q in enumerate(plans) if not q["demo"] and touches[j] >= 3])
            touches[i], touches[j] = touches[j], touches[i]

    # imperfect responses; "understated" needs an indicator that is not doing well
    # part of them come from members who are struggling somewhere, since people often understate trouble
    n_flawed = round(SHARE_IMPERFECT * n)
    low = [i for i in range(n) if "S" in plans[i]["bands"].values()]
    chosen = rng.sample(low, min(len(low), round(0.45 * n_flawed)))
    chosen += rng.sample([i for i in range(n) if i not in chosen], n_flawed - len(chosen))
    kinds = exact_list(rng, len(chosen), IMPERFECT_MIX, "offtopic")
    weak = [i for i in chosen if "S" in plans[i]["bands"].values()]
    rest = [i for i in chosen if i not in weak]
    rng.shuffle(weak)
    rng.shuffle(rest)
    order = weak + sorted(rest, key=lambda i: "M" not in plans[i]["bands"].values())
    kinds.sort(key=lambda k: k != "hopeful")
    flaw = {}
    for i, kind in zip(order, kinds):
        if kind == "hopeful" and set(plans[i]["bands"].values()) == {"W"}:
            kind = "vague"
        flaw[i] = kind

    for i, p in enumerate(plans):
        k = touches[i]
        chosen_inds = weighted_sample(rng, INDICATORS, INDICATOR_WEIGHTS, k)
        p["flaw"] = flaw.get(i)
        hopeful_ind = None
        if p["flaw"] == "hopeful":
            worst = "S" if "S" in p["bands"].values() else "M"
            options = [x for x in INDICATORS if p["bands"][x] == worst]
            hopeful_ind = rng.choice(options)
            if hopeful_ind not in chosen_inds:
                chosen_inds[0] = hopeful_ind
        count = max(k, rng.choice(INDICATOR_SENTENCES[k]))
        slots = list(chosen_inds)
        while len(slots) < count:
            open_inds = [x for x in chosen_inds if slots.count(x) < 3 and x != hopeful_ind]
            if not open_inds:
                break
            slots.append(rng.choice(open_inds))
        p["slots"] = [dict(ind=x, want=None) for x in slots]
        if p["flaw"] in ("hopeful", "vague"):
            options = [s for s in p["slots"] if s["ind"] == hopeful_ind] if hopeful_ind else p["slots"]
            rng.choice(options)["want"] = p["flaw"]
        p["n_other"] = 1 if p["flaw"] == "offtopic" else 0
        p["n_other"] = max(p["n_other"], 3 - len(p["slots"]))

    # top up OTHER sentences to the target share
    total_ind = sum(len(p["slots"]) for p in plans)
    target = round(total_ind * SHARE_OTHER / (1 - SHARE_OTHER))
    have = sum(p["n_other"] for p in plans)
    room = [p for p in plans if p["n_other"] == 0 and len(p["slots"]) < 8]
    for p in rng.sample(room, max(0, target - have)):
        p["n_other"] = 1
    return plans


def assemble(rng, plans, bank):
    uses = Counter()
    said = defaultdict(set)          # member_id -> texts already used by that member
    by_cell = defaultdict(list)
    for e in bank:
        by_cell[(e["kind"], e["ind"], e["band"])].append(e)

    def available(pool, p):
        return [e for e in pool if eligible(e, p) and uses[e["text"]] < MAX_REUSE
                and e["text"] not in said[p["member"]]]

    def take(pool, p):
        low = min(uses[e["text"]] for e in pool)
        e = rng.choice([e for e in pool if uses[e["text"]] == low])
        uses[e["text"]] += 1
        said[p["member"]].add(e["text"])
        return e

    def clashes(slot, e, p):
        """Avoid a positive and a negative sentence on one indicator in one response."""
        opposite = {"+": "-", "-": "+"}.get(e["mark"])
        return any(s is not slot and s["ind"] == slot["ind"] and s.get("entry")
                   and s["entry"]["mark"] == opposite for s in p["slots"])

    # 1. ambiguous sentences: second indicator must be in the same band
    total = sum(len(p["slots"]) + p["n_other"] for p in plans)
    candidates = [(p, s) for p in plans for s in p["slots"] if s["want"] is None]
    rng.shuffle(candidates)
    need = round(SHARE_AMBIGUOUS * total)
    with_ambiguous = set()
    for p, s in candidates:
        if need == 0:
            break
        if id(p) in with_ambiguous:
            continue
        bnd = p["bands"][s["ind"]]
        pool = [e for e in available(by_cell[("ambiguous", s["ind"], bnd)], p)
                if p["bands"][e["ind2"]] == bnd]
        if pool:
            s["entry"] = take(pool, p)
            s["want"] = "ambiguous"
            with_ambiguous.add(id(p))
            need -= 1

    # 2. decide which slots mention an event, debt or the occupation
    order = list(plans)
    rng.shuffle(order)
    for p in order:
        free = [s for s in p["slots"] if s["want"] is None]
        rng.shuffle(free)

        def has(slot, tags, p=p):
            cell = by_cell[("normal", slot["ind"], p["bands"][slot["ind"]])]
            return any(e["conds"] & tags for e in available(cell, p))

        wanted = []
        if p["event"] or p["tuition"]:
            tags = {t for t, v in EVENT.items() if v == p["event"]}
            if p["tuition"]:
                wanted.append({"tuition"})
            if tags and (p["demo"] or rng.random() < P_EVENT):
                wanted.append(tags)
        if p["debt"] == "yes" and (p["demo"] or rng.random() < P_DEBT):
            wanted.append({"debt"})
        for tags in wanted:
            for s in free:
                if s["want"] is None and has(s, tags):
                    s["want"] = tags
                    break
        for s in free:
            if s["want"] is None and rng.random() < P_OCCUPATION:
                s["want"] = "occupation"
        if p["demo"] and not any(s["want"] == "occupation" for s in free):
            for s in free:
                if s["want"] is None:
                    s["want"] = "occupation"
                    break

    # 3. fill the slots
    for p in order:
        for s in p["slots"]:
            if s.get("entry"):
                continue
            ind, want = s["ind"], s["want"]
            bnd = p["bands"][ind]
            if want in ("hopeful", "vague"):
                pool = available(by_cell[(want, ind, None)], p)
                if want == "vague":
                    against = {"S": "+", "W": "-"}.get(bnd)
                    pool = [e for e in pool if e["mark"] != against] or pool
                s["entry"] = take(pool, p)
                continue
            pool = [e for e in available(by_cell[("normal", ind, bnd)], p) if not clashes(s, e, p)]
            plain = [e for e in pool if not (e["conds"] & (EVENT_TAGS | set(OCCUPATION)))]
            if isinstance(want, set):
                narrow = [e for e in pool if e["conds"] & want]
            elif want == "occupation":
                narrow = [e for e in pool if e["conds"] & set(OCCUPATION)
                          and not (e["conds"] & EVENT_TAGS)]
            else:
                narrow = []
            s["entry"] = take(narrow or plain or pool, p)

    # 4. OTHER sentences and sentence order
    for p in order:
        head, middle, tail = [], [], []
        kinds = []
        if p["flaw"] == "offtopic":
            kinds.append("offtopic")
        while len(kinds) < p["n_other"]:
            options = [k for k in ("other_start", "other_any", "other_end") if k not in kinds]
            weights = {"other_start": 0.35, "other_any": 0.25, "other_end": 0.40}
            kinds.append(rng.choices(options, [weights[k] for k in options])[0])

        groups = defaultdict(list)
        for s in p["slots"]:
            groups[s["ind"]].append(dict(
                entry=s["entry"], ind=s["ind"],
                imperfect=s["want"] in ("hopeful", "vague")))
        keys = list(groups)
        rng.shuffle(keys)
        for key in keys:
            middle += groups[key]
        if rng.random() < 0.2:          # some people jump between topics
            rng.shuffle(middle)

        for kind in kinds:
            item = dict(entry=take(available(by_cell[(kind, None, None)], p), p),
                        ind="OTHER", imperfect=kind == "offtopic")
            if kind == "other_start":
                head.append(item)
            elif kind == "other_end":
                tail.append(item)
            else:
                middle.insert(rng.randrange(len(middle) + 1), item)
        p["sentences"] = head + middle + tail
    return plans


# ------------------------------------------------------------------- outputs
def write_outputs(plans):
    plans = sorted(plans, key=lambda p: (p["date"], p["member"]))
    for p in (OUT_TEXT, OUT_INDEX, OUT_TRUTH):
        p.parent.mkdir(parents=True, exist_ok=True)
    lines, index, truth = [], [], []
    for n, p in enumerate(plans, 1):
        rid = f"SR{n:04d}"
        lines.append(". ".join(s["entry"]["text"] for s in p["sentences"]) + ".")
        index.append([rid, n, p["member"], p["date"].isoformat()])
        for k, s in enumerate(p["sentences"], 1):
            e, ind = s["entry"], s["ind"]
            truth.append([rid, k, e["text"], ind,
                          "yes" if e["kind"] == "ambiguous" else "no",
                          SENTIMENT[e["mark"]],
                          "" if ind == "OTHER" else BAND_NAME[p["bands"][ind]],
                          "yes" if s["imperfect"] else "no"])
    OUT_TEXT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    for path, header, rows in (
            (OUT_INDEX, ["response_id", "line_number", "member_id", "date"], index),
            (OUT_TRUTH, ["response_id", "sentence_no", "sentence_text", "true_indicator",
                         "ambiguous", "expressed_sentiment", "member_true_band", "imperfect"], truth)):
        with open(path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(header)
            w.writerows(rows)


# -------------------------------------------------------------------- checks
def run_checks(members, monthly, bank):
    index, truth = read_csv(OUT_INDEX), read_csv(OUT_TRUTH)
    lines = OUT_TEXT.read_text(encoding="utf-8").rstrip("\n").split("\n")
    info = {m["member_id"]: m for m in members}
    months = {(r["member_id"], r["month"]): r for r in monthly}
    by_resp = defaultdict(list)
    for r in truth:
        by_resp[r["response_id"]].append(r)
    failures = []

    def check(label, ok, detail=""):
        print(f"[{'PASS' if ok else 'FAIL'}] {label}{(' : ' + detail) if detail else ''}")
        if not ok:
            failures.append(label)

    def pct(a, b):
        return f"{a} ({100 * a / b:.1f}%)"

    print("== Required checks")
    missing = [r["member_id"] for r in index if r["member_id"] not in info]
    check("every member_id in the index exists in members.csv", not missing)
    check("text lines equal index rows", len(lines) == len(index), f"{len(lines)} and {len(index)}")

    split_ok = all(
        line.endswith(".") and line[:-1].split(". ") == [s["sentence_text"] for s in by_resp[row["response_id"]]]
        for line, row in zip(lines, sorted(index, key=lambda r: int(r["line_number"]))))
    check("splitting each line on '. ' gives the truth sentences", split_ok)
    marks = [l for l in lines if re.search(r"[?!…;]", l)]
    inner = [s for l in lines for s in l[:-1].split(". ") if "." in s or not s.strip()]
    check("only periods end sentences, none inside a sentence", not marks and not inner)

    n = len(members)
    recent = {r["member_id"] for r in index if r["date"] >= RECENT_START.isoformat()}
    answered = {r["member_id"] for r in index}
    print(f"\n== Survey coverage ({n} members)")
    print(f"recent   {pct(len(recent), n)}")
    print(f"old only {pct(len(answered - recent), n)}")
    print(f"never    {pct(n - len(answered), n)}")
    per_member = Counter(r["member_id"] for r in index)
    print(f"answered twice: {pct(sum(v == 2 for v in per_member.values()), len(answered))} of those who answered")

    total = len(truth)
    print(f"\n== Sentences: {total} in {len(index)} responses")
    labels = Counter(r["true_indicator"] for r in truth)
    for k in INDICATORS + ["OTHER"]:
        print(f"  {k:5s} {pct(labels[k], total)}")
    print("sentiment")
    senti = Counter(r["expressed_sentiment"] for r in truth)
    for k in ("positive", "neutral", "negative"):
        print(f"  {k:8s} {pct(senti[k], total)}")
    print("sentiment by true band (rows are band)")
    cross = Counter((r["member_true_band"], r["expressed_sentiment"]) for r in truth)
    print(f"  {'':12s}{'positive':>9s}{'neutral':>9s}{'negative':>9s}")
    for bnd in ("struggling", "managing", "doing well"):
        print(f"  {bnd:12s}" + "".join(f"{cross[(bnd, k)]:9d}" for k in ("positive", "neutral", "negative")))

    print("\n== Indicators touched per response")
    touched = Counter(len({s["true_indicator"] for s in v} - {"OTHER"}) for v in by_resp.values())
    for k in (1, 2, 3, 4):
        print(f"  {k}: {pct(touched[k], len(index))}")
    print(f"  3 or more: {pct(touched[3] + touched[4], len(index))}")

    reuse = Counter(r["sentence_text"] for r in truth)
    print(f"\n== Reuse: {len(reuse)} distinct sentences, most reused appears {max(reuse.values())} times")
    print("  times used: " + ", ".join(f"{k}x = {v}" for k, v in sorted(Counter(reuse.values()).items())))

    imp = sum(any(s["imperfect"] == "yes" for s in v) for v in by_resp.values())
    amb = sum(r["ambiguous"] == "yes" for r in truth)
    print(f"\n== Imperfect responses: {pct(imp, len(index))}")
    print(f"== Ambiguous sentences: {pct(amb, total)}")

    print("\n== Extra checks")
    sizes = [len(v) for v in by_resp.values()]
    check("3 to 8 sentences per response", min(sizes) >= 3 and max(sizes) <= 8, f"{min(sizes)} to {max(sizes)}")
    check(f"no sentence used more than {MAX_REUSE} times", max(reuse.values()) <= MAX_REUSE)
    check("all dates from 2025-12-01 to 2026-11-30",
          all(OLD_START.isoformat() <= r["date"] <= RECENT_END.isoformat() for r in index))

    cells = Counter((e["ind"], e["band"]) for e in bank if e["kind"] == "normal"
                    and not (e["conds"] & (EVENT_TAGS | set(OCCUPATION))))
    check("bank has 40 or more general sentences per indicator and band", min(cells.values()) >= 40,
          f"smallest {min(cells.values())}")
    n_other = sum(e["kind"].startswith("other") for e in bank)
    check("bank has 40 or more OTHER sentences", n_other >= 40, str(n_other))

    lookup = {e["text"]: e for e in bank}
    bad_band, bad_cond, event_rows = [], [], 0
    where = {r["response_id"]: r for r in index}
    for r in truth:
        row = where[r["response_id"]]
        mid, month = row["member_id"], row["date"][:7]
        mt = months[(mid, month)]
        ind = r["true_indicator"]
        if ind != "OTHER" and r["member_true_band"] != BAND_NAME[band(int(mt[COLUMN[ind]]))]:
            bad_band.append(r)
        e = lookup[r["sentence_text"]]
        ctx = dict(month=month, occupation=info[mid]["occupation"], event=mt["current_event"],
                   debt=mt["outside_debt"],
                   tuition=month in TUITION_MONTHS.get(info[mid]["full_name"], set()))
        event_rows += bool(e["conds"] & EVENT_TAGS)
        if not eligible(e, ctx):
            bad_cond.append(r)
    check("true band matches member_truth_monthly.csv", not bad_band)
    check("event, debt, tuition and occupation sentences only where they apply", not bad_cond,
          f"{event_rows} event, debt or tuition sentences")

    print("\n== Demo members")
    for name in DEMO:
        mid = next(m["member_id"] for m in members if m["full_name"] == name)
        print(f"  {name:18s} {mid}  " + ", ".join(
            f"{r['date']} ({r['response_id']}, line {r['line_number']})" for r in index if r["member_id"] == mid))

    print("\n" + ("All checks passed." if not failures else f"FAILED: {failures}"))


def main():
    rng = random.Random(SEED)
    members, monthly = read_csv(MEMBERS), read_csv(MONTHLY)
    bank = load_bank()
    surveys, demo_ids = pick_respondents(rng, members)
    plans = plan_responses(rng, surveys, members, monthly, demo_ids)
    assemble(rng, plans, bank)
    write_outputs(plans)
    run_checks(members, monthly, bank)


if __name__ == "__main__":
    main()
