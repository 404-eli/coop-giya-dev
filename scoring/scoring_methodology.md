# Financial health scoring engine: methodology

MGT101 cooperative financial health platform. Proof of concept, as of 13 December 2026.

**All data is synthetic.** The results show that the method runs and behaves sensibly on made-up data. They do not show that it measures the financial health of real members.

## 1. Overview

The engine gives each member a score from 0 to 100, built from two halves.

| Half | Source | Method |
|---|---|---|
| Credit score | Loan repayments and savings | A points system with fixed rules. No machine learning. |
| Survey score | Written answers about money | Sentence classification and sentiment models |

```
overall = 50% credit score + 50% survey score
overall = credit score alone, marked "credit only", if the member has no survey score
```

All scores are calculated as of 30 November 2026.

## 2. Data

| File | What it holds | Used by |
|---|---|---|
| members.csv | 225 members | Credit (ID and name only) |
| loans.csv | Loans per member | Credit |
| repayments.csv | 1,963 installments, including 81 partial and 81 unpaid | Credit |
| savings_transactions.csv | Deposits, withdrawals, balances | Credit |
| survey_responses.txt, survey_index.csv | 186 responses, 881 sentences (642 different) | Survey |
| truth/survey_sentence_truth.csv | Indicator and sentiment label per sentence | Training the survey models |
| truth/member_truth_monthly.csv | Hidden level per member, part and month | Checking results only |

**Not used as scoring inputs:** sex, barangay, occupation and weather.

Of the 225 members, 124 answered the survey (79 within the last 90 days, 45 only earlier) and 101 never answered.

## 3. Credit score

| Factor | Points | What it measures |
|---|---|---|
| Repayment history | 60 | How much of each installment was paid, and how promptly |
| Overdue today | 15 | Money still owed past its due date |
| Savings cushion | 15 | Savings compared with the monthly installment |
| Saving regularity | 10 | How often the member deposits |

### 3.1 Repayment history (60 points)

Each installment gets a value from 0 to 1:

```
installment value = share paid x timing value
```

| Paid | Timing value |
|---|---|
| Early, on time, or up to 3 days late | 1.0 |
| 4 to 15 days late | 0.7 |
| 16 to 30 days late | 0.4 |
| More than 30 days late | 0.2 |
| Not paid | 0 |

- **Partial payments** count for the share paid. Paying half on time gives 0.5.
- An unpaid installment due in the last 3 days is not counted yet.
- **Limited history:** every member's record is blended with 3 installments at the cooperative average, so a very short record cannot swing to an extreme. Members with fewer than 6 counted installments are flagged (77 members).

```
repayment rate = (sum of installment values + 3 x cooperative average) / (installments + 3)
points = 60 x repayment rate
```

### 3.2 Overdue today (15 points)

```
points = 15 x (1 - overdue amount / typical monthly installment), not below 0
```

No overdue amount gives 15. Owing a full month's installment or more gives 0.

### 3.3 Savings cushion (15 points)

```
months covered = average month-end balance, last 3 months / typical monthly installment
points = 15 x months covered / 3, not above 15
```

### 3.4 Saving regularity (10 points)

```
points = 10 x (quarters with at least one deposit, out of the last 4) / 4
```

The credit score is the sum of the four factors, rounded to a whole number.

## 4. Survey score

The score covers four parts of financial health:

| Code | Part | Meaning |
|---|---|---|
| D | Day-to-day | Managing regular expenses |
| R | Resilience | Coping with a sudden expense or bad stretch |
| G | Goals | Progress toward savings or plans |
| C | Confidence | Feeling in control and hopeful about money |

Sentences that fit none of these (greetings, thanks, unrelated remarks) are labelled OTHER and are not scored.

### 4.1 Step 1: split into sentences

The final period is removed and each response is split on ". ".

### 4.2 Step 2: classify each sentence

Each sentence is turned into 384 numbers by a pretrained model, `all-MiniLM-L6-v2`. A logistic regression trained on the `true_indicator` labels then assigns D, R, G, C or OTHER (C = 10, balanced class weights).

| Classifier | Accuracy | Macro F1 |
|---|---|---|
| Comparison: closest written description, no training | 0.512 | 0.508 |
| **Used: trained logistic regression** | **0.858** | **0.861** |

Macro F1 is the average quality across the classes, with each class counting equally. 1.0 is perfect.

### 4.3 Step 3: score the sentiment

We compared five options for reading each sentence as negative, neutral or positive. The trained ones learn from the `expressed_sentiment` labels.

| Option | What it is | Accuracy | Macro F1 |
|---|---|---|---|
| pretrained | `twitter-roberta-base-sentiment-latest` as it is | 0.691 | 0.705 |
| words | Word and letter patterns only | 0.615 | 0.504 |
| meaning | The 384 numbers from step 2 | 0.656 | 0.601 |
| **tone (used)** | The pretrained model's 768-number sentence summary, with a logistic regression on top | **0.826** | **0.801** |
| combined | words, meaning and tone together | 0.820 | 0.802 |

The rule is to take the highest macro F1, and to prefer a simpler option if it is within 0.01 of the best. That selects **tone**.

