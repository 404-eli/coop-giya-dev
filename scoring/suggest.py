"""Which coop services staff might offer a member, from fixed rules.

An expert system, not a model: each rule reads one or two of the member's figures
and states why. It changes no score, never suggests a loan, and does not use sex,
barangay or occupation. Staff decide what to offer. The team set the rules; they
have not been tested on real members.
"""

LOW = 40                       # a score part under this is low
GOALS_LOW = 60
MONTHS_LOW = 1                 # savings under this many months of installments
QUARTERS_LOW = 3               # deposits in fewer than this many of the last 4 quarters
MOST = 3                       # suggestions shown for one member
ONCE = {"SV08"}                # a course: not suggested again after it is completed


def under(value, limit):
    return value is not None and value < limit


def rules(parts, figures):
    """Every service that fits, as (service id, reason), most pressing first."""
    day, resilience, goals = parts["dayToDay"], parts["resilience"], parts["goals"]
    overdue, months = figures["overdue_amount"], figures["months_covered"]
    quarters = int(figures["quarters_with_deposit"])

    if overdue >= 0.5:
        yield "SV04", f"PHP {overdue:,.0f} is overdue."

    why = []
    if months < MONTHS_LOW:
        why.append("Savings cover under 1 month of installments.")
    if under(resilience, LOW):
        why.append(f"Resilience is {resilience}.")
    if why:
        yield "SV02", " ".join(why)

    why = []
    if under(day, LOW):
        why.append(f"Day-to-day is {day}.")
    if under(goals, GOALS_LOW):
        why.append(f"Goals is {goals}.")
    if why:
        yield "SV08", " ".join(why)

    if quarters < QUARTERS_LOW:
        yield "SV03", f"Deposits in {quarters} of the last 4 quarters."

    if under(resilience, LOW) and months >= MONTHS_LOW:
        yield "SV06", f"Resilience is {resilience}, and savings cover 1 month or more."


def has_already(availed, asof):
    """{member id: services they hold now, or courses they finished}."""
    held = {}
    for row in availed:
        if str(row["availed_date"]) > asof:
            continue
        if row["status"] == "ACTIVE" or (row["status"] == "COMPLETED" and row["service_id"] in ONCE):
            held.setdefault(row["member_id"], set()).add(row["service_id"])
    return held


def suggestions(record, figures, catalog, held):
    """The member's suggestions. `catalog` maps service id to its catalog row."""
    skip = held.get(record["id"], set())
    return [
        {"serviceName": catalog[sid]["service_name"], "reason": reason, "fee": int(catalog[sid]["typical_fee"])}
        for sid, reason in rules(record["scoreParts"], figures)
        if sid not in skip
    ][:MOST]
