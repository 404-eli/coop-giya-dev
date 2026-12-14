# Cooperative Services Engine & Recommendation Documentation

Comprehensive technical documentation covering the **Service Recommendation Engine**, the **Service Impact & Record Processor** (`services.py`), and the **Service Catalog Schema** (`services_catalog.csv`).

---

## 1. System Architecture & Data Flow

The cooperative services pipeline consists of two independent modules sharing the `services_catalog.csv` and `services_availed.csv` datasets:

1. **Recommendation Engine (Advisory Rules):** Evaluates a member's real-time financial health indicators and past participation to suggest up to 3 non-loan cooperative services.
2. **Impact & Record Processor (`scoring.services`):** Aggregates historical participation and measures pre/post financial changes around service start dates to populate `services.json` and `service_records.json`.

### Shared Design Constraints
* **No Score Mutation & No Model Dependency:** Neither module modifies member credit scores or relies on machine learning models.
* **Observational Boundaries (`services.py`):** Pre/post comparisons track correlation over a 3-month window rather than causal impact, due to small sample sizes and the absence of a control group. Ground-truth files (`truth/`) are never read.
* **Fairness Guardrails (Recommendation Engine):** Demographic attributes (sex, barangay, occupation) are excluded, and loan products are never recommended.

---

## 2. Data Schemas & Catalog (`services_catalog.csv`)

Both modules rely on `services_catalog.csv` and `services_availed.csv` to map internal service identifiers to display names and fee metadata.

### `services_catalog.csv`
| Column | Type | Required By | Description |
| :--- | :--- | :--- | :--- |
| `service_id` | `str` | Both | Unique identifier for the service (e.g., `SV02`, `SV03`, `SV04`, `SV06`, `SV08`). |
| `service_name` | `str` | Both | Human-readable display name of the service. |
| `typical_fee` | `int / float` | Recommendation Engine | Standard service fee (cast to `int` in recommendation payloads). |

### `services_availed.csv`
| Column | Type | Description |
| :--- | :--- | :--- |
| `availed_id` | `int / str` | Unique transaction/enrollment identifier used as a tie-breaker when sorting records. |
| `member_id` | `str` | Identifier linking the enrollment to a cooperative member. |
| `service_id` | `str` | Foreign key referencing `services_catalog.csv`. |
| `availed_date` | `date` (`YYYY-MM-DD`) | Date the member started the service. |
| `end_date` | `date` (nullable) | Date the service ended or was completed. |
| `status` | `str` | Participation state: `"ACTIVE"`, `"COMPLETED"`, or `"STOPPED"`. |
| `remarks` | `str` (nullable) | Optional staff notes regarding the enrollment. |

---

## 3. Module A: Service Recommendation Engine

A deterministic expert system that matches member financial indicators against fixed thresholds to assist staff with service offers.

### Configuration Constants

| Constant | Value | Description |
| :--- | :--- | :--- |
| `LOW` | `40` | Threshold below which `dayToDay` or `resilience` score parts are considered low. |
| `GOALS_LOW` | `60` | Threshold below which the `goals` score part is considered low. |
| `MONTHS_LOW` | `1` | Minimum acceptable months of loan/obligation installments covered by savings. |
| `QUARTERS_LOW` | `3` | Minimum number of quarters (out of the last 4) with recorded deposits. |
| `MOST` | `3` | Maximum number of service suggestions returned per member. |
| `ONCE` | `{"SV08"}` | Set of one-time course IDs that must not be re-suggested once completed. |

### Priority Decision Rules (`rules`)

Evaluated in descending order of urgency; results are filtered against active/completed services and capped at `MOST` (3).

| Priority | Service ID | Trigger Condition(s) | Generated Reason Format |
| :--- | :--- | :--- | :--- |
| **1** | `SV04` | `overdue_amount >= 0.5` | `"PHP {overdue:,.0f} is overdue."` |
| **2** | `SV02` | `months_covered < 1` **OR** `resilience < 40` | Combines applicable clauses:<br>• `"Savings cover under 1 month of installments."`<br>• `"Resilience is {resilience}."` |
| **3** | `SV08` | `dayToDay < 40` **OR** `goals < 60` | Combines applicable clauses:<br>• `"Day-to-day is {day}."`<br>• `"Goals is {goals}."` |
| **4** | `SV03` | `quarters_with_deposit < 3` | `"Deposits in {quarters} of the last 4 quarters."` |
| **5** | `SV06` | `resilience < 40` **AND** `months_covered >= 1` | `"Resilience is {resilience}, and savings cover 1 month or more."` |

### Function Reference

