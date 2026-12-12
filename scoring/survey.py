"""Survey score: written answers -> a 0 to 100 score for each of the four parts.

1. Split each response into sentences.
2. Classify each sentence as D, R, G, C or OTHER (MiniLM embeddings + logistic regression).
3. Score each sentence's sentiment. Several models are compared: a pretrained one as it is,
   and logistic regressions trained on the `expressed_sentiment` labels.
4. Turn sentiment into a score per member and part.

Both models are TRAINED on truth/survey_sentence_truth.csv (the `true_indicator` and
`expressed_sentiment` columns), so their accuracy can only be reported by
cross-validation: every sentence is predicted by a model that never saw that
sentence text.
`member_true_band` is never read here. Sex, barangay and occupation are not used.
"""
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from scipy.sparse import csr_matrix, hstack
from sentence_transformers import SentenceTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import GroupKFold
from transformers import AutoModelForSequenceClassification, AutoTokenizer

# scikit-learn 1.10 warns that `C` will be renamed in 1.14. Results are the same.
warnings.filterwarnings("ignore", message=".*'C' was deprecated.*")

# ---------------- values you can change ----------------
ASOF = "2026-11-30"
RECENT_DAYS = 90               # an answer this new counts as recent

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
SENTIMENT_MODEL = "cardiffnlp/twitter-roberta-base-sentiment-latest"
C = 10                         # carried over from main.ipynb, not tuned on this data
FOLDS = 5
SENTIMENT_METHOD = "auto"      # or one of: pretrained, words, meaning, tone, combined
TIE = 0.01                     # a simpler model this close to the best one is preferred
# -------------------------------------------------------

LABELS = ["D", "R", "G", "C", "OTHER"]
TONES = ["negative", "neutral", "positive"]
TRAINED = ["words", "meaning", "tone", "combined"]      # simplest first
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


def load_labels(truth_dir, sentences, column):
    """One label column (true_indicator or expressed_sentiment), in the order of `sentences`."""
    labels = pd.read_csv(
        Path(truth_dir) / "survey_sentence_truth.csv",
        usecols=["response_id", "sentence_no", "sentence_text", column],
    )
    m = sentences.merge(labels, on=["response_id", "sentence_no"], how="left", validate="one_to_one")
    if not (m.text == m.sentence_text).all():
        raise ValueError("Labels do not line up with the sentences")
    return m[column].to_numpy()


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


def tone_model(texts, model_name=None):
    """Run the pretrained sentiment model once.

    Returns its three probabilities, and the 768-number summary of each sentence that
    it computes just before deciding. That summary is what `tone` and `combined` learn from.
    """
    name = model_name or SENTIMENT_MODEL
    tokenizer = AutoTokenizer.from_pretrained(name)
    model = AutoModelForSequenceClassification.from_pretrained(name).eval()
    texts = list(texts)
    probs, vectors = [], []
    for i in range(0, len(texts), 32):
        batch = tokenizer(texts[i:i + 32], padding=True, truncation=True, max_length=128, return_tensors="pt")
        with torch.no_grad():
            out = model(**batch, output_hidden_states=True)
        probs.append(out.logits.softmax(dim=-1).numpy())
        vectors.append(torch.nn.functional.normalize(out.hidden_states[-1][:, 0], dim=1).numpy())
    order = [model.config.id2label[i].lower() for i in range(model.config.num_labels)]
    table = pd.DataFrame(np.vstack(probs), columns=order)[TONES]
    return table, np.vstack(vectors)


def word_vectorizers():
    """Count the words and word pairs used, and short runs of letters (catches typos)."""
    return [
        TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True),
        TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True),
    ]


def sentiment_out_of_fold(method, texts, labels, meaning=None, tone=None):
    """Probability of each tone, predicted by a model that did not train on that sentence."""
    texts = np.array(list(texts), dtype=object)
    proba = pd.DataFrame(0.0, index=range(len(texts)), columns=TONES)
    splits = GroupKFold(n_splits=FOLDS).split(texts, labels, fold_groups(texts))
    for train, test in splits:
        X_train, X_test = [], []
        if method in ("words", "combined"):
            for v in word_vectorizers():        # vocabulary comes from the training folds only
                X_train.append(v.fit_transform(texts[train]))
                X_test.append(v.transform(texts[test]))
        for name, vectors in (("meaning", meaning), ("tone", tone)):
            if method in (name, "combined"):
                X_train.append(csr_matrix(vectors[train]))
                X_test.append(csr_matrix(vectors[test]))
        # No class weights: the probabilities are used as a score, so they should not be tilted.
        clf = LogisticRegression(C=C, max_iter=5000)
        clf.fit(hstack(X_train).tocsr(), labels[train])
        proba.loc[test, clf.classes_] = clf.predict_proba(hstack(X_test).tocsr())
    return proba


def compare_sentiment(sentences):
    """Accuracy of every sentiment model against the labels."""
    y = sentences.true_sentiment
    rows = {}
    for method in ["pretrained"] + TRAINED:
        pred = sentences[f"label_{method}"]
        row = {"accuracy": accuracy_score(y, pred), "macro F1": f1_score(y, pred, average="macro")}
        for t in TONES:
            row[f"{t} found"] = (pred[y == t] == t).mean()
        rows[method] = row
    return pd.DataFrame(rows).T


def choose_method(table):
    """Highest macro F1. A simpler trained model within TIE of it wins instead."""
    best = table["macro F1"].max()
    for method in ["pretrained"] + TRAINED:
        if table.loc[method, "macro F1"] >= best - TIE:
            return method


def analyze(data_dir, truth_dir, embedder=None):
    """The whole sentence-level pipeline. Returns one row per sentence."""
    s = load_sentences(data_dir)
    y = load_labels(truth_dir, s, "true_indicator")
    X = embed(s.text, embedder)
    proba, fold = classify_out_of_fold(X, y, s.text)
    out = s.assign(true_indicator=y, predicted=proba.idxmax(axis=1), fold=fold,
                   probability=proba.max(axis=1), by_description=classify_by_description(X, embedder))

    y_tone = load_labels(truth_dir, s, "expressed_sentiment")
    pretrained, T = tone_model(s.text)
    results = {"pretrained": pretrained}
    for method in TRAINED:
        results[method] = sentiment_out_of_fold(method, s.text, y_tone, X, T)
    out["true_sentiment"] = y_tone
    for method, p in results.items():
        out[f"label_{method}"] = p[TONES].idxmax(axis=1)
        out[f"s_{method}"] = p.positive - p.negative

    method = SENTIMENT_METHOD
    if method == "auto":
        method = choose_method(compare_sentiment(out))
    out[TONES] = results[method][TONES]
    out["sentiment"] = out.positive - out.negative            # -1 to +1
    out["sentiment_method"] = method
    return out


def word_model(sentences):
    """A word-only model fitted on every sentence, for looking at which words carry tone.

    For reading only: it is not the model behind the scores.
    """
    v = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    X = v.fit_transform(sentences.text)
    clf = LogisticRegression(C=C, max_iter=5000).fit(X, sentences.true_sentiment)
    w = dict(zip(clf.classes_, clf.coef_))
    weights = pd.Series(w["positive"] - w["negative"], index=v.get_feature_names_out())
    return v, weights


def words_in(sentence, v, weights):
    """How much each word or word pair pushes one sentence toward positive (+) or negative (-)."""
    row = v.transform([sentence])
    names = v.get_feature_names_out()[row.indices]
    push = pd.Series(row.data * weights[names].to_numpy(), index=names)
    return push.sort_values()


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
