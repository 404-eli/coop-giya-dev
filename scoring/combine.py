"""Overall score: half credit (transactions), half survey (written answers).

A member with no survey answer gets the credit score alone, marked "credit only".
Old answers are used, with their date.
"""
import numpy as np
import pandas as pd

from scoring import credit, survey

# ---------------- values you can change ----------------
CREDIT_WEIGHT = 0.5            # the survey gets the rest
# -------------------------------------------------------

PARTS = list(survey.PARTS.values())


def survey_scores(sentences, asof=survey.ASOF):
    """One row per member with at least one scored part.

    The survey score is the plain average of the parts the member mentioned.
    """
    t = survey.part_scores(sentences, asof)
    wide = t.pivot(index="member_id", columns="part", values="score").reindex(columns=PARTS)
    wide = wide.astype("Float64")
    out = wide.copy()
    out["parts_mentioned"] = wide.notna().sum(axis=1)
    out["survey_score"] = wide.mean(axis=1)
    dates = t.groupby("member_id").date
    out["newest_answer"] = dates.max()
    out["oldest_answer_used"] = dates.min()
    return out.reset_index()


def combine(credit_scores, sentences, asof=survey.ASOF):
    """One row per member, everyone included."""
    keep = ["member_id", "full_name", "credit_score", "limited_history"]
    out = credit_scores[keep].merge(survey_scores(sentences, asof), on="member_id",
                                    how="left", validate="one_to_one")
    answered = out.survey_score.notna()
    recent = out.newest_answer >= pd.Timestamp(asof) - pd.Timedelta(days=survey.RECENT_DAYS)
    out["basis"] = np.select(
        [answered & recent, answered],
        ["credit + recent survey", "credit + old survey"],
        default="credit only",
    )
    both = CREDIT_WEIGHT * out.credit_score + (1 - CREDIT_WEIGHT) * out.survey_score.astype(float)
    out["overall_score"] = np.round(both.where(answered, out.credit_score)).astype(int)
    out["parts_mentioned"] = out.parts_mentioned.fillna(0).astype(int)
    return out


def run(data_dir, truth_dir, asof=survey.ASOF):
    """The whole engine. Returns (members, credit table, sentence table)."""
    credit_scores = credit.score_members(credit.load_data(data_dir), asof)
    sentences = survey.analyze(data_dir, truth_dir)
    return combine(credit_scores, sentences, asof), credit_scores, sentences
