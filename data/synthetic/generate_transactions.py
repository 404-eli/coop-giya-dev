"""Synthetic cooperative transaction and services data (proof of concept).
All data is fictional and not calibrated to any real cooperative. Uses only numpy and pandas."""
from pathlib import Path
import numpy as np
import pandas as pd

# =============================== CONFIG: every chosen number ===============================
SEED = 20261212
BRANCH, CITY, PROVINCE = "Mintal Branch 1", "Davao City", "Davao del Sur"
START, END, N_MONTHS = pd.Timestamp("2025-12-01"), pd.Timestamp("2026-11-30"), 12
LATE_DAYS = 30

# occupation: count, P(female), monthly income, income noise, December bonus (months), opening savings
OCC = {
    "market vendor":          dict(n=51, f=.70, income=15000, noise=.22, bonus=0.0, open=2500),
    "sari-sari store owner":  dict(n=28, f=.75, income=18000, noise=.18, bonus=0.0, open=4000),
    "fisherfolk":             dict(n=31, f=.20, income=12000, noise=.25, bonus=0.0, open=1200),
    "banana farmworker":      dict(n=39, f=.35, income=13000, noise=.10, bonus=0.5, open=1500),
    "rice or corn farmer":    dict(n=34, f=.30, income=14000, noise=.15, bonus=0.0, open=3000),
    "salaried employee":      dict(n=42, f=.55, income=24000, noise=.02, bonus=1.0, open=5000),
}
INCOME_SD = .20                       # between-member income spread (lognormal)
HOUSEHOLD = (1, 7)
ESSENTIAL = dict(base=.62, per_person=.035, ref_size=4, sd=.05, lo=.45, hi=.80)
HARVEST_PAIRS = [(3, 9), (4, 10), (5, 11)]
HARVEST_MULT, LEAN_MULT = 5.0, 0.2    # 2 harvest months x 5.0 + 10 x 0.2 = 12 months of income
OPEN_SD, OPEN_RANGE = .7, (300, 15000)
JOIN_RANGE = ("2012-01-01", "2023-12-31")

# barangay: member count, latitude, longitude, coordinate source
BRGY = {
    "Tibungco":        (36, 7.1913, 125.6484, "PhilAtlas"),
    "Mandug":          (36, 7.1636, 125.5761, "PhilAtlas"),
    "Bangkas Heights": (27, 7.0579, 125.4903, "PhilAtlas"),
    "Cabantian":       (30, 7.1340, 125.6107, "PhilAtlas"),
    "Waan":            (35, 7.1272, 125.5755, "PhilAtlas"),
    "Katipunan":       (37, 7.1055, 125.4900, "placed near Mintal"),
    "Salvacion":       (24, 7.0755, 125.5170, "placed near Mintal"),
}
JITTER = .01
# relative pull of each barangay for fisherfolk and farm occupations
FISH_BRGY, FISH_WEIGHT = ["Tibungco", "Salvacion"], 30
FARM_BRGY, FARM_WEIGHT = ["Katipunan", "Waan", "Mandug"], 8
FARM_OCC = ["rice or corn farmer", "banana farmworker"]

# product: (who, principal lo, hi, term lo, hi, % per month add-on)
PRODUCTS = {
    "Rice & Corn Crop Loan": (["rice or corn farmer"], 10000, 60000, 4, 6, 1.50),
    "Salary Loan":           (["salaried employee"], 20000, 150000, 12, 36, 1.00),
    "Microenterprise Loan":  (["market vendor", "sari-sari store owner"], 15000, 100000, 6, 18, 1.75),
    "Petty Cash Loan":       (list(OCC), 3000, 20000, 3, 6, 2.00),
    "Calamity Loan":         (list(OCC), 5000, 30000, 6, 12, 1.00),
}
LOAN_COUNT_SHARE = [.55, .30, .15]
MAX_INSTALLMENT_SHARE = [.20, .15, .12]   # of base income, by number of loans held
P_OCC_PRODUCT_FIRST = .85
RELEASE_RANGE = (pd.Timestamp("2025-06-01"), pd.Timestamp("2026-10-31"))
FIRST_DUE_GAP = 25

# traits (0..1): mean, sd, weak link to income
TRAIT_MEAN, TRAIT_SD, TRAIT_INCOME_LINK = .60, .20, .03
TOP_TIER, MID_TIER = .67, .42             # discipline cut-offs for payment timing
EARLY_MAX, MID_LATE_MAX, WEAK_LATE_MAX = 3, 3, 20
P_WEAK_PARTIAL, PARTIAL_FRAC = .15, (.3, .8)
P_FORGET, FORGET_DAYS = .02, (5, 25)
PROTECT_FLOOR, PROTECT_SPAN = .2, .6      # P(protect loan) = (discipline - floor) / span

# events
P_EVENT, P_SECOND_EVENT, EVENT_LEN = .29, .15, (1, 4)
EVENT_TYPES = ["hospitalization", "funeral", "lost work", "poor harvest or catch", "outside borrowing"]
HOSP_COST, FUNERAL_COST = (.4, 1.0), (.6, 1.2)  # total, in months of base income
LOST_WORK_INCOME, POOR_CATCH_INCOME = (.2, .5), (.4, .65)
OUTSIDE_LOAN = (.8, 2.0)                        # months of base income
DEBT_RATE, DEBT_AMORT, DEBT_CAP = .06, .20, 3.0

# cash held outside the savings account
WALLET0 = (.1, .6)                  # months of essentials (non crop farmers)
KEEP = (.2, .5)                     # share of leftover kept = a + b*discipline
KEEP_HARVEST = (.75, .25)
FARM_WALLET0 = (.6, .6)             # x months to harvest x essentials = a + b*discipline

