# Data dictionary: synthetic demo data

Covers every file in `data/synthetic/data/` and `data/synthetic/truth/`. All records are synthetic and not calibrated to any real cooperative.

## General notes

- CSV files are comma-delimited with a header row, `.` decimal separator, and no thousands separators. An empty field means null. Line endings may be LF or CRLF.
- `survey_responses.txt` is plain text with one response per line and no header.
- Dates are `YYYY-MM-DD`. Months are `YYYY-MM`.
- Amounts are PHP.
- History window: 2025-12-01 to 2026-11-30. The as-of date for all files is 2026-11-30.
- Loan rates are percent per month, add-on method: total interest = principal x rate x term, and installment = (principal + total interest) / term, rounded to centavos.
- One branch, "Mintal Branch 1", 225 members, 7 barangays.
- **`data/` may be used for scoring. `truth/` is for checking results only and must never be a scoring input.** The same applies to `sentence_bank.py`, which holds survey labels.

## Known limits and quirks

- The data is clean: no deliberate duplicates, reversals, late postings, or encoding errors.
- Coordinates are approximate and unverified. Member points are fictional.
- Katipunan and Salvacion were not found in PhilAtlas's Davao City barangay list. They are placed near Mintal.
- `province` reads "Davao del Sur". Davao City is administratively independent and only grouped with that province.
- There are no penalties, arrears, loan status, or posting dates. A shortfall on one installment is not carried to the next.
- `repayments` holds only installments due inside the window. 113 loans start at an `installment_no` above 1, and their earlier payment history is not available.
- An installment due in November 2026 may be unpaid without counting as late.
- Loan principals sit toward the low end of some product ranges because installments were capped by income.
- Survey coverage is partial: of 225 members, 79 have a recent response (2026-09-01 or later), 45 have only older ones, and 101 have none.
- Some survey sentences have typos, short forms, or a lowercase first letter. This is intended.

## Extract scope

- `members`, `barangays`: all 225 members and their 7 barangays.
- `loans`: 359 loans, 1 to 3 per member, released 2025-06-01 to 2026-10-31, each with at least one installment due in the window.
- `repayments`: installments due 2025-12-15 to 2026-11-30.
- `savings_transactions`: the regular savings account only, one per member, starting with an opening balance on 2025-12-01. Emergency and daily savings contributions are not included.
- `services_availed`: services other than Regular Savings, availed 2024-01-01 or later.
- `survey_index`, `survey_responses`: 186 responses from 124 members.

## Relationships

```
members.barangay                    -> barangays.barangay
loans.member_id                     -> members.member_id
repayments.loan_id                  -> loans.loan_id
savings_transactions.member_id      -> members.member_id
services_availed.member_id          -> members.member_id
services_availed.service_id         -> services_catalog.service_id
survey_index.member_id              -> members.member_id
survey_index.line_number            -> line of survey_responses.txt (first line = 1)
member_truth_monthly.member_id      -> members.member_id
service_effects.availed_id          -> services_availed.availed_id
survey_sentence_truth.response_id   -> survey_index.response_id
```

In the tables below, **snapshot** means the value as of 2026-11-30. **Historical** means it was true on the date it records. **Reference** means lookup data.

---

# Input files (`data/`)

## members

Grain: one row per member. Primary key: `member_id`. Foreign key: `barangay`. Rows: 225.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| member_id | text | M001 to M225 | N | Member ID. | historical |
| full_name | text | unique | N | Fictional name. | historical |
| sex | text | M, F | N | Sex. | historical |
| occupation | text | market vendor, sari-sari store owner, fisherfolk, banana farmworker, rice or corn farmer, salaried employee | N | Occupation. | historical |
| barangay | text | FK barangays | N | Residence barangay. | historical |
| branch | text | Mintal Branch 1 | N | Branch. | reference |
| join_date | date | 2012 to 2023 | N | Membership date. | historical |
| latitude | decimal | approx. | N | Barangay center plus up to 0.01 degrees. | reference |
| longitude | decimal | approx. | N | As latitude. | reference |

## barangays

Grain: one row per barangay. Primary key: `barangay`. Rows: 7.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| barangay | text | Tibungco, Mandug, Bangkas Heights, Cabantian, Waan, Katipunan, Salvacion | N | Barangay name. | reference |
| city | text | Davao City | N | City. | reference |
| province | text | Davao del Sur | N | Province. | reference |
| latitude | decimal | approx. | N | Barangay center. Unverified. | reference |
| longitude | decimal | approx. | N | As latitude. | reference |
| member_count | integer | 24 to 37 | N | Members living there. | snapshot |

