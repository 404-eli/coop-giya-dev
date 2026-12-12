# Synthetic data for the demo

Everything here is synthetic and not calibrated to any real cooperative. The dashboard does not read this folder. It still reads `data/sample/`.

| Path | What it holds |
|---|---|
| data/ | Member, loan, repayment, savings, service and survey files. These are the only inputs for scoring. |
| truth/ | Answer keys, for checking results only. Never an input to scoring. |
| prompts/ | The task descriptions used to make the data |
| generate_transactions.py | Makes the transaction and service files (needs numpy and pandas) |
| generate_survey.py, sentence_bank.py | Makes the survey files. `sentence_bank.py` holds the labels, so it is also not a scoring input. |
| README_transactions.md, README_survey.md | Columns, assumptions and limits |
| checks_output*.txt | Printed checks from the delivered runs |

To regenerate, run from this folder, in this order:

    python generate_transactions.py
    python generate_survey.py