# savings behavior
DENOMS = [50, 100, 200, 500, 1000, 2000, 5000]
SAVE_RATE = (.05, .25)              # a + b*discipline
SALARY_DEPOSITS, VENDOR_DEPOSITS, VENDOR_STRAINED = (1, 3), (4, 8), (0, 3)
VENDOR_AMTS, VENDOR_P, VENDOR_COMFORT = [50, 100, 200], [.3, .4, .3], 500
FISH_AMTS, FISH_P, P_FISH_WEEKLY, P_FISH_DEPOSIT, P_FISH_SKIP = [50, 100, 200, 500], [.2, .35, .3, .15], .5, .55, .1
P_HARVEST_SECOND, P_LEAN_DEPOSIT, P_LEAN_WITHDRAW = .5, .12, .55
P_WORKER_DEPOSIT, P_WORKER_WITHDRAW = .7, .35
NEED_DAYS, ROUTINE_DAYS = (1, 9), (10, 28)
FISH_SLOTS = (4, 2)                 # activity slots per month: weekly, biweekly
WORKER_WITHDRAW_FRAC, LEAN_WITHDRAW_FRAC = 1 / 2, 1 / 3
WALLET0_DISC_BASE = .5
DEBT_MIN = 100                      # smaller outside debt is cleared in full
PARTIAL_STEP = 100                  # partial payments are rounded to this
SMALL_LOAN, SMALL_STEP, LOAN_STEP = 10000, 500, 1000

# services: id, name, category, description, typical fee
SERVICES = [
    ("SV01", "Regular Savings Deposit", "SAVINGS", "Basic savings account held by every member.", 0),
    ("SV02", "Emergency Share Savings", "SAVINGS", "Weekly set-aside reserved for emergencies.", 0),
    ("SV03", "Daily Savings", "SAVINGS", "Small daily savings contribution.", 0),
    ("SV04", "Debt Counselling", "COUNSELLING", "One-on-one sessions on managing debts.", 0),
    ("SV05", "Livelihood Loan Referral", "LIVELIHOOD", "Referral to livelihood financing and support.", 0),
    ("SV06", "MBA Insurance", "INSURANCE", "Mutual benefit cover for health and life events.", 600),
    ("SV07", "FuneCare", "INSURANCE", "Funeral assistance cover.", 500),
    ("SV08", "Financial Literacy Seminar", "EDUCATION", "Short course on budgeting and goal setting.", 100),
    ("SV09", "GAD Livelihood Training", "LIVELIHOOD", "Gender and development skills training for women.", 200),
    ("SV10", "Ancillary Rental", "OTHER", "Rental of cooperative equipment and facilities.", 300),
]
P_SERVICE_MEMBER, P_MULTI, P_THIRD, P_UNCONNECTED = .25, .20, .15, 1 / 3
STRESS_WEIGHT, LOW_BUFFER, LOW_INCOME, LOW_GOAL = 2.0, .30, .90, .45
SERVICE_START, P_BEFORE_WINDOW = pd.Timestamp("2024-01-01"), .30
STOP_BASE, STOP_SLOPE, STOP_PIVOT = .05, .60, .75
DURATION_DAYS = {"SV04": 90, "SV05": 30, "SV06": 365, "SV07": 365, "SV08": 30, "SV09": 45}
PER_PERIOD = {"SV02": [50, 100, 200], "SV03": [10, 20, 50]}
REMARKS = {"ACTIVE": ["", "", "", "Referred by branch staff"], "COMPLETED": ["", "", "Finished"],
           "STOPPED": ["", "Stopped attending", "Missed contributions"]}
P_EFFECT, LAG, LEVEL_EFFECT, INCOME_EFFECT, COVER_FACTOR = .65, (2, 4), (2, 7), (.02, .06), .5
EFFECT_PARTS = {"SV02": "resilience", "SV03": "resilience", "SV04": "day_to_day;confidence",
                "SV05": "income;day_to_day", "SV09": "income;day_to_day",
                "SV06": "hospitalization cost", "SV07": "funeral cost",
                "SV08": "goals;confidence", "SV10": "none"}

# hidden level formulas
DTD = dict(base=50, margin=55, margin_mid=.30, liquid=14, liquid_mid=.6, debt=22, event=10, person=6, noise=6)
RES = dict(base=20, buffer=42, buffer_scale=.6, liquid=18, margin=20, debt=22, event=10, person=6, noise=6)
TRAIT_LEVEL = dict(base=5, trait=75, state=.20, noise=6)
DEBT_RATIO_CAP, LOW_LEVEL = 1.5, 40

# demo members: circumstances only; payments and savings follow the normal rules
DEMOS = [
    dict(name="Marilou Bantayan", sex="F", occ="fisherfolk", brgy="Tibungco", loans=3, opening=12000,
         events=[("poor harvest or catch", 9, 3, .60)]),                  # Sep-Nov 2026
    dict(name="Precy Ramos", sex="F", occ="sari-sari store owner", brgy="Waan", income_drift=(1.05, .70)),
    dict(name="Danilo Ceniza", sex="M", occ="banana farmworker", brgy="Katipunan",
         events=[("lost work", 4, 2, .30)]),                              # Apr-May 2026
    dict(name="Editha Solano", sex="F", occ="market vendor", brgy="Bangkas Heights", noise=.05,
         cost_drift=(0, .12)),                                            # supplier prices rising
    dict(name="Luz Amparo", sex="F", occ="fisherfolk", brgy="Salvacion", opening=2500,
         tuition={1: 11000, 8: 10000}),                                   # Jan and Aug 2026
]

FEMALE = ("Maria Ana Rosa Lorna Jocelyn Marites Cristina Rowena Gemma Liza Nenita Josefina Analyn Maricel "
          "Cherry Divina Aileen Grace Merlyn Teresita Vilma Susan Glenda Rhea Shiela Juvy Arlene Lilibeth "
          "Evelyn Norma Charito Daisy Imelda Jenny Mylene Perla").split()
MALE = ("Jose Juan Rodel Rolando Arnel Ronnie Jomar Reynaldo Dindo Edwin Nestor Ramil Joel Allan Boyet Ernesto "
        "Romeo Alberto Joey Rommel Dennis Mario Efren Wilson Noel Ariel Jerry Renato Virgilio Melvin").split()
SURNAMES = ("Abellana Alcantara Bacalso Bendijo Cabahug Cagas Dela Cruz Dumalagan Echavez Espinosa Flores "
            "Gabutan Garcia Ibarra Jumawan Lapinig Lumapas Macaraeg Mendoza Monteza Nacua Ocampo Pacquiao "
            "Panganiban Quijano Rebollos Relampagos Sabanal Salazar Santos Tabada Tumulak Uy Villanueva "
            "Yap Zamora Orbeta Pelayo Sumalinog Canillo Dalogdog Enriquez Magbanua Sarmiento Toledo").split()
