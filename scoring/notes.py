"""Reasons and notes for the dashboard, filled into fixed sentences. No AI writes these.

Every figure comes from the member's record or from the credit score table, so
each sentence can be traced back to the data.
"""
from datetime import date

LOW_PART = 40          # a part under this is called low (the red range on screen)
WEAK_PART = 60         # the weakest part is named if it is under this
THIN_SAVINGS = 1       # months of installments; under this is worth saying

PART_NAMES = {"dayToDay": "Day-to-day", "resilience": "Resilience",
              "goals": "Goals", "confidence": "Confidence"}


def peso(amount):
    return f"PHP {int(amount + 0.5):,}"


def months(value):
    """Words a number of months, rounded to one decimal."""
    if value < 0.1:
        return "less than 0.1 months"
    text = f"{value:.1f}".removesuffix(".0")
    return f"about {text} {'month' if text == '1' else 'months'}"


def listed(items):
    if len(items) < 3:
        return " and ".join(items)
    return ", ".join(items[:-1]) + ", and " + items[-1]


def reason(record, figures):
    """The one line on the Board: the main things to look at, then the overall score."""
    parts = [(PART_NAMES[k], v) for k, v in record["scoreParts"].items() if v is not None]
    low = [(name, v) for name, v in parts if v < LOW_PART]
    says = []
    if len(low) == 1:
        says.append(f"{low[0][0]} is low ({low[0][1]}).")
    elif low:
        named = [f"{name if i == 0 else name.lower()} ({v})" for i, (name, v) in enumerate(low)]
        says.append(f"{listed(named)} are low.")
    elif parts and min(v for _, v in parts) < WEAK_PART:
        name, v = min(parts, key=lambda p: p[1])
        says.append(f"Weakest part: {name.lower()} ({v}).")

    if figures["overdue_amount"] >= 0.5:
        says.append(f"{peso(figures['overdue_amount'])} overdue.")
    if figures["months_covered"] < THIN_SAVINGS:
        says.append("Savings cover under 1 month of installments.")
    if not says:
        says.append("No overdue payments." if record["basis"] == "credit only" else "No part under 60.")
    return " ".join(says + [f"Overall {record['overallScore']}."])


def payments(record, figures):
    """What the loan repayments and savings show."""
    if figures["installments"] == 0:
        due = "No installments to judge yet."
    elif figures["overdue_amount"] >= 0.5:
        due = f"{peso(figures['overdue_amount'])} is overdue."
    else:
        due = "Nothing is overdue."
    return (f"Payment and savings score is {record['creditScore']} out of 100. {due} "
            f"Savings equal {months(figures['months_covered'])} of installments. "
            f"Deposits in {int(figures['quarters_with_deposit'])} of the last 4 quarters.")


def day_month_year(iso):
    d = date.fromisoformat(iso)
    return f"{d.day} {d:%b %Y}"


def change_note(changes, member):
    """What changed between the last two answers. Blank for members with one answer."""
    if member not in changes:
        return ""
    c = changes[member]
    if c is None:
        return "The last two answers share fewer than two topics, so no change is shown."
    topics = listed([PART_NAMES[p].lower() for p in c["parts"]])
    then, now = day_month_year(c["earlierDate"]), day_month_year(c["laterDate"])
    if c["change"] == 0:
        moved = f"stayed at {c['later']} from {then} to {now}"
    else:
        moved = f"went from {c['earlier']} on {then} to {c['later']} on {now}"
    return f"On the topics both answers mention ({topics}), the survey score {moved}. It rests on a few sentences, so read it as a rough signal."


def survey_note(record, changes):
    """Blank when there is no survey. The dashboard says so itself."""
    if record["surveyScore"] is None:
        return ""
    text = (f"Survey score is {record['surveyScore']} out of 100. "
            f"Latest answer: {day_month_year(record['lastSurveyDate'])}.")
    if record["basis"] == "credit + old survey":
        text += " This answer is more than 90 days old."
    return " ".join(filter(None, [text, change_note(changes, record["id"])]))


def notes(record, figures, changes):
    return {"reasonShort": reason(record, figures),
            "transactionSummary": payments(record, figures),
            "surveyNote": survey_note(record, changes)}