## loans

Grain: one row per loan. Primary key: `loan_id`. Foreign key: `member_id`. Rows: 359. A member may hold two loans of the same product.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| loan_id | text | L0001 to L0359 | N | Loan ID. | historical |
| member_id | text | FK members | N | Borrower. | historical |
| product | text | see product table | N | Loan product. | historical |
| principal | integer | 3000 to 131000 | N | Amount borrowed, PHP. | historical |
| release_date | date | 2025-06-01 to 2026-10-31 | N | Release date. | historical |
| term_months | integer | 3 to 36 | N | Term. | historical |
| monthly_installment | decimal(2) | PHP | N | Scheduled monthly payment, principal plus interest. | historical |

### Loan products (reference, not a file)

Ranges below are the design limits, followed by the range found in the data.

| product | who | rate per month | principal, design | principal, in data | term, months |
|---|---|---|---|---|---|
| Rice & Corn Crop Loan | rice or corn farmer | 1.50 | 10,000 to 60,000 | 10,000 to 17,000 | 4 to 6 |
| Salary Loan | salaried employee | 1.00 | 20,000 to 150,000 | 20,000 to 131,000 | 12 to 36 |
| Microenterprise Loan | market vendor, sari-sari store owner | 1.75 | 15,000 to 100,000 | 15,000 to 49,000 | 6 to 18 |
| Petty Cash Loan | anyone | 2.00 | 3,000 to 20,000 | 3,000 to 14,000 | 3 to 6 |
| Calamity Loan | anyone | 1.00 | 5,000 to 30,000 | 5,000 to 26,000 | 6 to 12 |

## repayments

Grain: one row per installment due in the window. Primary key: `loan_id`, `installment_no`. Foreign key: `loan_id`. Rows: 1,963.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| loan_id | text | FK loans | N | Loan. | historical |
| installment_no | integer | 1 or more | N | Position in the loan's full schedule. | historical |
| due_date | date | 15th or last day of month | N | Due date. | historical |
| amount_due | decimal(2) | PHP | N | This installment only. Equals `monthly_installment`. | historical |
| date_paid | date | up to 2026-11-30 | Y | Date paid. Empty if nothing was paid. | snapshot |
| amount_paid | decimal(2) | 0 to amount_due | N | Amount paid. Less than `amount_due` means partial (81 rows). 0 means unpaid. | snapshot |

Days late = `date_paid` minus `due_date`. A negative value means paid early.

## savings_transactions

Grain: one row per posting. Primary key: `txn_id`. Foreign key: `member_id`. Rows: 8,367.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| txn_id | text | T000001 onward | N | Posting ID. Ordered by member, then sequence. | historical |
| member_id | text | FK members | N | Account owner. | historical |
| date | date | 2025-12-01 to 2026-11-28 | N | Transaction date. | historical |
| type | text | OPENING_BALANCE, DEPOSIT, WITHDRAWAL | N | Type. | historical |
| amount | integer | positive PHP | N | Opening balance: 350 to 15,000. Others: 50, 100, 200, 500, 1000, 2000, 5000, or a different amount when a withdrawal empties the account. | historical |
| balance_after | integer | 0 or more | N | Balance after this row. | historical |

## services_catalog

Grain: one row per service. Primary key: `service_id`. Rows: 10.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| service_id | text | SV01 to SV10 | N | Service ID. | reference |
| service_name | text | see below | N | Name. | reference |
| category | text | SAVINGS, COUNSELLING, LIVELIHOOD, INSURANCE, EDUCATION, OTHER | N | Group. | reference |
| description | text | | N | One-line description. | reference |
| typical_fee | integer | PHP, 0 = free | N | Invented fee. | reference |

SV01 Regular Savings Deposit, SV02 Emergency Share Savings, SV03 Daily Savings, SV04 Debt Counselling, SV05 Livelihood Loan Referral, SV06 MBA Insurance, SV07 FuneCare, SV08 Financial Literacy Seminar, SV09 GAD Livelihood Training, SV10 Ancillary Rental.

## services_availed