The pretrained model's own weights are not changed (no fine-tuning). Compared with using it as it is, tone corrects 174 sentences and newly misses 55. Its main new error is reading neutral sentences as positive.

```
sentence sentiment = P(positive) - P(negative)     (from -1 to +1)
```

### 4.4 Step 4: score each part

For each member and part, take the latest response that mentions the part and average the sentiment of its sentences on that part.

```
part score = 50 + 50 x average sentiment          (rounded, 0 to 100)
survey score = average of the parts the member mentioned
```

A part that was never mentioned stays blank. It is not counted as 50.

### 4.5 How the models were tested

We used 5-fold cross-validation: the sentences are split into five groups, and each group is predicted by a model trained on the other four. Identical sentences always stay in the same group, so a model is never tested on a sentence it trained on. The scores are built from these held-out predictions.

## 5. Combined score

| Case | Overall score | Label |
|---|---|---|
| Answer within the last 90 days | 50% credit + 50% survey | credit + recent survey |
| Only older answers | 50% credit + 50% survey, date shown | credit + old survey |
| No answer, or nothing scorable | Credit score | credit only |

### Worked example: Marilou Bantayan (M080)

| Step | Calculation | Result |
|---|---|---|
| Credit | 58.8 + 15 + 15 + 10 | 99 |
| Parts | day-to-day 6, resilience 48, goals 86, confidence 94 | |
| Survey | (6 + 48 + 86 + 94) / 4 | 58.5 |
| Overall | 0.5 x 99 + 0.5 x 58.5 | 79 |

Her goals score comes from a June answer and the other three from October. The example also shows that an average can hide a very low part: day-to-day is 6, but the overall score is 79.

## 6. Results

### 6.1 By group of members

| Label | Members | Mean credit | Mean survey | Mean overall |
|---|---|---|---|---|
| credit + recent survey | 79 | 90.1 | 72.1 | 81.2 |
| credit + old survey | 45 | 89.6 | 67.3 | 78.4 |
| credit only | 101 | 87.3 | none | 87.3 |

Across all 225 members, 211 score 60 or more, 13 score 40 to 59, and 1 scores under 40.

### 6.2 Agreement with the hidden levels

Correlation runs from -1 to 1. Higher means the score ranks members more like the hidden levels do.

Each part score against the hidden level in the month of the answer:

| Day-to-day | Resilience | Goals | Confidence |
|---|---|---|---|
| 0.59 | 0.62 | 0.50 | 0.45 |

Member scores against the average hidden level over 12 months, for the same 124 members who answered:

| Credit only | Survey only | Overall |
|---|---|---|
| 0.46 | 0.53 | 0.64 |

The two halves together agree with the hidden levels more than either one alone.

### 6.3 Group check

These groups are not scoring inputs. We checked them after scoring.

| Group | Mean overall score |
|---|---|
| Fisherfolk | 75.7 |
| Other occupations | 83.0 to 86.1 |
| Female / male | 83.7 / 83.0 |
| Barangays | 80.5 to 85.1 |

Fisherfolk are also lowest in the hidden levels.

## 7. Limits

**Data**
- Everything is synthetic. The survey sentences were written by an AI model to match the hidden levels, are short and clearly worded, and are in English only. Real answers will likely be harder to read.
- There are few sentences from struggling members, and the sentence labels were not checked by a second person.

**Method**
- The points, the 50/50 weights and the other settings are judgement calls. They were not fitted to data.
- The survey models were trained on labels in `truth/`. The data's own notes say those labels should not be a model input. We chose to train on them and report held-out results.
- The sentiment option was picked using the same cross-validation that reports its accuracy, so that figure is probably a little optimistic.

**Reading the scores**
- "Credit only" members score higher on average (87.3) than those who answered (81.2 and 78.4), although their hidden levels are similar (64.6 and 63.7). Do not rank the two groups together.
- Scores run high, so the engine may miss members who are struggling.
- Some survey scores rest on little evidence. Six members have only one part. The lowest scorer, M029 (36), has a survey score from one June answer about resilience.
- Parts can come from answers on different dates.

## 8. What we built

```
scoring/
  credit.py          credit score
  survey.py          sentence split, classifier, sentiment, part scores
  combine.py         overall score
  requirements.txt
  notebooks/
    01_credit.ipynb     credit rules, worked example, checks
    02_survey.ipynb     model comparison, accuracy, worked example
    03_combined.ipynb   full run, one member end to end, results
  out/
    member_scores.csv   one row per member, written by 03_combined
```

The logic is in the `.py` files and the notebooks import them.

To run on Windows, from the project folder:

```
.venv\Scripts\python.exe -m pip install -r scoring\requirements.txt
```

Then open the notebooks with the `.venv` kernel and choose Run All. The first run downloads the two language models, so it needs internet. Running with the network off has not been tested.

## 9. Not done yet: linking to the platform

- The engine saves a CSV file. It does not yet write the JSON format the dashboard reads.
- The dashboard has fields for the four parts but none for a credit score or an overall score.
- The engine does not produce the dashboard's tags, short reasons or score changes.
- The survey models are retrained on every run and are not saved. Scoring a new answer on the platform will need saved models.