* **`under(value, limit)`**: Returns `True` if `value` is not `None` and strictly less than `limit`.
* **`rules(parts, figures)`**: Generator yielding `(service_id, reason)` tuples for every matching rule in priority order.
* **`has_already(availed, asof)`**: Returns `{member_id: set(service_ids)}` for records on or before `asof` where `status == "ACTIVE"`, or `status == "COMPLETED"` and `service_id in ONCE`.
* **`suggestions(record, figures, catalog, held)`**: Filters out `held` services and returns up to `MOST` items shaped as:
  ```python
  {"serviceName": str, "reason": str, "fee": int}
  ```

---

## 4. Module B: Service Impact & Record Processor (`services.py`)

Executed via `python -m scoring.services`, this script evaluates 3-month pre/post financial shifts for availed services and exports dashboard JSON files.

### Paths & Constants

| Constant | Value | Description |
| :--- | :--- | :--- |
| `ROOT` | `Path(__file__).resolve().parents[1]` | Repository root directory. |
| `DATA` | `ROOT / "data/synthetic/data"` | Input directory containing `services_availed.csv`, `services_catalog.csv`, and credit tables. |
| `OUT` | `ROOT / "data/engine/services.json"` | Output path for service-level summary statistics. |
| `RECORDS` | `ROOT / "data/engine/service_records.json"` | Output path for per-member service histories (member panel). |
| `WINDOW` | `3` | Number of months before and after the start month used for pre/post comparisons. |

### Function Reference

#### `changes(records, data)`
Computes record-level deltas across a symmetric 3-month window surrounding `availed_date` (excluding the start month itself).
* **Parameters:** `records` (`pd.DataFrame`), `data` (loaded dataset from `scoring.credit.load_data`).
* **Window Definition:**
  * `before`: `[start - 3, start - 2, start - 1]` (in monthly periods `M`).
  * `after`: `[start + 1, start + 2, start + 3]` (in monthly periods `M`).
  * Records are only evaluated if the full 7-month span (`start - 3` through `start + 3`) exists in `month_end_balances(data)`.
* **Metrics Calculated:**
  * `savings`: Difference between mean month-end balance in `after` vs. `before`.
  * `on_time`: Percentage-point change (`100 * (after_rate - before_rate)`) in counted installments paid on time (`credit >= 0.999`), provided installments exist in both periods.
* **Returns:** `pd.DataFrame` with columns `["service_id", "status", "savings", "on_time"]`.

#### `summarise(records, catalog, data)`
Aggregates record-level changes by `service_id` for all services with at least one enrollment.
* **Sorting:** Descending by total enrollments (`active + completed + stopped`), then alphabetically by `serviceName`.
* **Returns:** `list[dict]` where each entry contains:
  * `serviceName` (`str`): Display name from `catalog`.
  * `active`, `completed`, `stopped` (`int`): Counts per status.
  * `comparedSavings` (`int`): Number of records with valid pre/post savings data.
  * `savingsChange` (`int | None`): Rounded median of `savings` deltas across valid records.
  * `comparedPayments` (`int`): Number of records with valid pre/post installment data.
  * `onTimeChange` (`int | None`): Rounded median of `on_time` percentage-point deltas.

#### `on_record(records, catalog, asof=ASOF)`
Builds a member-indexed history of services started on or before `asof`.
* **Sorting:** Descending by `availed_date`, then `availed_id` (newest first).
* **Returns:** `dict[member_id, list[dict]]` where each service entry contains `serviceName`, `startDate`, `endDate`, lowercase `status`, and `remarks`.

#### `main()`
Orchestrates CSV ingestion (`services_availed.csv`, `services_catalog.csv`), runs `summarise()` and `on_record()`, and writes formatted JSON payloads wrapped with `{"synthetic": True, "asOf": ASOF, "data": ...}` to `OUT` and `RECORDS`.

---

## 5. Output Payloads (`services.py`)

### `data/engine/services.json`
```json
{
  "synthetic": true,
  "asOf": "2026-03-01",
  "data": [
    {
      "serviceName": "Auto-Save Program",
      "active": 14,
      "completed": 6,
      "stopped": 2,
      "comparedSavings": 18,
      "savingsChange": 450,
      "comparedPayments": 15,
      "onTimeChange": 8
    }
  ]
}
```

### `data/engine/service_records.json`
```json
{
  "synthetic": true,
  "asOf": "2026-03-01",
  "data": {
    "M-101": [
      {
        "serviceName": "Auto-Save Program",
        "startDate": "2026-01-15",
        "endDate": null,
        "status": "active",
        "remarks": null
      }
    ]
  }
}
```