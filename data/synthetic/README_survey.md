# Synthetic survey responses

**All responses are synthetic.** No real person wrote any of them. They were written for a university class demo and are not calibrated to how real cooperative members write.

## What members were asked

"How are you doing with your money lately? Write as much as you like."

This prompt is shown here only. It is not in the data file.

## How to run

Put `generate_survey.py` and `sentence_bank.py` in the Prompt 1 folder, which holds `data/members.csv` and `truth/member_truth_monthly.csv`, then run:

    python3 generate_survey.py

It uses only the Python standard library and seed 20261212. It reads the two input files, never writes them, and prints the checks. `checks_output_survey.txt` holds the printed result of the delivered run.

## Files

| File | What it holds |
|---|---|
| data/survey_responses.txt | One response per line, raw text |
| data/survey_index.csv | response_id, line_number, member_id, date |
| truth/survey_sentence_truth.csv | One row per sentence, the answer key |
| sentence_bank.py | The written sentences with their labels |
| generate_survey.py | Assembly and checks |

**The truth file and `sentence_bank.py` both hold the labels. Neither may be an input to the classifier or the sentiment engine.**

`sentence_text` in the truth file has no final period. To split a line, remove the last period and split on ". ".

## Delivered run

186 responses, 881 sentences, 642 distinct. Coverage is 79 recent, 45 old only and 101 never, out of 225 members.

## Assumptions

**Who and when**
- "Within the 90 days before 2026-11-30" means 2026-09-01 to 2026-11-30.
- All five demo members have two survey dates. Their months were chosen by hand: Marilou 2026-06 and 2026-10, Precy 2026-06 and 2026-08, Danilo 2026-04 and 2026-08, Editha 2026-03 and 2026-11, Luz 2026-01 and 2026-08. The day is random.
- Two dates from one member are in different months and at least 30 days apart.

**Events**
- The truth file has no tuition event. Tuition sentences are used only for Luz Amparo in January and August 2026, the tuition months in the Prompt 1 README.
- A funeral counts as an event, like the others in `current_event`.
- Hospitalization stands for illness.
- "Outside debt" means `outside_debt` is yes that month. Sentences that say money was borrowed appear only then. Coop loans are not mentioned, because the loan file was not attached.
- Not every member with an event mentions it.

**Writing**
- Each sentence was written by hand by Claude, an AI model. The script then added one typo or short form to some bank sentences and a capital first letter to others. A sentence looks the same each time it is reused.
- "sari-sari" is not used in the text because of the English-only rule. "pesos" and "k" are used for amounts.
- The 40 sentences per indicator and band rule is met in the bank. The output file has fewer distinct sentences in some cells (see Limits).

**Composition**
- Indicator counts per response: 12% touch one, 28% two, 42% three, 18% four.
- "Touched" counts the main label only, not the second topic of an ambiguous sentence.
- A response does not mix a positive and a negative sentence on the same indicator, apart from ambiguous and imperfect sentences.
- An ambiguous sentence is used only when the member is in the same band for both of its indicators that month.
- "Imperfect" covers understated or too hopeful sentences, vague or very short ones, and off-topic ones (labelled OTHER). About 45% of imperfect responses are drawn from members who are struggling on some indicator.

## Limits to know before testing with this

- **Few struggling cases.** The output has only 34 struggling sentences for D, 21 for R, 19 for G and 12 for C. Accuracy on those cells will be rough, especially C.
- **Easier than real text.** Sentences are short, mostly on one topic and clearly worded. Results here will probably be better than on real answers.
- **Labels are not independently checked.** The indicator and sentiment labels are the writer's judgement. Some sentences could reasonably be read another way. Have one or two people label a sample before relying on the scores.
- **Same-model risk.** If the classifier or sentiment engine uses a Claude model, it is being tested on text written by the same family of model. This may raise its scores.
- **Sentiment follows the band closely.** Most doing-well sentences are positive and most struggling ones negative.
