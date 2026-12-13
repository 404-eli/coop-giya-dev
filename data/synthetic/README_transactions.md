# Synthetic cooperative data: transactions and services

**All data is synthetic and not calibrated to any real cooperative.** Names, positions and records are fictional. For a university class demo only.

Run `python3 generate_transactions.py` (numpy 2.5, pandas 3.0, seed 20261212). It rewrites `data/` and `truth/` and prints the checks. Every chosen number is in the config block at the top. `checks_output.txt` holds the printed result of the delivered run.

## Columns

| File | Columns |
|---|---|
| synthetic/data/members.csv | member_id, full_name, sex, occupation, barangay, branch, join_date, latitude, longitude |
| synthetic/data/barangays.csv | barangay, city, province, latitude, longitude, member_count |
| synthetic/data/loans.csv | loan_id, member_id, product, principal, release_date, term_months, monthly_installment |
| synthetic/data/repayments.csv | loan_id, installment_no, due_date, amount_due, date_paid, amount_paid |
| synthetic/data/savings_transactions.csv | txn_id, member_id, date, type, amount, balance_after |
| synthetic/data/services_catalog.csv | service_id, service_name, category, description, typical_fee |
| synthetic/data/services_availed.csv | availed_id, member_id, service_id, availed_date, end_date, status, fee_paid, amount_per_period, remarks |
| synthetic/truth/member_truth_monthly.csv | member_id, month, day_to_day, resilience, goals, confidence, current_event, outside_debt, discipline |
| synthetic/truth/service_effects.csv | availed_id, parts_affected, effect_size, lag_months, applied |

The `truth/` files are for writing survey answers and checking results. **They must never be an input to scoring.** `discipline` is 0 to 1.

`effect_size` units depend on the part: level points (SV02, SV03, SV04, SV08), income fraction (SV05, SV09), cost multiplier 0.5 (SV06, SV07), 0 for SV10. For SV06 and SV07, `applied` is yes only if a matching event happened while cover was in force.

## Locations

**Every coordinate is approximate and unverified.** Member positions are fictional, not real addresses: barangay center plus up to 0.01 degrees in each direction.

- Tibungco, Mandug, Bangkas Heights, Cabantian, Waan: centers from PhilAtlas (philatlas.com).
- **Katipunan and Salvacion: not found in PhilAtlas's Davao City barangay list.** They are placed near Mintal and may not be real Davao City barangays. Salvacion therefore sits inland although it holds fisherfolk.
- `province` is "Davao del Sur" as the task asked. Davao City is administratively independent and only grouped with that province.

## Assumptions

**Members**
- Barangay counts: Tibungco 36, Mandug 36, Bangkas Heights 27, Cabantian 30, Waan 35, Katipunan 37, Salvacion 24.
- "Farmers" for barangay placement means rice or corn farmers and banana farmworkers.
- Join dates fall between 2012 and 2023. Household size is 1 to 7 and is not exported.

**Money**
- Mean monthly income (PHP): vendor 15,000; store owner 18,000; fisherfolk 12,000; farmworker 13,000; farmer 14,000; salaried 24,000. Essentials are 45% to 80% of base income.
- Salaried get one extra month in December, farmworkers half a month. Rice and corn farmers get two harvest months at 5x base and ten months at 0.2x.
- Members keep cash outside savings. Loan proceeds are not modelled as cash (treated as already spent).
- Shortfalls use savings first, then outside borrowing (6% a month, 20% of principal repaid monthly, capped at 3 months of income).
- Outside borrowing events add debt. Luz's tuition is an expense that goes through savings first.

**Loans and payments**
- Each installment is capped at 20%, 15% or 12% of base income for members with 1, 2 or 3 loans (product minimums still apply). **Principals therefore sit toward the low end of some ranges** (crop loans reach only 17,000; microenterprise 49,000).
- Every loan has at least one installment due inside the window. Members may hold two loans of the same product.
- Discipline 0.67 and up pays 0 to 3 days early; 0.42 to 0.67 pays 0 to 3 days late; below 0.42 pays 0 to 20 days late, with a 15% chance of paying only part. Any payment has a 2% chance of being 5 to 25 days late.
- A payment that would fall after 2026-11-30 is recorded as unpaid.
- "More than 30 days late" counts partial payments as unpaid for their shortfall.

**Savings**
- SV02 and SV03 contributions are not in `savings_transactions`; that table is the regular savings account only.

**Services**
- Fees are invented. STOPPED chance rises as discipline falls. COMPLETED after: counselling 90 days, referral 30, insurance 365, seminar 30, GAD training 45.
- Stress for selection = low savings buffer, any event, any late or short payment (from a run without services).
- A working effect has a 65% chance and starts 2 to 4 months after availing.

**Demo members**
- Only circumstances are set (event, income or cost trend, loan count, opening savings, tuition bills). Discipline and payments come from the normal rules.
- Luz's tuition bills were changed after early runs (first June and November, then January 8,000 and August 10,000, now January 11,000 and August 10,000) until the records showed savings emptied at least twice.

## Changes made after seeing results

1. Luz's tuition timing and amounts (above).
2. Service choice now holds the "no obvious connection" share at one third (the first run gave 42%).

No setting was changed to move the late-payment share. It was 21.3% in the first run and is 20.9% now, above the expected 10 to 20%.

## Limits to know before building on this

- Luz's savings reach zero on 3 January (tuition) and again in June (two withdrawals, 8 and 28 June). The August tuition bill finds the account already empty, and it stays at zero to November.
- Editha's rising supplier prices lower her hidden cash margin but do not show in her savings or payments.
- Hidden levels track the records only partly. Member-average correlation with the share of short or unpaid installments is about -0.4 for day-to-day and resilience, -0.16 for goals and 0.00 for confidence. A score built only from transactions should not be expected to recover goals or confidence.
- "Paid every installment on time" is reported two ways, because the middle discipline tier pays up to 3 days late by design.
