"""Survey score: written answers -> a 0 to 100 score for each of the four parts.

1. Split each response into sentences.
2. Classify each sentence as D, R, G, C or OTHER (MiniLM embeddings + logistic regression).
3. Score each sentence's sentiment with a pretrained model.
4. Turn sentiment into a score per member and part.

The classifier is TRAINED on truth/survey_sentence_truth.csv (the `true_indicator`
column only), so its accuracy can only be reported by cross-validation: every
sentence is predicted by a model that never saw that sentence text.
`member_true_band` is never read here. Sex, barangay and occupation are not used.
"""
from pathlib import Path

import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from transformers import pipeline

# ---------------- values you can change ----------------
ASOF = "2026-11-30"
RECENT_DAYS = 90               # an answer this new counts as recent

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
SENTIMENT_MODEL = "cardiffnlp/twitter-roberta-base-sentiment-latest"
C = 10                         # carried over from main.ipynb, not tuned on this data
FOLDS = 5
# -------------------------------------------------------

LABELS = ["D", "R", "G", "C", "OTHER"]
PARTS = {"D": "dayToDay", "R": "resilience", "G": "goals", "C": "confidence"}

# From the definitions in prompts/prompt_2_survey_data.md. Used only for the comparison method.
DESCRIPTIONS = {
    "D": "managing regular expenses such as food, rent, bills, tuition, and transport",
    "R": "coping with a sudden expense or a bad stretch, and having savings or help to fall back on",
    "G": "progress toward something the member is saving or planning for",
    "C": "how in control the member feels about money, and how they feel about the future",
    "OTHER": "a greeting, a thank you, or a remark that is not about money",
}


def split_sentences(line):
    return [s.strip() for s in line.strip().removesuffix(".").split(". ") if s.strip()]


def load_sentences(data_dir):
    """One row per sentence, with who wrote it and when."""
    d = Path(data_dir)
    lines = (d / "survey_responses.txt").read_text(encoding="utf-8").splitlines()
    index = pd.read_csv(d / "survey_index.csv", parse_dates=["date"])
    rows = [
        {"response_id": r.response_id, "sentence_no": n, "member_id": r.member_id,
         "date": r.date, "text": text}
        for r in index.itertuples()
        for n, text in enumerate(split_sentences(lines[r.line_number - 1]), start=1)
    ]
    return pd.DataFrame(rows)


def load_training_labels(truth_dir, sentences):
    """The true indicator for each sentence, in the same order as `sentences`."""
    labels = pd.read_csv(
        Path(truth_dir) / "survey_sentence_truth.csv",
        usecols=["response_id", "sentence_no", "sentence_text", "true_indicator"],
    )
    m = sentences.merge(labels, on=["response_id", "sentence_no"], how="left", validate="one_to_one")
    if not (m.text == m.sentence_text).all():
        raise ValueError("Labels do not line up with the sentences")
    return m.true_indicator.to_numpy()


def embed(texts, model=None):
    """384 numbers per sentence, scaled to length 1."""
    model = model or SentenceTransformer(EMBEDDING_MODEL)
    return model.encode(list(texts), batch_size=64, normalize_embeddings=True)


def fold_groups(texts):
    """Identical sentences get the same group, so they always land in the same fold."""
    return pd.factorize(pd.Series(list(texts)).str.lower())[0]


def classify_out_of_fold(X, labels, texts):
    """Probability of each label, predicted by a model that did not train on that sentence."""
    proba = pd.DataFrame(0.0, index=range(len(labels)), columns=LABELS)
    fold = np.zeros(len(labels), dtype=int)
    splits = GroupKFold(n_splits=FOLDS).split(X, labels, fold_groups(texts))
    for k, (train, test) in enumerate(splits, start=1):
        clf = LogisticRegression(C=C, class_weight="balanced", max_iter=5000)
        clf.fit(X[train], labels[train])
        proba.loc[test, clf.classes_] = clf.predict_proba(X[test])
        fold[test] = k
    return proba, fold


def classify_by_description(X, model=None):
    """Comparison method with no training: the closest description wins."""
    D = embed([DESCRIPTIONS[k] for k in LABELS], model)
    return np.array(LABELS)[(X @ D.T).argmax(axis=1)]


def sentiment(texts, classifier=None):
    """Probability of negative, neutral and positive for each sentence."""
    classifier = classifier or pipeline("sentiment-analysis", model=SENTIMENT_MODEL, top_k=None)
    out = classifier(list(texts), batch_size=32)
    table = pd.DataFrame([{x["label"].lower(): x["score"] for x in row} for row in out])
    return table[["negative", "neutral", "positive"]]


def analyze(data_dir, truth_dir, embedder=None, sentiment_model=None):
    """The whole sentence-level pipeline. Returns one row per sentence."""
    s = load_sentences(data_dir)
    y = load_training_labels(truth_dir, s)
    X = embed(s.text, embedder)
    proba, fold = classify_out_of_fold(X, y, s.text)
    out = s.assign(true_indicator=y, predicted=proba.idxmax(axis=1), fold=fold,
                   probability=proba.max(axis=1), by_description=classify_by_description(X, embedder))
    out = pd.concat([out, sentiment(s.text, sentiment_model)], axis=1)
    out["sentiment"] = out.positive - out.negative            # -1 to +1
    return out


def part_scores(sentences, asof=ASOF):
    """One row per member and part, from the latest response that mentions the part."""
    asof = pd.Timestamp(asof)
    s = sentences[(sentences.predicted != "OTHER") & (sentences.date <= asof)]
    s = s[s.date == s.groupby(["member_id", "predicted"]).date.transform("max")]
    t = (s.groupby(["member_id", "predicted"])
          .agg(date=("date", "first"), sentences=("sentiment", "size"), mean_sentiment=("sentiment", "mean"))
          .reset_index())
    t["score"] = (50 + 50 * t.mean_sentiment).round().astype(int)
    t["part"] = t.predicted.map(PARTS)
    t["recent"] = t.date >= asof - pd.Timedelta(days=RECENT_DAYS)
    return t[["member_id", "part", "score", "sentences", "mean_sentiment", "date", "recent"]]


def score_members(sentences, asof=ASOF):
    """One row per member who answered. A part nobody mentioned stays empty."""
    t = part_scores(sentences, asof)
    wide = t.pivot(index="member_id", columns="part", values="score")
    wide = wide.reindex(columns=list(PARTS.values())).astype("Int64")
    last = sentences[sentences.date <= pd.Timestamp(asof)].groupby("member_id").date.max()
    out = wide.reindex(last.index)
    out["lastSurveyDate"] = last.dt.date
    out["recent"] = last >= pd.Timestamp(asof) - pd.Timedelta(days=RECENT_DAYS)
    return out.reset_index()
