# Prompt 1: Synthetic transaction and services data

## Task
Write and run a seeded Python script (or notebook), `generate_transactions.py`, that creates a small synthetic dataset for a cooperative financial health demo. Generate the data by running code, not by typing rows into chat. Do not ask questions. If something is unclear, make a simple assumption and list it in the README. If you cannot run code, say so and give me the script.

This is a proof of concept. Keep the code short and readable. Use only numpy and pandas. Use seed 20261212 and keep every number you choose in one config block at the top. Do not generate survey answers or write scoring code. Survey answers are generated separately from your truth file.

## Scope
- 225 members, one branch ("Mintal Branch 1").
- 12 months of history: 2025-12-01 to 2026-11-30.
- Barangays: Tibungco, Mandug, Bangkas Heights, Cabantian, Waan, Katipunan, Salvacion. Between 22 and 42 members each. Fisherfolk mostly in Tibungco and Salvacion. Farmers mostly in Katipunan, Waan, and Mandug.
- Occupations and member counts: market vendor 51, sari-sari store owner 28, fisherfolk 31, banana farmworker 39, rice or corn farmer 34, salaried employee 42.
- Every member has at least one loan.
- Not included: weather, data errors, calibration to any real portfolio, collector visits, 5Cs ratings, aging reports, staff, penalties, and product effect comparisons.

## Tables (CSV, in `data/`)
- `members`: member_id, full_name, sex (M or F), occupation, barangay, branch, join_date, latitude, longitude
- `barangays`: barangay, city, province, latitude, longitude, member_count
- `loans`: loan_id, member_id, product, principal, release_date, term_months, monthly_installment
- `repayments`: loan_id, installment_no, due_date, amount_due, date_paid, amount_paid
- `savings_transactions`: txn_id, member_id, date, type (OPENING_BALANCE, DEPOSIT, or WITHDRAWAL), amount, balance_after
- `services_catalog`: service_id, service_name, category, description, typical_fee
- `services_availed`: availed_id, member_id, service_id, availed_date, end_date, status (ACTIVE, COMPLETED, or STOPPED), fee_paid, amount_per_period, remarks