# ===========================================================================================

OUT = Path(__file__).resolve().parent
MONTHS = pd.date_range(START, periods=N_MONTHS, freq="MS")
rng = np.random.default_rng(SEED)


def uni(r, pair):
    return r.uniform(*pair)


def randint(r, pair):
    return int(r.integers(pair[0], pair[1] + 1))


def denom_below(x):
    fits = [d for d in DENOMS if d <= x]
    return fits[-1] if fits else 0


# ---------------------------------------------------------------- members
def build_members():
    slots = [b for b, v in BRGY.items() for _ in range(v[0])]
    for d in DEMOS:
        slots.remove(d["brgy"])
    people = [dict(d) for d in DEMOS]
    left = {o: v["n"] - sum(d["occ"] == o for d in DEMOS) for o, v in OCC.items()}
    order = ["fisherfolk"] + FARM_OCC + [o for o in OCC if o != "fisherfolk" and o not in FARM_OCC]
    for occ in order:
        w = np.ones(len(slots))
        for i, b in enumerate(slots):
            if occ == "fisherfolk" and b in FISH_BRGY:
                w[i] = FISH_WEIGHT
            if occ in FARM_OCC and b in FARM_BRGY:
                w[i] = FARM_WEIGHT
        pick = rng.choice(len(slots), left[occ], replace=False, p=w / w.sum())
        people += [dict(occ=occ, brgy=slots[i]) for i in pick]
        slots = [b for i, b in enumerate(slots) if i not in set(pick)]
    people = [people[i] for i in rng.permutation(len(people))]   # demo members get ordinary ids

    used, points = {d["name"] for d in DEMOS}, set()
    join_lo, join_hi = map(pd.Timestamp, JOIN_RANGE)
    for i, p in enumerate(people):
        p["id"] = f"M{i + 1:03d}"
        p.setdefault("sex", "F" if rng.random() < OCC[p["occ"]]["f"] else "M")
        while "name" not in p:
            name = f"{rng.choice(FEMALE if p['sex'] == 'F' else MALE)} {rng.choice(SURNAMES)}".replace(" ", " ")
            if name not in used:
                p["name"] = name
                used.add(name)
        p["join"] = join_lo + pd.Timedelta(days=int(rng.integers((join_hi - join_lo).days + 1)))
        while True:
            _, lat, lon, _ = BRGY[p["brgy"]]
            pt = (round(lat + rng.uniform(-JITTER, JITTER), 6), round(lon + rng.uniform(-JITTER, JITTER), 6))
            if pt not in points:
                break
        points.add(pt)
        p["lat"], p["lon"] = pt
    return people


# ---------------------------------------------------------------- traits, income, events
def build_circumstances(p, forced_event):
    o = OCC[p["occ"]]
    z = rng.normal()
    base = o["income"] * np.exp(INCOME_SD * z)
    p["base"] = base
    p["d"], p["goal_trait"], p["conf_trait"] = np.clip(
        rng.normal(TRAIT_MEAN, TRAIT_SD, 3) + TRAIT_INCOME_LINK * z, 0, 1)
    size = randint(rng, HOUSEHOLD)
    share = ESSENTIAL["base"] + ESSENTIAL["per_person"] * (size - ESSENTIAL["ref_size"]) + rng.normal(0, ESSENTIAL["sd"])
    p["ess"] = base * np.clip(share, ESSENTIAL["lo"], ESSENTIAL["hi"])
    p["harvest"] = HARVEST_PAIRS[rng.integers(len(HARVEST_PAIRS))] if p["occ"] == "rice or corn farmer" else ()
    noise = p.get("noise", o["noise"])
    income = base * np.exp(rng.normal(0, noise, N_MONTHS))
    if p["harvest"]:
        income *= [HARVEST_MULT if m.month in p["harvest"] else LEAN_MULT for m in MONTHS]
    income *= [1 + o["bonus"] if m.month == 12 else 1 for m in MONTHS]
    income *= np.linspace(*p.get("income_drift", (1, 1)), N_MONTHS)
    p["income"] = income
    p["cost"] = base * np.linspace(*p.get("cost_drift", (0, 0)), N_MONTHS)
    p["event"], p["inc_factor"] = [""] * N_MONTHS, np.ones(N_MONTHS)
    p["event_cost"], p["new_debt"] = np.zeros(N_MONTHS), np.zeros(N_MONTHS)

    for kind, month, length, factor in p.get("events", []):      # demo circumstances
        for m in range(month, month + length):
            p["event"][m], p["inc_factor"][m] = kind, factor
    for m, amount in p.get("tuition", {}).items():
        p["event"][m], p["event_cost"][m] = "outside borrowing", amount
    if "name" in p and p["name"] in {d["name"] for d in DEMOS}:
        n_events = 0
    else:
        n_events = (1 + (rng.random() < P_SECOND_EVENT)) if forced_event else 0
    for _ in range(n_events):
        kinds = [k for k in EVENT_TYPES if k != "poor harvest or catch" or p["occ"] in FARM_OCC + ["fisherfolk"]]
        kind, length = str(rng.choice(kinds)), randint(rng, EVENT_LEN)
        start = int(rng.integers(N_MONTHS - length + 1))
        if kind == "poor harvest or catch" and p["harvest"]:      # must cover a harvest month
            hm = [i for i, m in enumerate(MONTHS) if m.month in p["harvest"]]
            start = min(int(rng.choice(hm)), N_MONTHS - length)
        span = range(start, start + length)
        if any(p["event"][m] for m in span):
            continue
        for m in span:
            p["event"][m] = kind
        if kind == "hospitalization":
            p["event_cost"][list(span)] = base * uni(rng, HOSP_COST) / length
        elif kind == "funeral":
            p["event_cost"][list(span)] = base * uni(rng, FUNERAL_COST) / length
        elif kind == "lost work":
            p["inc_factor"][list(span)] = uni(rng, LOST_WORK_INCOME)
        elif kind == "poor harvest or catch":
            p["inc_factor"][list(span)] = uni(rng, POOR_CATCH_INCOME)
        else:
            p["new_debt"][start] = base * uni(rng, OUTSIDE_LOAN)
    opening = p.get("opening", o["open"] * (base / o["income"]) * np.exp(rng.normal(0, OPEN_SD)))
    p["opening"] = int(round(np.clip(opening, *OPEN_RANGE) / 50) * 50)


