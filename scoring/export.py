"""Write the engine results as JSON for the dashboard, in data/engine/:
members.json (one record per member), summary.json (branch and map counts),
answers.json (a score for each survey answer, for the Did it Work charts), and
help.json (the made up help requests from data/synthetic/data/help_requests.csv).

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

from scoring import change, combine, credit, excerpts, notes, suggest, survey

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "data"
TRUTH = ROOT / "data" / "synthetic" / "truth"
CSV = ROOT / "scoring" / "out" / "member_scores.csv"
OUT = ROOT / "data" / "engine" / "members.json"
SUMMARY = ROOT / "data" / "engine" / "summary.json"
HELP = ROOT / "data" / "engine" / "help.json"
HELP_CSV = DATA / "help_requests.csv"
ANSWERS = ROOT / "data" / "engine" / "answers.json"
MIN_ANSWER_PARTS = 2           # one part often rests on one sentence, so no score for it

# PSGC codes (region, province, city) as used by the map files in public/geo/.
CITY_CODES = {"Davao City": (1100000000, 1102400000, 1130700000)}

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


def build(members, sentences, people, credit_scores):
    """One record per member, in member id order."""
    dates = {(t.member_id, t.part): day(t.date) for t in survey.part_scores(sentences).itertuples()}
    rows = members.merge(people, on="member_id", how="left", validate="one_to_one").sort_values("member_id")
    figures = credit_scores.set_index("member_id").to_dict("index")
    changes = change.survey_changes(sentences, survey.PARTS, credit.ASOF)
    catalog, held = services()
    quotes = excerpts.excerpts(sentences, survey.PARTS, credit.ASOF)
    records = [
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
            "scoreChange": (changes.get(r.member_id) or {}).get("change"),
        }
        for r in rows.itertuples()
    ]
    for record in records:
        record.update(notes.notes(record, figures[record["id"]], changes))
        record["suggestions"] = suggest.suggestions(record, figures[record["id"]], catalog, held)
        record["surveyExcerpts"] = quotes.get(record["id"], [])
    return records


def percent(part, total):
    return int(100 * part / total + 0.5)


def services():
    """The coop's catalog by id, and what each member already has."""
    catalog = pd.read_csv(DATA / "services_catalog.csv").set_index("service_id").to_dict("index")
    availed = pd.read_csv(DATA / "services_availed.csv").to_dict("records")
    return catalog, suggest.has_already(availed, credit.ASOF)


def help_requests(records, rows):
    """The requests with each member's name and barangay, newest first."""
    members = {r["id"]: r for r in records}
    found = [
        {
            "id": row["request_id"],
            "memberId": row["member_id"],
            "name": members[row["member_id"]]["name"],
            "barangay": members[row["member_id"]]["barangay"],
            "topic": row["topic"],
            "message": row["message"],
            "createdAt": row["created_at"],
            "status": row["status"],
        }
        for row in rows
    ]
    return sorted(found, key=lambda r: r["createdAt"], reverse=True)


def summary(records, requests):
    """The stat card and coverage figures, counted from the member records.

    "Surveyed" means a survey of any age. There are no earlier figures to compare
    with, so the change notes are blank.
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
        "helpCount": len(requests),
        "helpUnanswered": sum(r["status"] == "unanswered" for r in requests),
        "healthyCount": tags.count("Healthy"), "healthyChange": "",
    }
    return {"stats": stats, "coverage": coverage}


def areas(records, barangays, branches):
    """Member and fragile counts for the map: by region, province, city, and barangay.

    `barangays` are the rows of barangays.csv. `branches` maps a branch name to
    the city it is in.
    """
    counts = {}
    for r in records:
        here = counts.setdefault(r["barangay"], [0, 0])
        here[0] += 1
        here[1] += r["tags"][0] == "Fragile"

    totals, points = {}, []
    for b in barangays:
        members, fragile = counts.get(b["barangay"], (0, 0))
        region, province, city = CITY_CODES[b["city"]]
        for level, code in (("region", region), ("province", province), ("city", city)):
            total = totals.setdefault((level, code), [0, 0])
            total[0] += members
            total[1] += fragile
        points.append({"barangay": b["barangay"], "cityPsgc": city, "latitude": float(b["latitude"]),
                       "longitude": float(b["longitude"]), "members": members, "fragile": fragile})

    return {
        "areaStats": [{"psgc": code, "level": level, "members": m, "fragile": f}
                      for (level, code), (m, f) in totals.items()],
        "branches": [{"name": name, "cityPsgc": CITY_CODES[city][2]} for name, city in sorted(branches.items())],
        "barangays": points,
    }


def answer_scores(sentences):
    """Survey score of each single answer, scored like the survey score: sentence
    sentiment averaged per part, then the parts averaged. For the charts only."""
    seen = sentences[(sentences.predicted != "OTHER") & (sentences.date <= pd.Timestamp(credit.ASOF))]
    parts = (50 + 50 * seen.groupby(["response_id", "predicted"]).sentiment.mean()).round()
    by_answer = parts.groupby("response_id").agg(["mean", "size"])
    return {i: whole(r["mean"]) for i, r in by_answer.iterrows() if r["size"] >= MIN_ANSWER_PARTS}


def write_json(path, content):
    path.write_text(json.dumps(content, indent=2, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8")


def main():
    members, credit_scores, sentences = combine.run(DATA, TRUTH)
    problems = differences(members, pd.read_csv(CSV))
    if problems:
        print(f"Nothing written. {len(problems)} differences from {CSV.name}:")
        print("\n".join(problems[:20]))
        sys.exit(1)

    people = pd.read_csv(DATA / "members.csv", usecols=["member_id", "occupation", "barangay"])
    records = build(members, sentences, people, credit_scores)
    barangays = pd.read_csv(DATA / "barangays.csv")
    homes = pd.read_csv(DATA / "members.csv", usecols=["barangay", "branch"]).merge(
        barangays[["barangay", "city"]], on="barangay", how="left", validate="many_to_one")
    branches = dict(zip(homes.branch, homes.city))
    requests = help_requests(records, pd.read_csv(HELP_CSV).to_dict("records"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    content = {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, "data": records}
    write_json(OUT, content)
    write_json(SUMMARY, {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, **summary(records, requests),
                         **areas(records, barangays.to_dict("records"), branches)})
    write_json(ANSWERS, {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, "data": answer_scores(sentences)})
    write_json(HELP, {"synthetic": True, "note": NOTE, "asOf": credit.ASOF, "data": requests})
    moved = [r["scoreChange"] for r in records if r["scoreChange"] is not None]
    print(f"Survey change for {len(moved)} members: {sum(c < 0 for c in moved)} down, "
          f"{sum(c > 0 for c in moved)} up, {sum(c == 0 for c in moved)} unchanged.")
    print(f"Scores match {CSV.name}. Wrote {len(records)} members to {OUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
