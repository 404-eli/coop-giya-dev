"""Credit score: a points system over repayments and savings (0 to 100).

DRAFT: the values in the block below have not been approved yet.

Reads only member ids and names, loans, repayments and savings transactions.
Sex, barangay and occupation are never loaded. truth/ is never read.
"""
from pathlib import Path

import pandas as pd

# ---------------- values you can change ----------------
ASOF = "2026-11-30"

POINTS = {"repayment": 60, "overdue": 15, "cushion": 15, "regularity": 10}

GRACE_DAYS = 3                 # this many days late still counts as on time
LATE_CREDIT = [(GRACE_DAYS, 1.0), (15, 0.7), (30, 0.4)]   # (up to N days late, credit)
VERY_LATE_CREDIT = 0.2         # paid, but more than 30 days late

PRIOR_INSTALLMENTS = 3         # "average" installments added to every history
LIMITED_HISTORY_BELOW = 6      # flag members with fewer installments than this

CUSHION_MONTHS = 3             # savings worth this many months of installments = full points
# -------------------------------------------------------


def load_data(data_dir):
    d = Path(data_dir)
    return {
        "members": pd.read_csv(d / "members.csv", usecols=["member_id", "full_name"]),
        "loans": pd.read_csv(d / "loans.csv", usecols=["loan_id", "member_id"]),
        "repayments": pd.read_csv(d / "repayments.csv", parse_dates=["due_date", "date_paid"]),
        "savings": pd.read_csv(d / "savings_transactions.csv", parse_dates=["date"]),
    }


def timing_credit(days_late):
    for limit, credit in LATE_CREDIT:
        if days_late <= limit:
            return credit
    return VERY_LATE_CREDIT


def installment_table(data, asof=ASOF):
    """One row per installment due by `asof`, with its credit and overdue amount."""
    asof = pd.Timestamp(asof)
    r = data["repayments"].merge(data["loans"], on="loan_id", validate="many_to_one")
    r = r[r.due_date <= asof].copy()

    paid = r.date_paid.notna() & (r.date_paid <= asof)
    share = (r.amount_paid.fillna(0) / r.amount_due).clip(0, 1).where(paid, 0.0)
    days_late = (r.date_paid - r.due_date).dt.days
    timing = days_late.where(paid).map(timing_credit, na_action="ignore").fillna(0.0)
    past_grace = (asof - r.due_date).dt.days > GRACE_DAYS

    r["credit"] = share * timing
    # Unpaid but not yet past the grace days: too early to judge, so not counted.
    r["counted"] = paid | past_grace
    shortfall = r.amount_due - r.amount_paid.fillna(0).where(paid, 0.0)
    r["overdue_amount"] = shortfall.clip(lower=0).where(past_grace, 0.0)
    return r


def month_end_balances(data, asof=ASOF):
    """Savings balance at the end of each of the last 12 months, one row per member."""
    asof = pd.Timestamp(asof)
    months = pd.period_range(end=asof.to_period("M"), periods=12, freq="M")
    s = data["savings"]
    s = s[s.date <= asof].sort_values(["member_id", "date", "txn_id"])
    ends = s.groupby(["member_id", s.date.dt.to_period("M")]).balance_after.last().unstack()
    every = ends.columns.union(months)
    return ends.reindex(columns=every).ffill(axis=1)[months].fillna(0)


def score_members(data, asof=ASOF):
    """One row per member: the four factor points, the total and the figures behind them."""
    out = data["members"].set_index("member_id")
    inst = installment_table(data, asof)
    counted = inst[inst.counted]

    pool_rate = counted.credit.mean()
    g = counted.groupby("member_id").credit
    out["installments"] = g.size().reindex(out.index, fill_value=0)
    credit_sum = g.sum().reindex(out.index, fill_value=0.0)
    out["repayment_rate"] = (credit_sum + PRIOR_INSTALLMENTS * pool_rate) / (
        out.installments + PRIOR_INSTALLMENTS
    )
    out["limited_history"] = out.installments < LIMITED_HISTORY_BELOW

    # Typical monthly installment: average total due over the months with a due date.
    monthly = inst.groupby(["member_id", inst.due_date.dt.to_period("M")]).amount_due.sum()
    out["monthly_installment"] = monthly.groupby("member_id").mean().reindex(out.index)
    out["overdue_amount"] = (
        inst.groupby("member_id").overdue_amount.sum().reindex(out.index, fill_value=0.0)
    )

    balances = month_end_balances(data, asof).reindex(out.index, fill_value=0)
    out["avg_savings_3m"] = balances.iloc[:, -3:].mean(axis=1)
    out["months_covered"] = out.avg_savings_3m / out.monthly_installment

    s = data["savings"]
    start = balances.columns[0].start_time
    dep = s[(s.type == "DEPOSIT") & (s.date >= start) & (s.date <= pd.Timestamp(asof))]
    # The four quarters are counted back from `asof`.
    months_ago = (pd.Timestamp(asof).to_period("M") - dep.date.dt.to_period("M")).map(lambda x: x.n)
    out["quarters_with_deposit"] = (
        (months_ago // 3).groupby(dep.member_id).nunique().reindex(out.index, fill_value=0)
    )

    out["pts_repayment"] = POINTS["repayment"] * out.repayment_rate
    overdue_months = (out.overdue_amount / out.monthly_installment).fillna(0)
    out["pts_overdue"] = POINTS["overdue"] * (1 - overdue_months).clip(0, 1)
    out["pts_cushion"] = POINTS["cushion"] * (out.months_covered / CUSHION_MONTHS).clip(0, 1).fillna(0)
    out["pts_regularity"] = POINTS["regularity"] * out.quarters_with_deposit / 4

    parts = ["pts_repayment", "pts_overdue", "pts_cushion", "pts_regularity"]
    out["credit_score"] = out[parts].sum(axis=1).round().astype(int)
    return out.reset_index()