# ---------------------------------------------------------------- loans
def due_dates(release, term, day_type):
    dates, month = [], release.to_period("M")
    while len(dates) < term:
        d = month.to_timestamp() + pd.Timedelta(days=14) if day_type == "15" else month.end_time.normalize()
        if d >= release + pd.Timedelta(days=FIRST_DUE_GAP):
            dates.append(d)
        month += 1
    return dates


def build_loans(people):
    n = len(people)
    counts = [round(s * n) for s in LOAN_COUNT_SHARE[:2]]
    counts.append(n - sum(counts))
    for p in people:
        if "loans" in p:
            counts[p["loans"] - 1] -= 1
    pool = list(rng.permutation(np.repeat([1, 2, 3], counts)))
    loans = []
    for p in people:
        k = p.get("loans") or int(pool.pop())
        eligible = [name for name, v in PRODUCTS.items() if p["occ"] in v[0]]
        own = [name for name in eligible if len(PRODUCTS[name][0]) < len(OCC)]
        chosen = []
        for j in range(k):
            if j == 0 and own and rng.random() < P_OCC_PRODUCT_FIRST:
                chosen.append(own[0])
            else:
                chosen.append(str(rng.choice([e for e in eligible if e not in chosen] or eligible)))
        for product in chosen:
            _, lo, hi, t_lo, t_hi, rate = PRODUCTS[product]
            term = randint(rng, (t_lo, t_hi))
            cap = MAX_INSTALLMENT_SHARE[k - 1] * p["base"] / (1 / term + rate / 100)
            principal = rng.uniform(lo, max(lo, min(hi, cap)))
            step = SMALL_STEP if principal < SMALL_LOAN else LOAN_STEP
            principal = int(np.clip(round(principal / step) * step, lo, hi))
            day_type = str(rng.choice(["15", "last"]))
            while True:     # every loan must have at least one installment due inside the window
                release = RELEASE_RANGE[0] + pd.Timedelta(days=int(rng.integers((RELEASE_RANGE[1] - RELEASE_RANGE[0]).days + 1)))
                dues = due_dates(release, term, day_type)
                if any(START <= d <= END for d in dues):
                    break
            inst = round((principal + principal * rate / 100 * term) / term, 2)
            loans.append(dict(member_id=p["id"], product=product, principal=principal, release_date=release,
                              term_months=term, monthly_installment=inst, dues=dues))
    loans.sort(key=lambda x: (x["release_date"], x["member_id"]))
    for i, loan in enumerate(loans):
        loan["loan_id"] = f"L{i + 1:04d}"
    return loans


