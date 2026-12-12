# Prompt 2: Synthetic survey responses (raw text)

Attach `members.csv` and `member_truth_monthly.csv` from Prompt 1.

## Task
Create synthetic written survey responses from cooperative members for a financial health demo. The responses will later be split into sentences, classified into four indicators (D, R, G, C), and scored for sentiment. Write the sentences yourself, then use a seeded Python script, `generate_survey.py`, to assemble them into responses and save the files. Use seed 20261212. Do not ask questions. If something is unclear, make a simple assumption and list it in the README. Do not change the attached files, and do not write classification, sentiment, or scoring code.

## The four indicators
- D, day-to-day: managing regular expenses such as food, rent, bills, tuition, and transport.
- R, resilience: coping with a sudden expense or a bad stretch, and having savings or help to fall back on.
- G, goals: progress toward something the member is saving or planning for.
- C, confidence: how in control the member feels about money, and how they feel about the future.

## What members were asked
One open prompt, shown here for the README only and not put in the data file:

"How are you doing with your money lately? Write as much as you like."

The prompt does not name the four indicators. Members write whatever they think of, so a response may cover one to four of them, in any order.

## Output
1. `data/survey_responses.txt`: raw text, one response per line, in English. Each response is a continuous paragraph. Sentences are separated by a period and a space, and the line ends with a period. Nothing else is in the file: no IDs, dates, headers, or blank lines.
2. `data/survey_index.csv`: response_id, line_number, member_id, date. Line number matches the line in the text file.

Text rules, so that splitting on periods is reliable:
- Use periods only to end sentences. No question marks, exclamation marks, or ellipses. No periods inside a sentence: no abbreviations, decimals, or "P5.00". Write amounts as "5000 pesos" or "5k".
- Commas are allowed.

## Who answered and when
- About 35% of members answered within the 90 days before 2026-11-30, 20% only earlier than that, and 45% never.
- About half of those who answered have two survey dates, so each date is a separate response.
- All dates fall between 2025-12-01 and 2026-11-30.

| Demo member | Survey |
|---|---|
| Marilou Bantayan | recent |
| Precy Ramos | old only |
| Danilo Ceniza | old only |
| Editha Solano | recent |
| Luz Amparo | old only |

## How to write responses
- Each response has 3 to 8 sentences. About 60% touch at least three indicators. The rest touch one or two.
- About 10% of sentences are not about any indicator (a greeting, a thank you, a comment about the weather or the coop). Label these OTHER.
- Each sentence should be about one indicator. About 5% may touch two, for example a sentence about tuition and the fear of falling behind. Label the main one and flag it ambiguous.
- Match each indicator's tone to that member's level for that indicator in the month of the survey. Use three bands: struggling (under 40), managing (40 to 59), and doing well (60 or more). Use an event sentence (illness, lost work, poor catch or harvest, tuition, outside debt) only for a member who has that event that month.
- Mention the member's occupation naturally where it fits, such as the catch, the harvest, the store, or the market stall.
- Write at least 40 distinct sentences per indicator per band, and at least 40 for OTHER. Do not build sentences from fill-in-the-blank templates. No single sentence may appear more than 3 times in the whole file.
- Language: English only. No Bisaya or Tagalog words. Short and informal, as typed on a phone, with some typos, lowercase starts, and shortened words.
- Make about 15% of responses imperfect, with at least one imperfect sentence: vague, very short, off-topic, or more hopeful than the member's real situation. People often understate trouble. A sentence can be negative in tone while the member's band is "managing", and the reverse.
- Do not put levels, bands, or scores in the data files.

## Hidden truth file
Save `truth/survey_sentence_truth.csv`, one row per sentence: response_id, sentence_no, sentence_text, true_indicator (D, R, G, C, or OTHER), ambiguous (yes or no), expressed_sentiment (negative, neutral, or positive, from the words of the sentence), member_true_band (struggling, managing, or doing well for that indicator that month, blank for OTHER), imperfect (yes or no).

This file is the answer key for testing the classifier and the sentiment engine. It must never be an input to them.

## Checks to run and print
- Every member_id in the index exists in `members.csv`.
- Number of lines in the text file equals the number of rows in the index.
- Splitting each line on ". " gives the same sentences as the truth file.
- No sentence-ending marks other than periods, and no periods inside sentences.
- Survey coverage: recent, old only, never.
- Number of sentences, label counts (D, R, G, C, OTHER), and sentiment counts.
- Share of responses touching 1, 2, 3, and 4 indicators.
- Number of distinct sentences and the most times any single sentence is reused.
- Share of imperfect responses, and of ambiguous sentences.

## Deliver
The script, the text file, the index, the truth file, and a short README with the assumptions. State that all responses are synthetic.
