"""Did it Work: who took each service, and what changed around the time it started.

Writes data/engine/services.json, and service_records.json (what each member has taken,
for the member panel). Run:  python -m scoring.services

Before is the 3 months ahead of the month a service started, after is the 3 months
following it. A record is compared only when the data holds both. This shows what
changed, not what the service caused: there is no comparison group, and there are
too few records to judge. truth/ is never read. The scoring models are not used.
"""
import json
from pathlib import Path

import pandas as pd

from scoring.credit import ASOF, installment_table, load_data, month_end_balances

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "synthetic" / "data"
OUT = ROOT / "data" / "engine" / "services.json"
RECORDS = ROOT / "data" / "engine" / "service_records.json"
WINDOW = 3                     # months on each side of the starting month


def changes(records, data):
    """One row per record, with its two changes. Empty where the data cannot show one."""
    balances = month_end_balances(data)
    inst = installment_table(data)
    inst = inst[inst.counted].assign(month=lambda r: r.due_date.dt.to_period("M"),
                                     on_time=lambda r: r.credit >= 0.999)   # paid in full, in time
    rows = []
    for x in records.itertuples():
        start = x.availed_date.to_period("M")
        before = [start - n for n in range(WINDOW, 0, -1)]
        after = [start + n for n in range(1, WINDOW + 1)]
        savings = on_time = None
        if before[0] >= balances.columns[0] and after[-1] <= balances.columns[-1] and x.member_id in balances.index:
            row = balances.loc[x.member_id]
            savings = row[after].mean() - row[before].mean()
            mine = inst[inst.member_id == x.member_id]
            then, later = mine[mine.month.isin(before)], mine[mine.month.isin(after)]
            if len(then) and len(later):
                on_time = 100 * (later.on_time.mean() - then.on_time.mean())
        rows.append({"service_id": x.service_id, "status": x.status, "savings": savings, "on_time": on_time})
    return pd.DataFrame(rows)


def summarise(records, catalog, data):
    """One entry per service that anyone took, most records first."""
    table = changes(records, data)
    names = catalog.set_index("service_id").service_name
    out = []
    for service_id, group in table.groupby("service_id"):
        savings, on_time = group.savings.dropna(), group.on_time.dropna()
        out.append({
            "serviceName": names[service_id],
            "active": int((group.status == "ACTIVE").sum()),
            "completed": int((group.status == "COMPLETED").sum()),
            "stopped": int((group.status == "STOPPED").sum()),
            "comparedSavings": int(len(savings)),
            "savingsChange": round(float(savings.median())) if len(savings) else None,
            "comparedPayments": int(len(on_time)),
            "onTimeChange": round(float(on_time.median())) if len(on_time) else None,
        })
    return sorted(out, key=lambda s: (-(s["active"] + s["completed"] + s["stopped"]), s["serviceName"]))


def on_record(records, catalog, asof=ASOF):
    """member_id -> the services they started by the as of date, newest first."""
    end = pd.Timestamp(asof)
    names = catalog.set_index("service_id").service_name
    records = records[records.availed_date <= end].sort_values(["availed_date", "availed_id"], ascending=False)
    found = {}
    for x in records.itertuples():
        found.setdefault(x.member_id, []).append({
            "serviceName": names[x.service_id],
            "startDate": x.availed_date.date().isoformat(),
            "endDate": None if pd.isna(x.end_date) else pd.Timestamp(x.end_date).date().isoformat(),
            "status": x.status.lower(),
            "remarks": None if pd.isna(x.remarks) else x.remarks,
        })
    return found


def main():
    records = pd.read_csv(DATA / "services_availed.csv", parse_dates=["availed_date"])
    catalog = pd.read_csv(DATA / "services_catalog.csv")
    result = summarise(records, catalog, load_data(DATA))
    OUT.write_text(json.dumps({"synthetic": True, "asOf": ASOF, "data": result}, indent=2) + "\n", encoding="utf-8")
    held = on_record(records, catalog)
    RECORDS.write_text(json.dumps({"synthetic": True, "asOf": ASOF, "data": held}, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote the records of {len(held)} members to {RECORDS.relative_to(ROOT)}.")
    print(f"Wrote {len(result)} services to {OUT.relative_to(ROOT)}.")


if __name__ == "__main__":
    main()