# ---------------------------------------------------------------- monthly simulation
def simulate(p, idx, loans, income_boost, cover):
    """income_boost: {month: fraction}. cover: {event kind: set of covered months}."""
    r = np.random.default_rng([SEED, idx, 1])   # same stream with and without services
    d, ess, occ = p["d"], p["ess"], p["occ"]
    if p["harvest"]:
        to_harvest = next(i for i, m in enumerate(MONTHS) if m.month in p["harvest"])
        wallet = ess * to_harvest * (FARM_WALLET0[0] + FARM_WALLET0[1] * d)
    else:
        wallet = ess * uni(r, WALLET0) * (WALLET0_DISC_BASE + d)
    balance, debt = p["opening"], 0.0
    weekly = r.random() < P_FISH_WEEKLY
    schedule = [(due, loan) for loan in loans for no, due in enumerate(loan["dues"], 1)]
    numbers = {(loan["loan_id"], due): no for loan in loans for no, due in enumerate(loan["dues"], 1)}
    txns = [(START, "OPENING_BALANCE", balance, balance)]
    repay, state = [], []

    def post(date, kind, amount):
        nonlocal balance
        if kind == "WITHDRAWAL":
            amount = min(amount, balance)
        if amount <= 0:
            return 0
        balance += amount if kind == "DEPOSIT" else -amount
        txns.append((date, kind, amount, balance))
        return amount

    for m, month in enumerate(MONTHS):
        day = lambda days: month + pd.Timedelta(days=randint(r, days) - 1 + (1 if m == 0 and days[0] == 1 else 0))
        income = p["income"][m] * p["inc_factor"][m] * (1 + income_boost.get(m, 0))
        event_cost = p["event_cost"][m]
        if m in cover.get(p["event"][m], ()):
            event_cost *= COVER_FACTOR
        debt += p["new_debt"][m]
        debt_pay = debt * (DEBT_RATE + DEBT_AMORT) if debt > DEBT_MIN else debt
        debt = max(debt * (1 + DEBT_RATE) - debt_pay, 0) if debt > DEBT_MIN else 0.0
        cash_left = income - ess - p["cost"][m] - event_cost - debt_pay
        cash = wallet + cash_left

        dues = sorted([(due, loan) for due, loan in schedule if due.year == month.year and due.month == month.month],
                      key=lambda x: (x[0], x[1]["loan_id"]))
        total_due = sum(loan["monthly_installment"] for _, loan in dues)
        protect = r.random() < (d - PROTECT_FLOOR) / PROTECT_SPAN
        need = max(total_due - cash, 0) if protect else max(-cash, 0)
        need_day = day(NEED_DAYS)
        while need > 0 and balance > 0:              # use savings first
            amt = next((x for x in DENOMS if x >= need), DENOMS[-1])
            got = post(need_day, "WITHDRAWAL", amt)
            cash, need = cash + got, need - got
        borrow = max(total_due - cash, 0) if protect else max(-cash, 0)
        borrow = min(borrow, max(DEBT_CAP * p["base"] - debt, 0))   # then borrow outside
        debt, cash = debt + borrow, max(cash + borrow, 0)

        for due, loan in dues:
            amount = loan["monthly_installment"]
            tier_draw, part_draw, frac = r.random(), r.random(), uni(r, PARTIAL_FRAC)
            early, mid, weak = randint(r, (0, EARLY_MAX)), randint(r, (0, MID_LATE_MAX)), randint(r, (0, WEAK_LATE_MAX))
            offset = -early if d >= TOP_TIER else mid if d >= MID_TIER else weak
            if tier_draw < P_FORGET:
                offset = randint(r, FORGET_DAYS)
            want = amount
            if d < MID_TIER and part_draw < P_WEAK_PARTIAL:
                want = round(amount * frac / PARTIAL_STEP) * PARTIAL_STEP
            paid = want if cash >= want else float(np.floor(cash / PARTIAL_STEP) * PARTIAL_STEP)
            date = due + pd.Timedelta(days=offset)
            if paid <= 0 or date > END:
                paid, date = 0, pd.NaT
            cash -= paid
            repay.append(dict(loan_id=loan["loan_id"], installment_no=numbers[(loan["loan_id"], due)],
                              due_date=due, amount_due=amount, date_paid=date, amount_paid=round(paid, 2)))

        # routine savings activity, in date order
        save = max(cash, 0) * (SAVE_RATE[0] + SAVE_RATE[1] * d)
        strained = cash <= 0
        plan = []
        if occ == "salaried employee":
            k = randint(r, SALARY_DEPOSITS)
            plan = [("DEPOSIT", denom_below(save / k))] * k
        elif occ in ("market vendor", "sari-sari store owner"):
            k = randint(r, VENDOR_DEPOSITS if cash > VENDOR_COMFORT else VENDOR_STRAINED)
            plan = [("DEPOSIT", int(r.choice(VENDOR_AMTS, p=VENDOR_P))) for _ in range(k)]
        elif occ == "fisherfolk":
            for _ in range(FISH_SLOTS[0] if weekly else FISH_SLOTS[1]):
                skip, dep, amt = r.random() < P_FISH_SKIP, r.random() < P_FISH_DEPOSIT, int(r.choice(FISH_AMTS, p=FISH_P))
                if not skip:
                    plan.append(("DEPOSIT" if dep and not strained else "WITHDRAWAL", amt))
        elif occ == "banana farmworker":
            if r.random() < P_WORKER_DEPOSIT:
                plan.append(("DEPOSIT", denom_below(save)))
            if r.random() < P_WORKER_WITHDRAW:
                plan.append(("WITHDRAWAL", denom_below(max(balance * WORKER_WITHDRAW_FRAC, DENOMS[0]))))
        elif month.month in p["harvest"] and not strained:
            k = 1 + (r.random() < P_HARVEST_SECOND)
            plan = [("DEPOSIT", denom_below(save / k))] * k
        else:
            if r.random() < P_LEAN_DEPOSIT:
                plan.append(("DEPOSIT", denom_below(save)))
            if r.random() < P_LEAN_WITHDRAW:
                plan.append(("WITHDRAWAL", denom_below(max(balance * LEAN_WITHDRAW_FRAC, DENOMS[0]))))
        for date, (kind, amt) in sorted(((day(ROUTINE_DAYS), x) for x in plan), key=lambda t: t[0]):
            if kind == "DEPOSIT" and amt > cash:
                amt = denom_below(cash)
            got = post(date, kind, amt)
            cash += -got if kind == "DEPOSIT" else got

        if p["harvest"]:
            wallet = max(cash, 0) * (KEEP_HARVEST[0] + KEEP_HARVEST[1] * d if month.month in p["harvest"] else 1)
        else:
            wallet = max(cash, 0) * (KEEP[0] + KEEP[1] * d)
        typical = p["base"] * p["inc_factor"][m] * (1 + income_boost.get(m, 0))
        flow = typical - ess - p["cost"][m] - event_cost - debt_pay if p["harvest"] else cash_left
        state.append(dict(margin=flow / p["base"], liquid=(wallet + balance) / ess, buffer=balance / ess,
                          debt=debt, event=p["event"][m]))
    return repay, txns, state


# ---------------------------------------------------------------- services
def pick_services(people, base_runs):
    stats = []
    for p, (repay, _, state) in zip(people, base_runs):
        events = {s["event"] for s in state if s["event"]}
        s = dict(low_buffer=np.mean([x["buffer"] for x in state]) < LOW_BUFFER,
                 event=bool(events), late=any(is_late(x) or short(x) for x in repay),
                 debt=any(x["debt"] > 0 for x in state), events=events,
                 low_income=p["base"] < LOW_INCOME * OCC[p["occ"]]["income"])
        s["stress"] = s["low_buffer"] + s["event"] + s["late"]
        stats.append(s)
    w = np.array([1 + STRESS_WEIGHT * s["stress"] for s in stats], float)
    chosen = rng.choice(len(people), round(P_SERVICE_MEMBER * len(people)), replace=False, p=w / w.sum())
    multi = set(rng.choice(chosen, round(P_MULTI * len(chosen)), replace=False))
    rows = []
    for i in sorted(chosen):
        p, s = people[i], stats[i]
        allowed = [x[0] for x in SERVICES[1:] if x[0] != "SV09" or p["sex"] == "F"]
        connected = {
            "SV02": s["low_buffer"], "SV03": s["low_buffer"], "SV04": s["debt"] or s["late"],
            "SV05": s["low_income"] or bool(s["events"] & {"lost work", "poor harvest or catch"}),
            "SV06": "hospitalization" in s["events"], "SV07": "funeral" in s["events"],
            "SV08": s["late"] or p["goal_trait"] < LOW_GOAL, "SV09": s["low_income"] or s["event"],
            "SV10": p["occ"] in ("market vendor", "sari-sari store owner")}
        n = 1 if i not in multi else 2 + (rng.random() < P_THIRD)
        taken = []
        for _ in range(n):
            free = [x for x in allowed if x not in taken]
            linked = [x for x in free if connected[x]]
            unlinked = [x for x in free if not connected[x]]
            quota_open = sum(not x["connected"] for x in rows) < P_UNCONNECTED * (len(rows) + 1)
            pool = unlinked if unlinked and (quota_open or not linked) else linked
            sv = str(rng.choice(pool))
            taken.append(sv)
            before = rng.random() < P_BEFORE_WINDOW
            lo, hi = (SERVICE_START, START - pd.Timedelta(days=1)) if before else (START, END)
            date = lo + pd.Timedelta(days=int(rng.integers((hi - lo).days + 1)))
            end, status = pd.NaT, "ACTIVE"
            if rng.random() < STOP_BASE + STOP_SLOPE * max(STOP_PIVOT - p["d"], 0):
                status, span = "STOPPED", min((END - date).days, DURATION_DAYS.get(sv, 365))
                end = date + pd.Timedelta(days=int(rng.integers(span + 1)))
            elif sv in DURATION_DAYS and date + pd.Timedelta(days=DURATION_DAYS[sv]) <= END:
                status, end = "COMPLETED", date + pd.Timedelta(days=DURATION_DAYS[sv])
            per = int(rng.choice(PER_PERIOD[sv])) if sv in PER_PERIOD else None
            rows.append(dict(idx=i, member_id=p["id"], service_id=sv, availed_date=date, end_date=end, status=status,
                             fee_paid=SERVICES[int(sv[2:]) - 1][4], amount_per_period=per,
                             remarks=str(rng.choice(REMARKS[status])), connected=bool(connected[sv])))
    rows.sort(key=lambda x: (x["availed_date"], x["member_id"]))
    for k, row in enumerate(rows):
        row["availed_id"] = f"A{k + 1:03d}"
    return rows


