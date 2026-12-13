"""How a member's survey score moved between their last two answers.

Only the parts that both answers mention are compared, so a topic raised for
the first time cannot look like a rise or a fall. At least two parts must be
shared, because one part often rests on a single sentence and swings widely. Each answer is scored the
same way as the survey score: sentence sentiment, averaged per part.
This is for display. It does not change any score.
"""
import math

import pandas as pd

MIN_SHARED = 2                 # fewer shared parts than this: no change is shown


def half_up(x):
    return math.floor(x + 0.5)


def survey_changes(sentences, part_names, asof):
    """One entry per member who answered twice on or before `asof`.

    `part_names` maps the classifier's labels to part names (survey.PARTS).
    An entry is None when the two answers share fewer than MIN_SHARED parts.
    """
    seen = sentences[sentences.date <= pd.Timestamp(asof)]
    found = {}
    for member, answers in seen.groupby("member_id"):
        order = answers[["date", "response_id"]].drop_duplicates().sort_values(["date", "response_id"])
        if len(order) < 2:
            continue
        sides = []
        for answer in order.tail(2).itertuples():
            mine = answers[(answers.response_id == answer.response_id) & (answers.predicted != "OTHER")]
            means = mine.groupby("predicted").sentiment.mean()
            sides.append((answer.date, (50 + 50 * means).round()))
        (first, before), (second, after) = sides
        shared = [label for label in part_names if label in before.index and label in after.index]
        if len(shared) < MIN_SHARED:
            found[member] = None
            continue
        earlier, later = half_up(before[shared].mean()), half_up(after[shared].mean())
        found[member] = {"change": later - earlier, "earlier": earlier, "later": later,
                         "earlierDate": first.date().isoformat(), "laterDate": second.date().isoformat(),
                         "parts": [part_names[label] for label in shared]}
    return found
