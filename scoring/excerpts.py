"""The sentences behind each survey part score, for the member panel.

The same sentences survey.part_scores averages: those the model put under that part,
from the latest response that mentions it. Each gets its own 0 to 100 rating on the
same scale, so a part's score is the average of the ratings. The text is as written.
"""
import pandas as pd


def excerpts(sentences, parts, asof):
    """member_id -> list of {part, text, rating, date}, in the order of `parts`."""
    s = sentences[(sentences.predicted != "OTHER") & (sentences.date <= pd.Timestamp(asof))]
    s = s[s.date == s.groupby(["member_id", "predicted"]).date.transform("max")]
    order = list(parts)
    s = s.assign(order=s.predicted.map(order.index)).sort_values(["member_id", "order", "response_id", "sentence_no"])
    found = {}
    for r in s.itertuples():
        found.setdefault(r.member_id, []).append({
            "part": parts[r.predicted],
            "text": r.text,
            "rating": int(round(50 + 50 * r.sentiment)),
            "date": r.date.date().isoformat(),
        })
    return found