def month_index(date):
    return (date.year - START.year) * 12 + date.month - START.month


def build_effects(people, rows):
    """Returns per-member income boosts, insurance cover, level boosts, and the truth table."""
    boost = [dict() for _ in people]
    cover = [dict() for _ in people]
    level = [{k: np.zeros(N_MONTHS) for k in ("day_to_day", "resilience", "goals", "confidence")} for _ in people]
    truth = []
    for row in rows:
        sv, i = row["service_id"], row["idx"]
        lag, works = randint(rng, LAG), rng.random() < P_EFFECT
        first = month_index(row["availed_date"]) + lag
        span = range(max(first, 0), N_MONTHS)
        applied = works and row["status"] != "STOPPED" and sv != "SV10" and len(span) > 0
        size = 0.0
        if sv in ("SV06", "SV07"):      # cover needs no luck, only a matching event while in force
            kind = "hospitalization" if sv == "SV06" else "funeral"
            last = month_index(row["availed_date"] + pd.Timedelta(days=DURATION_DAYS[sv]))
            months = {m for m in span if m <= last}
            applied = row["status"] != "STOPPED" and any(people[i]["event"][m] == kind for m in months)
            if row["status"] != "STOPPED":
                cover[i].setdefault(kind, set()).update(months)
            size = COVER_FACTOR
        elif sv in ("SV05", "SV09"):
            size = round(uni(rng, INCOME_EFFECT), 3)
            if applied:
                for m in span:
                    boost[i][m] = boost[i].get(m, 0) + size
        elif sv != "SV10":
            size = round(uni(rng, LEVEL_EFFECT), 1)
            if applied:
                for part in EFFECT_PARTS[sv].split(";"):
                    level[i][part][list(span)] += size
        truth.append(dict(availed_id=row["availed_id"], parts_affected=EFFECT_PARTS[sv], effect_size=size,
                          lag_months=lag, applied="yes" if applied else "no"))
    return boost, cover, level, truth


# ---------------------------------------------------------------- hidden levels
def build_levels(p, idx, state, extra):
    r = np.random.default_rng([SEED, idx, 2])
    fixed_dtd, fixed_res = r.normal(0, DTD["person"]), r.normal(0, RES["person"])
    rows = []
    for m, s in enumerate(state):
        debt = min(s["debt"] / p["base"], DEBT_RATIO_CAP)
        event = 1 if s["event"] else 0
        dtd = (DTD["base"] + DTD["margin"] * (s["margin"] - DTD["margin_mid"])
               + DTD["liquid"] * np.tanh(s["liquid"] - DTD["liquid_mid"])
               - DTD["debt"] * debt - DTD["event"] * event + fixed_dtd + r.normal(0, DTD["noise"]))
        res = (RES["base"] + RES["buffer"] * np.tanh(s["buffer"] / RES["buffer_scale"])
               + RES["liquid"] * np.tanh(s["liquid"]) + RES["margin"] * s["margin"]
               - RES["debt"] * debt - RES["event"] * event + fixed_res + r.normal(0, RES["noise"]))
        dtd, res = dtd + extra["day_to_day"][m], res + extra["resilience"][m]
        lv = dict(day_to_day=dtd, resilience=res)
        mood = np.clip((dtd + res) / 2, 0, 100)
        for part, trait in (("goals", p["goal_trait"]), ("confidence", p["conf_trait"])):
            lv[part] = (TRAIT_LEVEL["base"] + TRAIT_LEVEL["trait"] * trait + TRAIT_LEVEL["state"] * mood
                        + r.normal(0, TRAIT_LEVEL["noise"]) + extra[part][m])
        rows.append(dict(member_id=p["id"], month=MONTHS[m].strftime("%Y-%m"),
                         **{k: int(round(float(np.clip(v, 0, 100)))) for k, v in lv.items()},
                         current_event=s["event"], outside_debt="yes" if s["debt"] > DEBT_MIN else "no",
                         discipline=round(float(p["d"]), 3)))
    return rows


# ---------------------------------------------------------------- payment helpers
def is_late(x):
    return pd.notna(x["date_paid"]) and x["date_paid"] > x["due_date"]


def short(x):
    """Unpaid or partly paid, excluding the last 30 days of the window."""
    return x["amount_paid"] < x["amount_due"] - 0.01 and x["due_date"] <= END - pd.Timedelta(days=LATE_DAYS)