Grain: one row per service availed. Primary key: `availed_id`. Foreign keys: `member_id`, `service_id`. Rows: 69, from 56 members. SV01 is held by everyone and is not listed.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| availed_id | text | A001 to A069 | N | Record ID. | historical |
| member_id | text | FK members | N | Member. | historical |
| service_id | text | SV02 to SV10 | N | Service. SV09 is female members only. | historical |
| availed_date | date | 2024-01-01 or later | N | Start date. May be before the window. | historical |
| end_date | date | up to 2026-11-30 | Y | Empty when status is ACTIVE. | snapshot |
| status | text | ACTIVE, COMPLETED, STOPPED | N | COMPLETED = course finished or cover expired. STOPPED = member dropped out. | snapshot |
| fee_paid | integer | PHP | N | Fee paid. | historical |
| amount_per_period | decimal | SV02: 50, 100, 200 per week. SV03: 10, 20 per day. | Y | Only for SV02 and SV03. | historical |
| remarks | text | Finished, Missed contributions, Referred by branch staff, Stopped attending | Y | Short note. | historical |

## survey_index

Grain: one row per response. Primary key: `response_id`. Foreign key: `member_id`. Rows: 186. 62 members answered twice and 62 once.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| response_id | text | SR0001 to SR0186 | N | Response ID. | historical |
| line_number | integer | 1 to 186 | N | Line in `survey_responses.txt`. | reference |
| member_id | text | FK members | N | Respondent. | historical |
| date | date | 2025-12-01 to 2026-11-30 | N | Date answered. | historical |

## survey_responses.txt

Grain: one line per response, 186 lines, each with 3 to 8 sentences in English. Question asked (not in the file): "How are you doing with your money lately? Write as much as you like."

To split into sentences, remove the final period, then split on `. `. Periods appear only at sentence ends.

---

# Truth files (`truth/`): evaluation only

## member_truth_monthly

Grain: one row per member per month. Primary key: `member_id`, `month`. Rows: 2,700.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| member_id | text | FK members | N | Member. | historical |
| month | text | 2025-12 to 2026-11 | N | Month. | historical |
| day_to_day | integer | 0 to 100 | N | Hidden level. Higher is healthier. | historical |
| resilience | integer | 0 to 100 | N | As above. | historical |
| goals | integer | 0 to 100 | N | As above. | historical |
| confidence | integer | 0 to 100 | N | As above. | historical |
| current_event | text | hospitalization, funeral, lost work, poor harvest or catch, outside borrowing | Y | Bad stretch in that month, if any. | historical |
| outside_debt | text | yes, no | N | Owes money outside the coop. | historical |
| discipline | decimal | 0 to 1 | N | Fixed trait that drives payment timing. | reference |

## service_effects

Grain: one row per availed service. Primary key: `availed_id`. Rows: 69.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| availed_id | text | FK services_availed | N | Record. | reference |
| parts_affected | text | resilience; day_to_day;confidence; goals;confidence; income;day_to_day; hospitalization cost; funeral cost; none | N | What the service can change. | reference |
| effect_size | decimal | | N | Level points (SV02, SV03, SV04, SV08), income fraction (SV05, SV09), cost multiplier 0.5 (SV06, SV07), 0 (SV10). | reference |
| lag_months | integer | 2 to 4 | N | Months before the effect starts. | reference |
| applied | text | yes, no | N | Whether the effect took place. | historical |

## survey_sentence_truth

Grain: one row per sentence. Primary key: `response_id`, `sentence_no`. Rows: 881.

| column | type | allowed values / format | nulls | description | snapshot or historical |
|---|---|---|---|---|---|
| response_id | text | FK survey_index | N | Response. | reference |
| sentence_no | integer | 1 to 8 | N | Position in the response. | reference |
| sentence_text | text | no final period | N | The sentence. 642 distinct. | reference |
| true_indicator | text | D, R, G, C, OTHER | N | D day-to-day, R resilience, G goals, C confidence, OTHER off-topic. | reference |
| ambiguous | text | yes, no | N | Touches two indicators. Only the main one is labelled. | reference |
| expressed_sentiment | text | positive, neutral, negative | N | Sentiment of the words. | reference |
| member_true_band | text | struggling (0 to 39), managing (40 to 59), doing well (60 to 100) | Y | The member's hidden level for that indicator that month. Empty for OTHER. | reference |
| imperfect | text | yes, no | N | Part of a deliberately understated, vague, or off-topic response. | reference |