## Location
- `barangays` has one row per barangay in the scope list, in Davao City, Davao del Sur (the prototype's Mintal Branch 1 is in Davao City). `latitude` and `longitude` are the approximate center of the barangay. Use real approximate coordinates only where you are confident. Otherwise place the barangay near Mintal, Davao City, and say so in the README. Label every coordinate as approximate and unverified.
- Each member's `latitude` and `longitude` are their barangay's center plus a small random offset of up to about 0.01 degrees (roughly 1 km) in each direction. No two members share the exact same point.
- These are fictional positions, not real addresses. Say so in the README.
- The dashboard map will show one dot per member and group nearby dots into clusters when it gets crowded.

## Loans
Use these products. Rates are percent per month, add-on method. All values are assumptions.

| Product | Who | Principal (PHP) | Term (months) | Rate |
|---|---|---|---|---|
| Rice & Corn Crop Loan | rice or corn farmers only | 10,000 to 60,000 | 4 to 6 | 1.50 |
| Salary Loan | salaried only | 20,000 to 150,000 | 12 to 36 | 1.00 |
| Microenterprise Loan | vendors and store owners | 15,000 to 100,000 | 6 to 18 | 1.75 |
| Petty Cash Loan | anyone | 3,000 to 20,000 | 3 to 6 | 2.00 |
| Calamity Loan | anyone | 5,000 to 30,000 | 6 to 12 | 1.00 |

- Each member has 1 to 3 loans. About 55% have one, 30% have two, and 15% have three.
- Release dates run from 2025-06-01 to 2026-10-31. Loans released before the window may still be running. Show only installments due inside the window.
- Round principal to the nearest 1,000 (500 for loans under 10,000).
- Add-on interest: total interest = principal x monthly rate x term. Installment = (principal + total interest) / term, rounded to centavos.
- Installments are due on the 15th or the last day of the month, chosen once per loan. The first one is at least 25 days after release.
- Each installment is independent. `amount_due` is that installment only, with no arrears or penalties added.
- A partial payment leaves the shortfall unpaid. The shortfall is not carried into the next installment.
- Leave `date_paid` blank and `amount_paid` 0 when unpaid. An installment due in the last 30 days of the window may still be unpaid without counting as late.

## Savings
- Every member has one regular savings account.
- Each member's first row is an OPENING_BALANCE dated 2025-12-01, sized by occupation and income. Typical range: PHP 300 to 15,000.
- Balances reconcile row by row and never go below zero. A withdrawal larger than the balance is reduced to what is available.
- Typical activity by occupation:
  - Salaried: 1 to 3 deposits a month.
  - Vendors and store owners: 4 to 8 small deposits a month (PHP 50 to 300).
  - Farmworkers and farmers: a large deposit after harvest or pay, then almost nothing, with withdrawals in lean months. About 0.5 to 1.5 transactions a month.
  - Fisherfolk: small weekly or biweekly deposits and withdrawals.
- Deposits and withdrawals use round amounts (50, 100, 200, 500, 1,000, 2,000, 5,000) or a full-balance withdrawal.

## How behavior should work
1. Give each member a monthly income and monthly essential expenses that fit the occupation and household size. Salaried income is steady with a December bonus. Farm income comes at harvest. Vendor and fishing income varies month to month.
2. Some members have a bad stretch. Use event types: hospitalization, funeral, lost work, poor harvest or catch, and outside borrowing. About 25 to 35% of members have at least one, lasting 1 to 4 months.
3. Monthly cash left over = income minus essentials, minus any event cost, minus outside debt payments. Loan payments and savings must follow from the cash available. Do not assign "late" or "default" directly.
4. Members differ in discipline. A disciplined member under strain protects the loan payment by cutting savings or borrowing elsewhere. A less disciplined member pays late or partially. Discipline is a trait and does not follow from income.
5. Include members who pay on time but are struggling, and a few who are comfortable but pay late through forgetfulness (about 2% of payments, any member).
6. Payment timing follows discipline: the most disciplined pay 0 to 3 days before the due date, middle members pay 0 to 3 days after, and the weakest pay 0 to 20 days after or partially.

## Services
`services_catalog` must contain exactly these ten services. Use the ids and names as given. Add a one-line description and a typical fee in PHP (0 for free).

| service_id | service_name | category |
|---|---|---|
| SV01 | Regular Savings Deposit | SAVINGS |
| SV02 | Emergency Share Savings | SAVINGS |
| SV03 | Daily Savings | SAVINGS |
| SV04 | Debt Counselling | COUNSELLING |
| SV05 | Livelihood Loan Referral | LIVELIHOOD |
| SV06 | MBA Insurance | INSURANCE |
| SV07 | FuneCare | INSURANCE |
| SV08 | Financial Literacy Seminar | EDUCATION |
| SV09 | GAD Livelihood Training | LIVELIHOOD |
| SV10 | Ancillary Rental | OTHER |

`services_availed` rules:
- SV01 is held by everyone, so do not list it in `services_availed`.
- About 25% of members availed at least one service. Some availed before the window, but `availed_date` must not be earlier than 2024-01-01. About 20% of those have two or more.
- Choose who avails with a lean toward more stressed members (low buffer, recent event, late payments), but not strictly. About a third of services go to members for whom they have no obvious connection.
- SV09 goes to female members only. SV02 and SV03 are amounts per week or per day in `amount_per_period`. Leave it blank for the others.
- Status: STOPPED when a member drops out. Less disciplined members stop more often. COMPLETED for finished courses and expired cover. ACTIVE otherwise, with `end_date` blank.
- `remarks` is short and often blank.
- Effects (hidden, in the truth files only). A service may raise the member's true levels a little, 2 to 4 months after `availed_date`, only if the status is not STOPPED:
  - SV02, SV03: resilience.
  - SV04: day-to-day and confidence.
  - SV05, SV09: income, which feeds day-to-day.
  - SV06, SV07: halves the cost of a matching hospitalization or funeral event.
  - SV08: goals and confidence.
  - SV10: none.
- Effects must be small, noisy, and sometimes absent. Some members who avail a service do not improve.

## Demo members
Include these five as ordinary records. Set only their circumstances. Payments and savings should still follow from the rules above. Do not give them special IDs or fields.

| Name | Occupation | Barangay | Situation |
|---|---|---|---|
| Marilou Bantayan | fisherfolk | Tibungco | savings shrinking three months running, two extra loans |
| Precy Ramos | sari-sari store owner | Waan | slowly weakening cash flow |
| Danilo Ceniza | banana farmworker | Katipunan | lost work in April 2026 |
| Editha Solano | market vendor | Bangkas Heights | steady, supplier prices rising |
| Luz Amparo | fisherfolk | Salvacion | savings emptied twice, outside debt for tuition |

## Hidden truth files
Save `truth/member_truth_monthly.csv`, one row per member per month: member_id, month, level (0 to 100) for day_to_day, resilience, goals, and confidence, current_event (blank if none), outside_debt (yes or no), discipline.

How to build the levels:
- Each member has fixed traits: discipline, goal-setting, and confidence. Draw them with only a weak link to income and to each other.
- Each month has a state: cash left over, savings buffer, outside debt, events, and service effects.
- Day-to-day and resilience follow mostly from the state.
- Goals and confidence follow mostly from the traits, with some influence from the state.
- Add noise. Members with similar cash flow must still end up with different goals and confidence.
- The levels must not be a simple restatement of the payment record. Some members who pay every installment on time should have low levels.

Save `truth/service_effects.csv`: availed_id, parts affected, effect size, lag in months, applied (yes or no).

These files are used to write survey answers and to check results. They must never be an input to scoring.

## Checks to run and print
- Every member_id and loan_id in other tables exists in its parent table.
- Balances reconcile and never go below zero.
- Nothing is dated after 2026-11-30.
- Member counts by occupation and barangay match the scope, and `member_count` in `barangays` matches `members`.
- Every member's coordinates are within 0.02 degrees of their barangay's center, and no two members share a point.
- Share of members with an installment more than 30 days late or unpaid 30 days past due. Expect roughly 10 to 20%. This is a sanity check, not a tuning target. Report the actual figure, and do not adjust the data to hit it.
- Share of members with at least one bad stretch (expect 25 to 35%).
- Count of members who paid every installment on time but have low levels (average below 40 in any month).
- Services: share of members with at least one service, counts by service, share STOPPED.
- No table in `data/` holds a score, level, or label.

## Deliver
The script, the seven CSVs, the two truth files, and a short README listing the columns and every assumption. State that all data is synthetic and not calibrated to any real cooperative.