# ---------------------------------------------------------------- main
def main():
    people = build_members()
    others = [i for i, p in enumerate(people) if p["name"] not in {d["name"] for d in DEMOS}]
    hit = set(rng.choice(others, round(P_EVENT * len(others)), replace=False))
    for i, p in enumerate(people):
        build_circumstances(p, i in hit)
    loans = build_loans(people)
    by_member = {p["id"]: [x for x in loans if x["member_id"] == p["id"]] for p in people}

    base_runs = [simulate(p, i, by_member[p["id"]], {}, {}) for i, p in enumerate(people)]
    availed = pick_services(people, base_runs)
    boost, cover, level_extra, effects = build_effects(people, availed)
    runs = [simulate(p, i, by_member[p["id"]], boost[i], cover[i]) for i, p in enumerate(people)]

    members = pd.DataFrame([dict(member_id=p["id"], full_name=p["name"], sex=p["sex"], occupation=p["occ"],
                                 barangay=p["brgy"], branch=BRANCH, join_date=p["join"],
                                 latitude=p["lat"], longitude=p["lon"]) for p in people])
    barangays = pd.DataFrame([dict(barangay=b, city=CITY, province=PROVINCE, latitude=v[1], longitude=v[2],
                                   member_count=int((members.barangay == b).sum())) for b, v in BRGY.items()])
    loan_df = pd.DataFrame(loans).drop(columns="dues")[
        ["loan_id", "member_id", "product", "principal", "release_date", "term_months", "monthly_installment"]]
    repayments = pd.DataFrame([x for run in runs for x in run[0] if START <= x["due_date"] <= END])
    repayments = repayments.sort_values(["loan_id", "installment_no"])
    txns = pd.DataFrame([dict(member_id=p["id"], date=t[0], type=t[1], amount=t[2], balance_after=t[3], seq=k)
                         for p, run in zip(people, runs) for k, t in enumerate(run[1])])
    txns = txns.sort_values(["member_id", "seq"]).drop(columns="seq").reset_index(drop=True)
    txns.insert(0, "txn_id", [f"T{i + 1:06d}" for i in range(len(txns))])
    catalog = pd.DataFrame(SERVICES, columns=["service_id", "service_name", "category", "description", "typical_fee"])
    availed_df = pd.DataFrame(availed)[["availed_id", "member_id", "service_id", "availed_date", "end_date",
                                        "status", "fee_paid", "amount_per_period", "remarks"]]
    availed_df["amount_per_period"] = availed_df["amount_per_period"].astype("Int64")
    truth = pd.DataFrame([row for i, (p, run) in enumerate(zip(people, runs))
                          for row in build_levels(p, i, run[2], level_extra[i])])

    for folder, tables in (("data", dict(members=members, barangays=barangays, loans=loan_df, repayments=repayments,
                                          savings_transactions=txns, services_catalog=catalog,
                                          services_availed=availed_df)),
                           ("truth", dict(member_truth_monthly=truth, service_effects=pd.DataFrame(effects)))):
        (OUT / folder).mkdir(exist_ok=True)
        for name, table in tables.items():
            table.to_csv(OUT / folder / f"{name}.csv", index=False, date_format="%Y-%m-%d")
    run_checks(availed)


