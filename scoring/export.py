"""Write the engine results as JSON for the dashboard, in data/engine/:
members.json (one record per member) and summary.json (branch counts).

Run from the repo folder:  python -m scoring.export

The engine is run once and checked against scoring/out/member_scores.csv.
If any score differs, nothing is written.

Field names are provisional until lib/types.ts is updated.
Occupation and barangay are added for display only. They are not scoring inputs.
"""
import json
import sys
from pathlib import Path

import pandas as pd

from scoring import combine, credit, survey

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "data"
TRUTH = ROOT / "data" / "synthetic" / "truth"
CSV = ROOT / "scoring" / "out" / "member_scores.csv"
OUT = ROOT / "data" / "engine" / "members.json"
SUMMARY = ROOT / "data" / "engine" / "summary.json"

# Bands for the overall score, agreed 13 Dec 2026. Team judgement, not validated.
FRAGILE_BELOW = 60             # under this: Fragile
HEALTHY_FROM = 80              # this or more: Healthy. In between: Watch

NOTE = "SYNTHETIC DATA. Written by scoring/export.py for a class demo. No real person or record."


def whole(x):
    """Nearest whole number, halves up. An empty value stays empty."""
    return None if pd.isna(x) else int(float(x) + 0.5)


def band(score):
    """The one tag a member gets from the overall score."""
    if score < FRAGILE_BELOW:
        return "Fragile"
    return "Healthy" if score >= HEALTHY_FROM else "Watch"


def day(x):
    return None if pd.isna(x) else pd.Timestamp(x).date().isoformat()


def differences(members, saved):
    """Every place where this run and the saved CSV disagree."""
    a = members.set_index("member_id").sort_index()
    b = saved.set_index("member_id").sort_index()
    if list(a.index) != list(b.index):
        return ["the two have different members"]
    exact = ["overall_score", "credit_score", "basis", "limited_history"]
    numbers = ["survey_score", "parts_mentioned", *combine.PARTS]
    dates = ["newest_answer", "oldest_answer_used"]
    found = []
    for column in exact + numbers + dates:
        x, y = a[column], b[column]
        if column in numbers:
            x, y = x.astype("float64"), y.astype("float64")
            same = (x.isna() & y.isna()) | ((x - y).abs() < 0.05)
        elif column in dates:
            x, y = pd.to_datetime(x), pd.to_datetime(y)
            same = (x.isna() & y.isna()) | (x == y)
        else:
            same = x == y
        found += [f"{m} {column}: now {x[m]}, saved {y[m]}" for m in a.index[~same.fillna(False).astype(bool)]]
    return found


def build(members, sentences, people):
    """One record per member, in member id order."""
    dates = {(t.member_id, t.part): day(t.date) for t in survey.part_scores(sentences).itertuples()}
    rows = members.merge(people, on="member_id", how="left", validate="one_to_one").sort_values("member_id")
    return [
        {
            "id": r.member_id,
            "name": r.full_name,
            "occupation": r.occupation[:1].upper() + r.occupation[1:],
            "barangay": r.barangay,
            "basis": r.basis,
            "tags": [band(r.overall_score)],
            "overallScore": int(r.overall_score),
            "creditScore": int(r.credit_score),
            "surveyScore": whole(r.survey_score),
            "limitedHistory": bool(r.limited_history),
            "scoreParts": {p: whole(getattr(r, p)) for p in combine.PARTS},
            "partDates": {p: dates.get((r.member_id, p)) for p in combine.PARTS},
            "lastSurveyDate": day(r.newest_answer),
        }
        for r in rows.itertuples()
    ]


def percent(part, total):
    return int(100 * part / total + 0.5)


def summary(records):
    """The stat card and coverage figures, counted from the member records.

    "Surveyed" means a survey of any age. There are no earlier figures to compare
    with and no help requests, so the change notes are blank and help is None.
    """
    tags = [r["tags"][0] for r in records]
    surveyed = [r for r in records if r["basis"] != "credit only"]
    coverage = []
    for name in sorted({r["barangay"] for r in records}):
        here = [r for r in records if r["barangay"] == name]
        answered = sum(r["basis"] != "credit only" for r in here)
        coverage.append({"barangay": name, "members": len(here), "surveyedPct": percent(answered, len(here))})
    coverage.sort(key=lambda row: (row["surveyedPct"], row["barangay"]))
    stats = {
        "fragileCount": tags.count("Fragile"), "fragileChange": "",
        "surveyedPct": percent(len(surveyed), len(records)), "surveyedChange": "",
        "helpCount": None, "helpUnanswered": 0,
        "healthyCount": tags.count("Healthy"), "healthyChange": "",
    }
    return {"stats": stats, "coverage": coverage}


def write_json(path, content):
    path.write_text(json.dumps(content, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8")


def main():
    members, _, sentences = combine.run(DATA, TRUTH)
    problems = differences(members, pd.read_csv(CSV))
    if problems:
        print(f"Nothing written. {len(problems)} differences from {CSV.name}:")
        print("\n".join(problems[:20]))
        sys.exit(1)

    people = pd.read_csv(DATA / "members.csv", usecols=["member_id", "occupation", "barangay"])
    records = build(members, sentences, people)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    content = {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, "data": records}
    write_json(OUT, content)
    write_json(SUMMARY, {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, **summary(records)})
    print(f"Scores match {CSV.name}. Wrote {len(records)} members to {OUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
