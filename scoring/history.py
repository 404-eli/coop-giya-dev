"""Did it Work charts: each member's credit score at the end of each month.

Writes data/engine/history.json. Run:  python -m scoring.history

The credit rules in scoring/credit.py are applied as of each month end, with two
limits that keep a short record from looking like a change:
  - a month is left empty until MIN_INSTALLMENTS installments have fallen due;
  - the regular deposit points count only the quarters the data covers.
At the as of date all four quarters are covered, so that score equals the engine's.
The current scores, weights and points are not changed. The scoring models are not
used, and truth/ is never read.
"""
import json
from pathlib import Path

import pandas as pd

from scoring.credit import ASOF, POINTS, load_data, score_members

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "data"
OUT = ROOT / "data" / "engine" / "history.json"
DATA_STARTS = "2025-12"        # first month of savings transactions
FIRST_MONTH = "2026-06"        # first month charted
MIN_INSTALLMENTS = 3


def monthly_scores(data, months):
    """Members as rows, months as columns. NaN where there is too little to judge."""
    columns = {}
    for month in months:
        asof = month.end_time.normalize()
        s = score_members(data, asof).set_index("member_id")
        since_start = (month - pd.Period(DATA_STARTS, "M")).n + 1
        covered = min(4, (since_start - 1) // 3 + 1)
        regularity = POINTS["regularity"] * (s.quarters_with_deposit / covered).clip(0, 1)
        score = (s.pts_repayment + s.pts_overdue + s.pts_cushion + regularity).round()
        columns[str(month)] = score.where(s.installments >= MIN_INSTALLMENTS)
    return pd.DataFrame(columns)


def build(data, services, catalog, answers, asof=ASOF):
    months = pd.period_range(FIRST_MONTH, pd.Timestamp(asof).to_period("M"), freq="M")
    scores = monthly_scores(data, months)
    end = pd.Timestamp(asof)
    services = services[services.availed_date <= end].sort_values(["availed_date", "availed_id"])
    answers = answers[answers.date <= end].sort_values(["date", "response_id"])
    service_names = catalog.set_index("service_id").service_name
    people = data["members"].set_index("member_id").full_name

    members = []
    for member_id, row in scores.iterrows():
        if row.notna().sum() < 2:          # one point is not a line
            continue
        members.append({
            "memberId": member_id,
            "name": people[member_id],
            "scores": [None if pd.isna(v) else int(v) for v in row],
            "surveys": [{"id": a.response_id, "date": a.date.date().isoformat()}
                        for a in answers[answers.member_id == member_id].itertuples()],
            "services": [{"name": service_names[x.service_id], "date": x.availed_date.date().isoformat()}
                         for x in services[services.member_id == member_id].itertuples()],
        })

    # The branch line follows one fixed group: everyone with a score in every month.
    group = scores.dropna()
    started = services[services.member_id.isin(group.index)].availed_date.dt.to_period("M")
    return {
        "months": [str(m) for m in months],
        "branch": {
            "members": int(len(group)),
            "average": [round(float(v), 1) for v in group.mean()],
            "servicesStarted": [int((started == m).sum()) for m in months],
        },
        "members": members,
    }


def main():
    services = pd.read_csv(DATA / "services_availed.csv", parse_dates=["availed_date"])
    catalog = pd.read_csv(DATA / "services_catalog.csv")
    answers = pd.read_csv(DATA / "survey_index.csv", usecols=["response_id", "member_id", "date"],
                          parse_dates=["date"]).drop_duplicates("response_id")
    result = build(load_data(DATA), services, catalog, answers)
    OUT.write_text(json.dumps({"synthetic": True, "asOf": ASOF, **result}, separators=(",", ":"),
                              ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(result['members'])} member histories to {OUT.relative_to(ROOT)}. "
          f"Branch line: {result['branch']['members']} members.")


if __name__ == "__main__":
    main()