# ---------------------------------------------------------------- checks (read back the files)
def run_checks(availed):
    read = lambda n, **kw: pd.read_csv(OUT / "data" / f"{n}.csv", **kw)
    mem, brg = read("members"), read("barangays")
    loans, rep = read("loans", parse_dates=["release_date"]), read("repayments", parse_dates=["due_date", "date_paid"])
    sav, av = read("savings_transactions", parse_dates=["date"]), read("services_availed", parse_dates=["availed_date", "end_date"])
    cat = read("services_catalog")
    truth = pd.read_csv(OUT / "truth" / "member_truth_monthly.csv")
    n, failed = len(mem), []

    def check(label, ok):
        print(f"[{'PASS' if ok else 'FAIL'}] {label}")
        if not ok:
            failed.append(label)

    check("member_id / loan_id / service_id exist in parent tables",
          all(t.member_id.isin(mem.member_id).all() for t in (loans, sav, av))
          and rep.loan_id.isin(loans.loan_id).all() and av.service_id.isin(cat.service_id).all()
          and set(truth.member_id) == set(mem.member_id))
    signed = sav.amount.where(sav.type != "WITHDRAWAL", -sav.amount)
    check("balances reconcile row by row", (signed.groupby(sav.member_id).cumsum() == sav.balance_after).all())
    check("balances never below zero", (sav.balance_after >= 0).all())
    check("savings rows in date order per member", sav.groupby("member_id").date.apply(lambda s: s.is_monotonic_increasing).all())
    dates = [mem.join_date.pipe(pd.to_datetime), loans.release_date, rep.due_date, rep.date_paid, sav.date,
             av.availed_date, av.end_date]
    check("nothing dated after 2026-11-30", all(not (s > END).any() for s in dates))
    check("occupation counts match scope", mem.occupation.value_counts().to_dict() == {k: v["n"] for k, v in OCC.items()})
    bc = mem.barangay.value_counts()
    check("barangay counts match config and are 22 to 42",
          bc.to_dict() == {k: v[0] for k, v in BRGY.items()} and bc.between(22, 42).all())
    check("barangays.member_count matches members", (brg.set_index("barangay").member_count == bc.reindex(brg.barangay)).all())
    j = mem.merge(brg[["barangay", "latitude", "longitude"]], on="barangay", suffixes=("", "_c"))
    check("coordinates within 0.02 degrees of barangay center",
          ((j.latitude - j.latitude_c).abs().max() <= .02) and ((j.longitude - j.longitude_c).abs().max() <= .02))
    check("no two members share a point", not mem.duplicated(["latitude", "longitude"]).any())
    check("every member has 1 to 3 loans", loans.member_id.value_counts().reindex(mem.member_id).between(1, 3).all())
    check("availed_date not before 2024-01-01", (av.availed_date >= SERVICE_START).all())
    check("SV01 absent, SV09 female only",
          "SV01" not in set(av.service_id) and (mem.set_index("member_id").loc[av[av.service_id == "SV09"].member_id].sex == "F").all())
    check("end_date blank exactly when ACTIVE", (av.end_date.isna() == (av.status == "ACTIVE")).all())
    banned = ("score", "level", "label", "discipline", "resilience", "confidence")
    cols = [c for f in (OUT / "data").glob("*.csv") for c in pd.read_csv(f, nrows=0).columns]
    check("no score, level or label column in data/", not any(b in c.lower() for c in cols for b in banned))

    print("\n--- Sanity figures ---")
    r = rep.merge(loans[["loan_id", "member_id"]], on="loan_id")
    cutoff = END - pd.Timedelta(days=LATE_DAYS)
    unpaid = (r.amount_paid < r.amount_due - .01) & (r.due_date <= cutoff)
    over30 = (r.date_paid - r.due_date).dt.days > LATE_DAYS
    bad = r[unpaid | over30].member_id.nunique()
    none_paid = r[((r.amount_paid == 0) & (r.due_date <= cutoff)) | over30].member_id.nunique()
    print(f"Members with an installment >30 days late, or short 30 days past due (partials count): {bad}/{n} = {bad / n:.1%} (expected ~10-20%)" + ("" if .10 <= bad / n <= .20 else "  <-- OUTSIDE EXPECTED RANGE (not tuned)"))
    print(f"  Same, counting only installments with nothing paid: {none_paid}/{n} = {none_paid / n:.1%}")
    ev = truth[truth.current_event.fillna("") != ""].member_id.nunique()
    check(f"members with a bad stretch {ev}/{n} = {ev / n:.1%} within 25-35%", .25 <= ev / n <= .35)
    truth["avg"] = truth[["day_to_day", "resilience", "goals", "confidence"]].mean(axis=1)
    low = set(truth[truth["avg"] < LOW_LEVEL].member_id)
    settled = r[~((r.amount_paid == 0) & (r.due_date > cutoff))]
    for grace in (0, MID_LATE_MAX):
        bad_ids = set(settled[(settled.amount_paid < settled.amount_due - .01)
                              | ((settled.date_paid - settled.due_date).dt.days > grace)].member_id)
        ok_ids = set(settled.member_id) - bad_ids
        print(f"On time (grace {grace} days) for every installment: {len(ok_ids)}; of these with a month averaging < {LOW_LEVEL}: {len(ok_ids & low)}")
    sm = av.member_id.nunique()
    multi = (av.member_id.value_counts() > 1).sum()
    print(f"Members with a service: {sm}/{n} = {sm / n:.1%}; with 2+: {multi}/{sm} = {multi / sm:.1%}")
    print("Availments by service:", av.service_id.value_counts().sort_index().to_dict())
    print(f"Share STOPPED: {(av.status == 'STOPPED').mean():.1%}; status: {av.status.value_counts().to_dict()}")
    print(f"Availments with no obvious connection: {np.mean([not x['connected'] for x in availed]):.1%}")
    eff = pd.read_csv(OUT / "truth" / "service_effects.csv")
    print(f"Service effects applied: {(eff.applied == 'yes').sum()}/{len(eff)}")
    print("Loans per member:", loans.member_id.value_counts().value_counts().sort_index().to_dict())
    print("Payments: rows", len(rep), "| partial", int(((rep.amount_paid > 0) & (rep.amount_paid < rep.amount_due - .01)).sum()),
          "| unpaid", int((rep.amount_paid == 0).sum()), "| of which due in last 30 days", int(((rep.amount_paid == 0) & (rep.due_date > cutoff)).sum()))
    op = sav[sav.type == "OPENING_BALANCE"].amount
    print(f"Opening balances: min {op.min()}, median {op.median():.0f}, max {op.max()}")
    act = sav[sav.type != "OPENING_BALANCE"].merge(mem[["member_id", "occupation"]], on="member_id")
    for occ, v in OCC.items():
        a = act[act.occupation == occ]
        print(f"  {occ}: {len(a) / v['n'] / N_MONTHS:.2f} txns/member/month, {(a.type == 'DEPOSIT').sum() / v['n'] / N_MONTHS:.2f} deposits")
    print("Low-level traits spread: corr(goals, confidence) =", round(truth.groupby('member_id')[['goals', 'confidence']].mean().corr().iloc[0, 1], 2))

    print("\n--- Demo members (do records show the stated situation?) ---")
    for d in DEMOS:
        mid = mem[mem.full_name == d["name"]].member_id.iloc[0]
        s = sav[sav.member_id == mid]
        ends = s.groupby(s.date.dt.to_period("M")).balance_after.last().reindex(MONTHS.to_period("M")).ffill().astype(int).tolist()
        x = r[r.member_id == mid]
        print(f"{d['name']} ({mid}): loans {int((loans.member_id == mid).sum())}, month-end savings {ends}")
        print(f"    zero-balance withdrawals {int(((s.type == 'WITHDRAWAL') & (s.balance_after == 0)).sum())}, "
              f"late {int(((x.date_paid - x.due_date).dt.days > 0).sum())}, short/unpaid {int((x.amount_paid < x.amount_due - .01).sum())} of {len(x)}, "
              f"outside-debt months {int((truth[truth.member_id == mid].outside_debt == 'yes').sum())}")
    by_name = mem.set_index("full_name").member_id
    month_end = lambda m: sav[sav.member_id == m].groupby(sav.date.dt.to_period("M")).balance_after.last().reindex(MONTHS.to_period("M")).ffill()
    tm = lambda m: truth[truth.member_id == m]
    m, p_, dn, ed, lz = (by_name[d["name"]] for d in DEMOS)
    check("Marilou: 3 loans and month-end savings fall in Sep, Oct and Nov",
          (loans.member_id == m).sum() == 3 and (month_end(m).diff().iloc[-3:] < 0).all())
    check("Precy: average month-end savings lower in the last 3 months than the first 3",
          month_end(p_).iloc[-3:].mean() < month_end(p_).iloc[:3].mean())
    check("Danilo: lost-work event in April 2026",
          (tm(dn).set_index("month").current_event.fillna("")["2026-04"]) == "lost work")
    check("Editha: no bad-stretch event and no late payment",
          tm(ed).current_event.isna().all() and not ((r[r.member_id == ed].date_paid > r[r.member_id == ed].due_date).any()))
    emptied = ((sav.member_id == lz) & (sav.type == "WITHDRAWAL") & (sav.balance_after == 0)).sum()
    check(f"Luz: savings emptied twice (found {emptied}) and has outside debt",
          emptied >= 2 and (tm(lz).outside_debt == "yes").any())
    print(f"\n{len(failed)} check(s) failed: {failed}" if failed else "\nAll pass/fail checks passed.")


if __name__ == "__main__":
    main()
