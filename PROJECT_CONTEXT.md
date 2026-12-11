# PricePrism — Complete Project Context, Architecture & AI Handoff Bible

> **Purpose of this document:** Self-contained engineering, economic, statistical, governance, and operational context for **PricePrism** (`v3.0.0`, Vintage `2026-12-10`, Commit baseline `542472d`). Any Gen AI assistant or engineer reading this single file plus `AGENTS.md` inherits 100% of the design decisions, exact formulas, 66-city dataset architecture, audit invariants, historical forensic bug fixes, and repeatable playbooks required to maintain, refresh, or extend PricePrism seamlessly.

---

## 1. Executive Identity, Thesis & Live Deployment

- **Project Name:** **PricePrism** — *Multi-Regime Global Urban Price Level Atlas*
- **Live Production URL:** https://priceprism.vercel.app (auto-deployed from `main` via Vercel with `buildCommand: "npm run check"`)
- **GitHub Repository:** https://github.com/MelvinLecoy/PricePrism
- **Local Workspace Path:** `/Users/dz/.gemini/antigravity/scratch/priceprism`
- **Current Scale (as of Dec 10, 2026 / Wave 8 + Ann Arbor):**
  - **73 Audited Global Cities** across **39 Currencies** and **7 Regional Filter Buckets**
  - **44 Standardized Product Descriptions (SPDs)** = **3,212 verified anchor cells**
  - **18 Economically Homogeneous Price Categories** across **5 Domains**
  - **10 FX-Invariant / Work-Time Structural Ratios** + **4 Built-In Lifestyle Personas** (live interactive 18-slider weighting)
  - **0 Audit Errors · 0 Audit Warnings · 804/804 Same-Person Checks Passed · 201/201 Freshness SLA Buckets Fresh**

### Core Economic Thesis
Single-number cost-of-living indices (Numbeo, Expatistan, EIU) systematically distort urban price comparisons because cities operate under **orthogonal price regimes** driven by five distinct economic forces:
1. **Urban Land & Zoning** (shelter, hotels)
2. **Local Non-Tradable Labor / Balassa-Samuelson Effect** (dining, haircuts, domestic cleaning, skilled trades, clinical healthcare)
3. **Agricultural Protectionism & Import Walls** (staples vs. Western dairy)
4. **State Subsidies, Utility Regulation & Excise/Quota Taxes** (public transit, electricity, petrol, Singapore COE / Shanghai Hu-pai / Danish `registreringsafgift` / Turkish ÖTV, alcohol duties)
5. **Global Flat-USD Tradable Pricing** (iPhone, Nike, IKEA, Netflix, Spotify)

**PricePrism's Solution:** Never collapse orthogonal regimes into one arbitrary number. Instead, measure **18 statistically homogeneous categories** via a **Hybrid Cash-Weighted Basket + Missing-Safe Multilateral Country-Product-Dummy (CPD) Engine**, enforce **All-In Out-of-Door** checkout normalization, guarantee **Horizontal (cross-city)** and **Vertical ("Same-Person" intra-city)** consistency, and allow instant 60fps client-side rebasing across **Market FX (35 currencies)**, **Local Work-Time (hours of net median pay)**, and **Local Currency**.

### Complete Repository Evolution (Git History)
| Commit | Milestone | Scope Added | Total Cities / Currencies |
|---|---|---|---:|
| `ac19c92` | Initial App + Wave 1 | Full React/TS/Vite app, hybrid CPD engine, 7 baseline cities (`NYC`, `London`, `Tokyo`, `Rio`, `Dubai`, `Shanghai`, `Singapore`), CI + Vercel config | 7 / 7 |
| `67f6e74` | Governance v3.0 | `AGENTS.md`, `priceprism-data-pull` skill, `spd-catalog.v3.json`, `ledger.json`, `audit-data.mjs`, `record-run.mjs`, monthly freshness CI monitor | 7 / 7 |
| `4821c0e` | Wave 2 | +6 (`Zurich`, `Paris`, `Seoul`, `Sydney`, `Bangkok`, `CDMX`) | 13 / 13 |
| `790de12` | Wave 3 | +12 (`Moscow`, `StPetersburg`, `Kyiv`, `Rome`, `SanFrancisco`, `Vancouver`, `Toronto`, `Melbourne`, `Budapest`, `Bucharest`, `Madrid`, `Lisbon`) + Region Filters | 25 / 18 |
| `7bdf49a` | Wave 4 | +6 APAC (`Beijing`, `Chongqing`, `HongKong`, `Taipei`, `KualaLumpur`, `Jakarta`) + `M`/`B` compact currency formatter | 31 / 22 |
| `93b9766` | Wave 5 | +8 Eurasia/Asia (`Shenzhen`, `Tashkent`, `Astana`, `Almaty`, `Mumbai`, `NewDelhi`, `HoChiMinhCity`, `Hanoi`) + Shenzhen Yue-B plate toggle | 39 / 26 |
| `acb8d41` | Wave 6 | +4 Southern Hemisphere (`CapeTown`, `Johannesburg`, `BuenosAires`, `Santiago`) | 43 / 29 |
| `2a9b943` | Wave 7 | +13 Americas (`PanamaCity`, `Bogota`, `Medellin`, `SaoPaulo`, `Montevideo`, `Chicago`, `Boston`, `Denver`, `Miami`, `Phoenix`, `Dallas`, `Houston`, `LosAngeles`) | 56 / 31 |
| `542472d` | Wave 8 | +10 Europe/Nordics/Canada (`Athens`, `Istanbul`, `Vienna`, `Berlin`, `Munich`, `Amsterdam`, `Oslo`, `Copenhagen`, `Reykjavik`, `Montreal`) | **66 / 35** |

---

## 2. Foundational Methodology & Statistical Breakthroughs

### Four Non-Negotiable Data Validity Laws (Enforced in `AGENTS.md` & `scripts/audit-data.mjs`)
1. **Primary & Dated Sources Only:** Zero crowd-sourced aggregators (Numbeo, Expatistan, LivingCost) and zero guessed numbers. Every cell traces to official transit/utility/tax schedules (Tier A), live grocery/retail webstores, Google Maps menus/photos, property portals (Tier B), or official national/metro labor statistics (BLS, ONS, StatCan, Eurostat/BA/Statistik Austria/CBS/SSB/DST/Statistics Iceland, MHLW, MOM, IBGE, INEC, DANE, etc.).
2. **All-In Out-of-Door Local Currency Normalization:** Every price in `ANCHORS[...].pricesLocal[cityId]` MUST be the exact local-currency checkout cash paid:
   `base + VAT/GST/sales tax + mandatory housing/utility/booking fees (UK Council Tax, Brazil condomínio+IPTU, Dubai 5% DEWA housing fee, Singapore ++ ×1.199, Canadian GST+PST/QST, US state+city sales tax) + customary tips (+20% US sit-down/barber/bars, +15% US rideshare/taxi & QC Bill 72 pre-tax tip, +12.5% London service charge, +10% Brazil/LATAM/Istanbul, +8% DACH, +5% NL, 0% Nordics/East Asia/Oceania)`.
   - Refundable container deposits (`Pfand` in DE/AT, `statiegeld` in NL, `pant` in NO/DK, `skilagjald` in IS) are **excluded** per `spd-protocol.md` (`bottle deposit where non-refundable`); non-refundable sugar/beverage levies (UAE volumetric sugar tax, UK SDIL) are **included**.
   - Prices are ALWAYS stored in raw **local currency**; FX conversion is strictly dynamic in `priceEngine.ts` using a single frozen snapshot date (`2026-12-10`).
3. **Dual Consistency Mandate (Horizontal + Vertical):**
   - **Horizontal (Cross-City):** Exact physical specification match across all 66 cities (e.g., fresh boneless skinless chicken breast 1 kg—never frozen bulk or bone-in; natural hard yellow/cheddar cheese block normalized to 500 g—never processed Kraft slices; 24-hr weights/cardio gym—never luxury spa clubs; no-contract ≥20 GB digital SIM—never legacy telco postpaid; `3A` strictly **per 1 kWh** at 250 kWh/mo tier).
   - **Vertical ("Same-Person" Intra-City):** Every anchor inside a city represents the **same median local urban professional**. Never mix street-stall lunches with luxury shopping-mall salons (`9A`), English-only international expat hospitals (`10A`), or 5-star hotel cocktail lounges (`11B_local`).
4. **Explicit Missingness (`null`) Over Forced Substitution:** When a global anchor genuinely does not operate in a city (e.g., Netflix/Spotify in Mainland China & Russia; IKEA in Brazil, Russia, Ukraine, Vietnam, South Africa, Argentina, Uruguay, Panama; airport rail where no rail exists), store `null` and register an explicit `APPROVED_NULL` in `data/provenance/ledger.json`. Missing-safe CPD estimates unbiased parities without dropping the city.

### Four Empirical Statistical Improvements That Shaped v3.0
1. **Western Dairy Split (Removed Coca-Cola `5C` from `C06`):** Mixing locally bottled Coca-Cola (\$0.87 in Shanghai) with fresh milk + natural cheddar caused `C06` dispersion `σ = 0.45, ρ = +0.02`. Moving `5C` to `C05` as a supermarket control anchor tightened `C06` to `σ = 0.202, ρ = +0.651` across 66 cities and exposed Shanghai as #1 globally in Western Dairy.
2. **Dining Meals (`C07`) vs. Café Lattes (`C08`) Split:** Status-priced third-wave/Starbucks lattes compress globally (`4.4×` Hi/Lo), masking the `8.6×` divergence in local meal tiers. Splitting them achieved `C07: σ = 0.188, ρ = +0.909` and `C08: σ = 0.138, ρ = +0.786`.
3. **Same-Person Barber (`9A`) & Local-vs-Pub Alcohol Split (`11B_local` / `11B_pub`):** Correcting early Wave 1 luxury mall haircuts (`¥88` Shanghai / `S$45` Singapore) to community neighborhood barbers (`¥45` / `S$20`) and splitting local-venue beer (izakaya, kopitiam, boteco, Eckkneipe, birahane) from Western pub pints lifted `C12` Mass Services to `σ = 0.202, ρ = +0.942` and enabled the global `Alcohol Tier` UI toggle.
4. **Hybrid Cash-Weighted Basket + Multilateral CPD Aggregation:** Pure unweighted CPD gives 1 kg of bananas the same mathematical weight as 1 kg of chicken breast, distorting real grocery cash budgets. PricePrism uses **Expenditure-Weighted Physical Cash Baskets** for 14 complete-data household categories and **Missing-Safe Multilateral CPD** for 4 categories with heterogeneous units or real structural missingness (`C08`, `C09`, `C12`, `C18`).

---

## 3. Repository File Map & Architecture

```text
priceprism/
├── AGENTS.md                                 # Always-on governance constitution (4 laws, 5 gates, SLAs)
├── PROJECT_CONTEXT.md                        # THIS FILE — complete AI handoff & architecture bible
├── README.md                                 # User-facing overview, 66-city wave index, npm commands
├── index.html                                # Loads Instrument Serif, Inter, JetBrains Mono (Google Fonts)
├── package.json                              # React 19.1, TS 5.8, Vite 6.3, Tailwind 4.1, lucide-react
├── vite.config.ts                            # Vite + @tailwindcss/vite + @vitejs/plugin-react
├── vercel.json                               # buildCommand: "npm run check", SPA rewrites, immutable asset cache, sec headers
├── .github/workflows/
│   ├── ci.yml                                # Push/PR to main: npm ci -> npm test -> audit:data --verbose -> build
│   └── data-freshness-monitor.yml            # Monthly cron (1st 08:00 UTC): SLA freshness check + Step Summary
├── .agents/skills/priceprism-data-pull/
│   ├── SKILL.md                              # 7-stage operational SOP for city onboarding & periodic refreshes
│   └── references/spd-protocol.md            # Canonical 44-SPD field specs, mandatory inclusions & trap guide
├── data/
│   ├── protocol/spd-catalog.v3.json          # Machine-readable protocol: 44 SPDs, 12 Same-Person bands, σ/ρ gates, SLAs
│   ├── provenance/ledger.json                # All 66 cities: onboardedDate, tier refresh dates, wageAgency, primarySources, documentedExceptions
│   ├── audit/latest-audit-report.json        # Latest automated audit output (summary, categoryStats, samePersonMatrix, freshness)
│   └── runs/                                 # IMMUTABLE append-only timestamped run snapshots (NEVER overwrite/delete)
│       ├── _TEMPLATE.run.json
│       ├── 2026-12-10_v3-seven-city-baseline.json
│       ├── 2026-12-10_wave2-six-cities-13-total.json
│       ├── 2026-12-10_wave3-twelve-cities-25-total.json
│       ├── 2026-12-10_wave4-six-asian-cities-31-total.json
│       ├── 2026-12-10_wave5-eight-eurasian-asian-cities-39-total.json
│       ├── 2026-12-10_wave6-southern-hemisphere-43-total.json
│       ├── 2026-12-10_wave7-thirteen-americas-cities-56-total.json
│       └── 2026-12-10_wave8-ten-europe-nordics-montreal-66-total.json
├── scripts/
│   ├── audit-data.mjs                        # 5-gate consistency, provenance, Same-Person, σ/ρ, drift & freshness auditor
│   ├── record-run.mjs                        # Runs audit -> writes immutable data/runs/YYYY-MM-DD_<slug>.json + updates latest-audit-report.json
│   └── verify-engine.mjs                     # esbuild-bundled unit & regression test suite across all 66 cities, 3 modes, CSV export
└── src/
    ├── main.tsx & index.css                  # App entry & Tailwind v4 editorial styling (#FAF9F6 warm paper, custom slider)
    ├── App.tsx                               # Global state shell, sticky header, 5 tabs, live 60fps rebasing & policy toggles
    ├── data/benchmarkData.ts                 # Single source of truth: CityId, CurrencyCode, CITIES (66), ANCHORS (44), CATEGORIES (18), PERSONAS (4), SCATTER_PRESETS, REGION_FILTERS
    ├── lib/priceEngine.ts                    # CURRENCY_META (35), CPD solver, computeAllCategories, computeStructuralRatios, computeMonthlyBudgets, computePersonaComposites, buildCsvExport
    └── components/
        ├── QuadrantExplorer.tsx              # Tab 1: Interactive 2D SVG scatter plot, 6 paradox presets, region filter, hover tooltips, click-to-drill
        ├── CityFingerprintView.tsx           # Tab 2: 18-category diverging bar profile, expandable SPD audit drawers, 10 structural ratios, city policy card
        ├── CityComparatorView.tsx            # Tab 3: Head-to-head city A vs B comparator, 8 quick-compare pairs, persona-weighted relocation salary calculator
        ├── BudgetPersonaView.tsx             # Tab 4: Stacked physical monthly budget chart (Transit vs Car, Rent vs Ex-Rent, % Pay) + interactive 18-slider Persona Studio
        └── RawDataAuditView.tsx              # Tab 5: Searchable/filterable 44×66 raw ledger table, methodology audit highlights, 1-click CSV & JSON download
```

---

## 4. Complete Canonical 44-SPD Protocol Reference

Every anchor code below is registered identically in `data/protocol/spd-catalog.v3.json` and `src/data/benchmarkData.ts`. Volatility tiers control monthly CI freshness SLAs: `T1_HIGH` (90d max / 75d warn), `T2_MEDIUM` (180d max / 150d warn), `T3_STRUCTURAL` (270d max / 210d warn).

| Code | Cat | Tier | Nullable | Physical Specification & All-In Rules |
|---|---|---|---|---|
| `1A_unit` | C01 | T3 | No | Unfurnished standard 1BR (~45–60 m²) in Zone A (≤20 min CBD), incl. mandatory tenant fees (Council Tax, condomínio+IPTU, aidat, koinoxrista, 5% DEWA, Nebenkosten, expensas) |
| `1A_sqm` | C01 | T3 | No | Zone A 1BR all-in rent ÷ median floor area (per m²/mo) |
| `1B_unit` | C01 | T3 | No | Unfurnished standard **2BR** (~75–90 m²) in Zone B (35–45 min CBD), incl. mandatory tenant fees (**Watch out:** Nordic `3-roms`/`3-værelses` = 2BR, NOT `2-roms`!) |
| `1B_sqm` | C01 | T3 | No | Zone B 2BR all-in rent ÷ median floor area (per m²/mo) |
| `2A` | C02 | T1 | No | 1 night midweek standard double at 3–4★ chain hotel (Holiday Inn Express, Courtyard, Novotel, Scandic, Atour) incl. VAT + city/climate/occupancy tax |
| `2B_rail` | C09 | T2 | **Yes** | Primary international airport → CBD public rail/metro single adult fare (`null` if no rail link; must register `APPROVED_NULL`) |
| `2B_taxi` | C10 | T2 | **Yes** | Official licensed taxi airport → CBD daytime incl. tolls, airport fees & customary tip (`null` only in Kyiv martial-law airspace closure) |
| `3A` | C03 | T2 | No | **Strictly per 1 kWh** all-in residential electricity at 250 kWh/mo tier: `(energy + grid/delivery + standing charge ÷ 250 + levies/VAT − statutory credits)` |
| `3B` | C04 | T2 | No | Monthly no-contract digital/MVNO/carrier SIM with **≥20 GB 5G** + domestic calls, incl. telecom tax/VAT/911 fees |
| `3C` | C04 | T2 | No | Residential fixed fiber broadband **≥100 Mbps** regular non-promo monthly rate, incl. VAT & mandatory router/line fees |
| `4A` | C05 | T1 | No | **12** standard medium/large chicken eggs (mid-tier supermarket own-brand; normalize 10- or 15-packs strictly to 12) |
| `4B` | C05 | T1 | No | **1 kg fresh** boneless skinless chicken breast fillets (chilled; NEVER frozen bulk or bone-in) |
| `4C` | C05 | T1 | No | **1 kg** standard everyday white rice (normalized from 1/2/5 kg retail bag) |
| `4D` | C05 | T1 | No | **1 kg** standard yellow Cavendish bananas (conventional supermarket) |
| `5A` | C06 | T1 | No | **1 L fresh pasteurized** whole cow's milk (chilled; NEVER UHT where fresh exists) |
| `5B` | C06 | T1 | No | **500 g natural** hard yellow/cheddar/gouda/Norvegia/kaşar cheese block (NEVER processed slices) |
| `5C` | C05 | T1 | No | **1.5 L** Coca-Cola Original supermarket bottle (control anchor in C05; incl. sugar tax & VAT; excl. 100% refundable Pfand/pant) |
| `6A` | C07 | T2 | No | Everyday local quick worker lunch (**single main/set, NO drink**): hawker, teishoku, corrientazo, PF, döner, souvlaki, esnaf lokantası, pho |
| `6B` | C07 | T2 | No | McDonald's Big Mac Medium Combo (in-store counter; `PEER_EQUIVALENT` documented where absent: Russia Vkusno i Tochka, Kazakhstan I'm, Uzbekistan Wendy's/KFC, India Maharaja Mac, Iceland KFC) |
| `6C` | C07 | T2 | No | Local mid-range casual sit-down dinner per person (**1 main + 1 non-alcoholic drink**), incl. tax + service charge + customary tip |
| `6D_sbux` | C08 | T2 | **Yes** | Starbucks Tall (~12 oz / 355 mL) Caffè Latte in-store (`null` in Kyiv, Tashkent; `PEER_EQUIVALENT` Stars Coffee in Russia; ACTIVE in Reykjavik since Jul 2025!) |
| `6D_indie` | C08 | T2 | No | Neighborhood independent specialty café regular latte / flat white (~12 oz), incl. tax |
| `7A` | C09 | T2 | No | Single adult contactless/IC card metro/core transit ride (~5 km Zone A) |
| `7B` | C09 | T2 | No | Standard 30-day/monthly unlimited core commuter pass (or 4.33× weekly cap where monthly retired, e.g. NYC OMNY / LA TAP; or 44-ride capped cost where no pass exists) |
| `8A` | C10 | T1 | No | Economy rideshare (UberX / Grab / DiDi / Careem / Yandex Go / Bolt / Hopp) 10 km / 20 min non-surge daytime trip, incl. fees/tax/tip |
| `8B` | C10 | T2 | No | Official licensed metered city taxi 10 km / 20 min daytime trip, incl. flag-fall, wait, surcharges & tip |
| `8C` | C11 | T1 | No | **1 L** standard unleaded petrol (**95 RON** outside North America; **87 AKI Regular** in US/CA/MX) incl. excise/carbon levies & VAT |
| `8D` | C11 | T3 | No | New base-trim Toyota Corolla Sedan/Hybrid (or local 1.6L–2.0L Corolla-class peer) urban On-The-Road cash price incl. VAT, registration, COE/plate auctions (`altPricesLocal` stores ex-plate price for `Shanghai: 95295` and `Shenzhen: 94768`) |
| `9A` | C12 | T2 | No | Men's basic haircut at established walk-in neighborhood barber (Same-Person tier), incl. tax + customary tip |
| `9B` | C12 | T2 | No | **1 hour** standard domestic apartment cleaning via mainstream legal platform/app (amortized from 2–4 hr min), incl. fees & VAT |
| `9C` | C13 | T2 | No | **1 hour** licensed plumber/electrician weekday daytime call-out + 1st hour labor, incl. VAT |
| `10A` | C14 | T2 | No | Uninsured self-pay walk-in GP consultation at **local urban clinic** (NEVER expat hospitals; document public copay separately in `healthcarePublicNote`) |
| `10B` | C14 | T2 | No | Private self-pay routine dental checkup + scale & polish cleaning (1 adult, uninsured) |
| `10C` | C14 | T2 | No | Generic OTC Ibuprofen normalized strictly to **20 × 200 mg tablets** (community pharmacy) |
| `11A` | C15 | T2 | No | **500 mL** mainstream retail domestic lager can/bottle (supermarket/state store; incl. excise & VAT; excl. refundable Pfand/pant) |
| `11B_local` | C15 | T2 | No | **~500 mL** everyday on-trade local-resident venue beer (izakaya, kopitiam, boteco, Eckkneipe, birahane, brun pub, værtshus), incl. tax + tip |
| `11B_pub` | C15 | T2 | No | **~500 mL** draft pint at neighborhood Western/Irish/craft pub, incl. tax + tip |
| `12A` | C16 | T2 | No | Monthly membership at standard 24-hr / mainstream commercial weights & cardio gym (amortized signup + VAT) |
| `12B` | C16 | T2 | No | 1 adult standard 2D evening cinema ticket at mainstream multiplex (incl. standard online fee + tax) |
| `12C_nflx` | C17 | T2 | **Yes** | Netflix Standard (Ad-Free 1080p HD) monthly incl. digital tax (`null` in China & Russia) |
| `12C_spot` | C17 | T2 | **Yes** | Spotify Premium Individual monthly incl. digital tax (`null` in China & Russia) |
| `13A` | C18 | T2 | No | Apple **iPhone 18 Pro (256 GB, unlocked)** official local retail incl. full checkout VAT/sales tax/ÖTV |
| `13B` | C18 | T2 | No | Nike **Air Force 1 '07** Men's Triple White official local retail incl. full checkout tax |
| `13C` | C18 | T2 | **Yes** | IKEA **BILLY Bookcase** White 80×28×202 cm official local store (`null` where IKEA does not operate) |

---

## 5. The 18 Perfected Categories & Mathematical Engine (`src/lib/priceEngine.ts`)

### All 18 Categories — Live 66-City Diagnostics (Dec 10, 2026)

| Cat | Short Name | Domain | Method | Cash Basket Recipe | CPD Codes | Live `σ` | Live `ρ` | Policy Exempt? | Global Hi | Global Lo | Hi/Lo |
|---|---|---|---|---|---|---:|---:|:---:|---|---|---:|
| `C01` | Shelter (Space) | Shelter & Utilities | `BASKET` | `25×1A_sqm + 37.5×1B_sqm` | `1A_sqm, 1B_sqm` | `0.102` | `+0.976` | No | NYC | Chongqing | 13.2× |
| `C02` | Midscale Hotels | Shelter & Utilities | `BASKET` | `1×2A` | `2A` | n/a | n/a | No | NYC | Jakarta | 5.6× |
| `C03` | Electricity | Shelter & Utilities | `BASKET` | `250×3A` | `3A` | n/a | n/a | No | Rome | NewDelhi | 12.1× |
| `C04` | Telecom Bundle | Shelter & Utilities | `BASKET` | `1×3B + 1×3C` | `3B, 3C` | `0.319` | `+0.787` | Yes | Dubai | Bucharest | 13.6× |
| `C05` | Local Groceries | Food & Dining | `BASKET` | `1×4A + 1×4B + 1×4C + 1×4D` | `4A, 4B, 4C, 4D` | `0.293` | `+0.475` | Yes (`≤0.48`) | Zurich | NewDelhi | 8.0× |
| `C06` | Western Dairy | Food & Dining | `BASKET` | `1×5A + 1×5B` | `5A, 5B` | `0.202` | `+0.651` | No | Shanghai | Rio | 3.4× |
| `C07` | Eating Out (Meals) | Food & Dining | `BASKET` | `0.625×6A + 0.125×6B + 0.25×6C` | `6A, 6B, 6C` | `0.188` | `+0.909` | No | SanFrancisco | Jakarta | 8.6× |
| `C08` | Café Lattes | Food & Dining | `CPD` | `0.5×6D_sbux + 0.5×6D_indie` | `6D_sbux, 6D_indie` | `0.138` | `+0.786` | No | Zurich | Kyiv | 4.4× |
| `C09` | Public Transit | Urban Mobility | `CPD` | `1×7B` | `7A, 7B` | `0.302` | `+0.863` | Yes | London | Tashkent | 23.0× |
| `C10` | Rideshare & Taxi | Urban Mobility | `BASKET` | `0.5×8A + 0.5×8B` | `8A, 8B` | `0.192` | `+0.946` | No | Zurich | Tashkent | 19.3× |
| `C11` | Car & Fuel | Urban Mobility | `BASKET` | `(1/120)×8D + 80×8C` | `8C, 8D` | `0.288` | `+0.447` | Yes | Singapore | Tokyo | 7.0× |
| `C12` | Mass Services (2A) | Services & Health | `CPD` | `1×9A + 2×9B` | `9A, 9B` | `0.202` | `+0.942` | No | Boston | NewDelhi | 27.1× |
| `C13` | Skilled Trades (2B) | Services & Health | `BASKET` | `1×9C` | `9C` | n/a | n/a | No | SanFrancisco | NewDelhi | 66.4× |
| `C14` | Private Clinical | Services & Health | `BASKET` | `1×10A + 1×10B` | `10A, 10B` | `0.297` | `+0.872` | Yes (pair `≤0.42`) | NYC | Hanoi | 27.2× |
| `C15` | Alcohol & Bars | Lifestyle & Goods | `BASKET` | `4×11A + 4×11B_local` *(or `11B_pub`)* | `11A, 11B_local` | `0.271` | `+0.746` | No | **Reykjavik** | Hanoi | 9.9× |
| `C16` | Gym & Cinema | Lifestyle & Goods | `BASKET` | `1×12A + 2×12B` | `12A, 12B` | `0.351` | `+0.324` | Yes | **Reykjavik** | Hanoi | 5.3× |
| `C17` | Streaming Media | Lifestyle & Goods | `BASKET` | `1×12C_nflx + 1×12C_spot` | `12C_nflx, 12C_spot` | `0.239` | `+0.887` | No | Zurich | Mumbai | 6.6× |
| `C18` | Global Tradables | Lifestyle & Goods | `CPD` | `1×13A + 1×13B` | `13A, 13B, 13C` | `0.141` | `+0.245` | Yes | StPetersburg | Tokyo | 1.8× |

*(Note: `C14_CLINICAL_PAIR (10A+10B)` is audited independently at `σ = 0.297 ≤ 0.42`, `ρ = +0.872`. In `C08`, when `6D_sbux === null`, the display basket smoothly falls back to `1×6D_indie` while the CPD index uses available observations.)*

### Exact Core Engine Equations (`src/lib/priceEngine.ts`)

1. **Multilateral Country-Product-Dummy (CPD) Regression (`computeCpdParities`):**
   - For category items `j ∈ {1..nI}` and cities `c ∈ {1..nC}` with at least one non-null item:
     $$\ln(v_{c,j}) = \gamma_c + \delta_j + \varepsilon_{c,j}, \quad \gamma_0 \equiv 0$$
     where $v_{c,j} = p_{c,j} / \text{fx}_c$ in `fx`/`local` modes, or $v_{c,j} = p_{c,j} / w^{\text{hr}}_c$ in `work_hours` mode.
   - Normal equations $(X^\top X)\beta = X^\top y$ of dimension $p = (n_C - 1) + n_I$ are built directly from non-null observations and solved via Gaussian elimination with partial pivoting (`solveLinearSystem`). Raw base-invariant parity is $\exp(\gamma_c)$, then rebased to `baseline = 100` (`MEDIAN` of all valid cities or any chosen `CityId`).
2. **Standardized Physical Monthly Living Budget (`computeMonthlyBudgets`):**
   Every city is priced on the **exact same physical monthly consumption basket** (converted to USD via `fxPerUsd`):
   - `shelterUsd` = `50 × u('1A_sqm')` *(space-normalized 50 m² Zone A apartment)*
   - `utilitiesTelecomUsd` = `250 × u('3A') + u('3B') + u('3C')`
   - `foodDiningUsd` = `4.33 × (u('4A') + u('4B') + u('4C') + u('4D')) + 1.5 × (u('5A') + u('5B')) + 10 × u('6A') + 2 × u('6B') + 4 × u('6C') + 8 × latteUsd` *(where `latteUsd = 0.5×(6D_sbux + 6D_indie)` or `6D_indie` if Starbucks absent)*
   - `mobilityTransitUsd` = `u('7B') + 2 × 0.5 × (u('8A') + u('8B'))` *(1 monthly pass + 2 × 10 km rideshare/taxi blends)*
   - `mobilityCarUsd` = `u('8D') / 120 + 80 × u('8C')` *(10-year straight-line vehicle amortization + 80 L petrol/mo)*
   - `servicesHealthUsd` = `u('9A') + 2 × u('9B') + (u('10A') + u('10B')) / 12` *(1 haircut + 2 hrs cleaning + 1 GP & 1 dental visit/yr amortized)*
   - `lifestyleTradablesUsd` = `4 × u('11A') + 4 × u(alcCode) + u('12A') + 2 × u('12B') + streamUsd + u('13A') / 36 + u('13B') / 12` *(where `streamUsd = u('12C_nflx') + u('12C_spot')` or `$6.00/mo` domestic streaming equivalent when global streaming is `null`)*
   - `totalTransitUsd = shelterUsd + exRentTransitUsd` · `totalCarUsd = shelterUsd + exRentCarUsd` · `transitPctOfPay = (totalTransitUsd / netMonthlyPayUsd) × 100`
3. **10 Structural Ratios (`computeStructuralRatios`, FX-invariant or wage-normalized):**
   - `rideshareToTransit = 8A / 7A`
   - `passBreakeven = 7B / 7A`
   - `eatOutPremium = 6C / (0.25×4B + 0.15×4C + (2/12)×4A + 0.25×4D)`
   - `balassaSamuelsonPct = ((9A + 9B) / 13A) × 100`
   - `serviceInequalityDentalCut = 10B / 9A`
   - `centralityGradient = 1A_sqm / 1B_sqm`
   - `hrsCore1BR = 1A_unit / netHourlyWageLocal`
   - `hrsIphone = 13A / netHourlyWageLocal`
   - `hrsCorolla = 8D / netHourlyWageLocal`
   - `minsQuickLunch = (6A / netHourlyWageLocal) × 60`
4. **4 Built-In Personas (`PERSONAS` + `computePersonaComposites`):**
   - Uses weighted geometric mean over non-null categories: $\exp\left(\frac{\sum w_k \ln I_{c,k}}{\sum w_k}\right)$, rebased to `baseline = 100`.
   - `transit_single` (Local Single Transit, `pubAlc: false`): `C01:34, C02:1, C03:3, C04:3, C05:10, C06:3, C07:10, C08:2, C09:5, C10:3, C12:4, C14:4, C15:3, C16:6, C17:2, C18:7`
   - `car_single` (Local Single Car, `pubAlc: false`): `C01:28, C02:1, C03:3, C04:3, C05:10, C06:3, C07:9, C08:2, C09:1, C10:1, C11:11, C12:4, C14:4, C15:3, C16:6, C17:2, C18:9`
   - `nomad` (Remote Worker / Nomad, `pubAlc: true`): `C01:30, C02:5, C03:3, C04:4, C05:7, C06:5, C07:12, C08:4, C09:3, C10:5, C12:4, C14:5, C15:3, C16:4, C17:2, C18:4`
   - `visitor` (1-Week Visitor, `pubAlc: true`): `C02:44, C04:1, C05:2, C07:22, C08:6, C09:5, C10:8, C12:1, C15:3, C16:5, C18:3`
5. **Global Engine Toggles (`EngineSettings` in `App.tsx`):**
   - `baseline`: `'MEDIAN'` or any of the 66 `CityId`s
   - `displayMode`: `'fx'` | `'work_hours'` | `'local'`
   - `displayCurrency`: any of the 35 `CurrencyCode`s
   - `alcoholMode`: `'local'` (`11B_local`) | `'pub'` (`11B_pub`)
   - `carMode`: `'urban_otr'` (incl. Shanghai Hu-pai / Shenzhen Yue-B auction) | `'ex_plate'` (uses `ANCHOR_MAP['8D'].altPricesLocal`: `Shanghai: 95295`, `Shenzhen: 94768`)

---

## 6. Complete 66-City & 35-Currency Master Registry (Dec 10, 2026)

### Regional Filter Buckets (`REGION_FILTERS` in `src/data/benchmarkData.ts`)
- `ALL` (**67**) · `EUROPE` (**20**, incl. transcontinental Istanbul, Moscow, St. Petersburg) · `NORTH_AMERICA` (**14**) · `APAC` (**16** = East Asia + Southeast Asia + Oceania) · `SOUTH_CENTRAL_ASIA` (**5** = South Asia + Central Asia) · `LATAM` (**9**) · `AFRICA_MENA` (**3** = Africa + Middle East).

### 35 Currencies Frozen FX Snapshot (`CURRENCY_META` in `src/lib/priceEngine.ts`)
`USD: 1.0 ($)` · `GBP: 1/1.31 (£)` · `JPY: 160.5 (¥)` · `BRL: 5.68 (R$)` · `AED: 3.6725` · `CNY: 6.67 (¥)` · `SGD: 1.292 (S$)` · `CHF: 0.8583` · `EUR: 0.9224 (€)` · `KRW: 1321.9 (₩)` · `AUD: 1.5156 (A$)` · `THB: 33.87 (฿)` · `MXN: 19.84 (MX$)` · `RUB: 82.25 (₽)` · `UAH: 45.13 (₴)` · `CAD: 1.431 (C$)` · `HUF: 338.24 (Ft)` · `RON: 4.9235` · `HKD: 7.832 (HK$)` · `TWD: 33.03 (NT$)` · `MYR: 4.145 (RM)` · `IDR: 18388 (Rp)` · `UZS: 12121` · `KZT: 463.09 (₸)` · `INR: 92.74 (₹)` · `VND: 25990 (₫)` · `ZAR: 17.44 (R)` · `ARS: 1630` · `CLP: 1030` · `COP: 3515` · `UYU: 41.3 ($U)` · `TRY: 51.1 (₺)` · `NOK: 9.86` · `DKK: 6.91` · `ISK: 126.02`.

### All 66 Cities — Live Computed Monthly Budgets & Affordability (Dec 10, 2026)

| # | `CityId` | City, Country | Region | Cur | FX/USD | Hex | Transit | Ex-Rent | Car | Net Pay | % Pay |
|---:|---|---|---|---|---:|---|---:|---:|---:|---:|---:|
| 1 | `NYC` | New York City, US | North America | USD | 1 | `#1D4ED8` | \$5,333 | \$1,250 | \$5,404 | \$3,906 | 136.5% |
| 2 | `London` | London, UK | Europe | GBP | 0.7634 | `#7C3AED` | \$4,188 | \$1,171 | \$4,397 | \$4,517 | 92.7% |
| 3 | `Tokyo` | Tokyo, Japan | East Asia | JPY | 160.5 | `#DC2626` | \$2,268 | \$711 | \$2,381 | \$2,229 | 101.7% |
| 4 | `Rio` | Rio de Janeiro, Brazil | Latin America | BRL | 5.68 | `#059669` | \$1,373 | \$531 | \$1,651 | \$430 | 319.4% |
| 5 | `Dubai` | Dubai, UAE | Middle East | AED | 3.6725 | `#D97706` | \$2,737 | \$865 | \$2,901 | \$2,723 | 100.5% |
| 6 | `Shanghai` | Shanghai, China | East Asia | CNY | 6.67 | `#0D9488` | \$1,410 | \$436 | \$1,709 | \$1,197 | 117.8% |
| 7 | `Singapore` | Singapore | Southeast Asia | SGD | 1.292 | `#E11D48` | \$3,725 | \$783 | \$5,142 | \$3,173 | 117.4% |
| 8 | `Zurich` | Zurich, Switzerland | Europe | CHF | 0.8583 | `#0F766E` | \$4,258 | \$1,404 | \$4,547 | \$7,035 | **60.5%** |
| 9 | `Paris` | Paris, France | Europe | EUR | 0.9224 | `#4338CA` | \$2,793 | \$896 | \$3,141 | \$2,801 | 99.7% |
| 10 | `Seoul` | Seoul, South Korea | East Asia | KRW | 1321.9 | `#EA580C` | \$1,895 | \$611 | \$2,081 | \$2,455 | 77.2% |
| 11 | `Sydney` | Sydney, Australia | Oceania | AUD | 1.5156 | `#0284C7` | \$3,029 | \$1,028 | \$3,148 | \$4,120 | 73.5% |
| 12 | `Bangkok` | Bangkok, Thailand | Southeast Asia | THB | 33.87 | `#B45309` | \$1,476 | \$443 | \$1,739 | \$594 | 248.5% |
| 13 | `CDMX` | Mexico City, Mexico | Latin America | MXN | 19.84 | `#15803D` | \$1,751 | \$491 | \$2,005 | \$645 | 271.3% |
| 14 | `Moscow` | Moscow, Russia | Europe | RUB | 82.25 | `#991B1B` | \$1,916 | \$517 | \$2,192 | \$1,358 | 141.0% |
| 15 | `StPetersburg` | St. Petersburg, Russia | Europe | RUB | 82.25 | `#0369A1` | \$1,339 | \$488 | \$1,603 | \$1,057 | 126.7% |
| 16 | `Kyiv` | Kyiv, Ukraine | Europe | UAH | 45.13 | `#CA8A04` | \$984 | \$430 | \$1,359 | \$640 | 153.7% |
| 17 | `Rome` | Rome, Italy | Europe | EUR | 0.9224 | `#B91C1C` | \$2,239 | \$830 | \$2,598 | \$2,221 | 100.8% |
| 18 | `SanFrancisco` | San Francisco, US | North America | USD | 1 | `#E11D48` | \$4,534 | \$1,261 | \$4,730 | \$4,792 | 94.6% |
| 19 | `Vancouver` | Vancouver, Canada | North America | CAD | 1.431 | `#0D9488` | \$2,621 | \$874 | \$2,744 | \$3,275 | 80.1% |
| 20 | `Toronto` | Toronto, Canada | North America | CAD | 1.431 | `#2563EB` | \$2,611 | \$934 | \$2,726 | \$3,209 | 81.4% |
| 21 | `Melbourne` | Melbourne, Australia | Oceania | AUD | 1.5156 | `#4F46E5` | \$2,636 | \$958 | \$2,766 | \$3,950 | 66.7% |
| 22 | `Budapest` | Budapest, Hungary | Europe | HUF | 338.24 | `#BE185D` | \$1,579 | \$692 | \$1,922 | \$1,484 | 106.4% |
| 23 | `Bucharest` | Bucharest, Romania | Europe | RON | 4.9235 | `#7E22CE` | \$1,348 | \$604 | \$1,671 | \$1,176 | 114.6% |
| 24 | `Madrid` | Madrid, Spain | Europe | EUR | 0.9224 | `#C2410C` | \$2,054 | \$716 | \$2,343 | \$2,102 | 97.7% |
| 25 | `Lisbon` | Lisbon, Portugal | Europe | EUR | 0.9224 | `#0E7490` | \$2,044 | \$637 | \$2,451 | \$1,516 | 134.9% |
| 26 | `Beijing` | Beijing, China | East Asia | CNY | 6.67 | `#9F1239` | \$1,238 | \$413 | \$1,423 | \$1,115 | 111.0% |
| 27 | `Chongqing` | Chongqing, China | East Asia | CNY | 6.67 | `#D9531E` | \$606 | \$351 | \$797 | \$731 | 82.8% |
| 28 | `HongKong` | Hong Kong SAR | East Asia | HKD | 7.832 | `#6D28D9` | \$4,031 | \$743 | \$4,582 | \$2,729 | 147.7% |
| 29 | `Taipei` | Taipei, Taiwan | East Asia | TWD | 33.03 | `#0891B2` | \$1,600 | \$534 | \$1,811 | \$1,809 | 88.4% |
| 30 | `KualaLumpur` | Kuala Lumpur, Malaysia | Southeast Asia | MYR | 4.145 | `#047857` | \$1,002 | \$399 | \$1,311 | \$889 | 112.7% |
| 31 | `Jakarta` | Jakarta, Indonesia | Southeast Asia | IDR | 18388 | `#A16207` | \$978 | \$298 | \$1,289 | \$321 | 304.2% |
| 32 | `Shenzhen` | Shenzhen, China | East Asia | CNY | 6.67 | `#16A34A` | \$1,244 | \$420 | \$1,442 | \$1,134 | 109.7% |
| 33 | `Tashkent` | Tashkent, Uzbekistan | Central Asia | UZS | 12121 | `#0694A2` | \$948 | \$404 | \$1,272 | \$493 | 192.3% |
| 34 | `Astana` | Astana, Kazakhstan | Central Asia | KZT | 463.09 | `#1E40AF` | \$1,058 | \$475 | \$1,353 | \$731 | 144.8% |
| 35 | `Almaty` | Almaty, Kazakhstan | Central Asia | KZT | 463.09 | `#65A30D` | \$1,228 | \$494 | \$1,518 | \$712 | 172.5% |
| 36 | `Mumbai` | Mumbai, India | South Asia | INR | 92.74 | `#C026D3` | \$855 | \$294 | \$1,085 | \$290 | 295.0% |
| 37 | `NewDelhi` | New Delhi, India | South Asia | INR | 92.74 | `#9A3412` | \$545 | \$276 | \$760 | \$280 | 194.9% |
| 38 | `HoChiMinhCity` | Ho Chi Minh City, VN | Southeast Asia | VND | 25990 | `#F43F5E` | \$894 | \$305 | \$1,192 | \$350 | 255.4% |
| 39 | `Hanoi` | Hanoi, Vietnam | Southeast Asia | VND | 25990 | `#115E59` | \$826 | \$298 | \$1,130 | \$347 | 237.7% |
| 40 | `CapeTown` | Cape Town, South Africa | Africa | ZAR | 17.44 | `#0077B6` | \$1,547 | \$584 | \$1,807 | \$1,102 | 140.4% |
| 41 | `Johannesburg` | Johannesburg, South Africa | Africa | ZAR | 17.44 | `#D48806` | \$1,254 | \$537 | \$1,539 | \$1,187 | 105.6% |
| 42 | `BuenosAires` | Buenos Aires, Argentina | Latin America | ARS | 1630 | `#3B82F6` | \$1,460 | \$709 | \$1,733 | \$1,104 | 132.3% |
| 43 | `Santiago` | Santiago, Chile | Latin America | CLP | 1030 | `#7C2D12` | \$1,387 | \$566 | \$1,659 | \$776 | 178.6% |
| 44 | `PanamaCity` | Panama City, Panama | Latin America | USD | 1 | `#0891B2` | \$1,505 | \$550 | \$1,756 | \$734 | 205.0% |
| 45 | `Bogota` | Bogotá, Colombia | Latin America | COP | 3515 | `#CA8A04` | \$1,477 | \$538 | \$1,814 | \$667 | 221.3% |
| 46 | `Medellin` | Medellín, Colombia | Latin America | COP | 3515 | `#10B981` | \$1,336 | \$540 | \$1,672 | \$615 | 217.3% |
| 47 | `SaoPaulo` | São Paulo, Brazil | Latin America | BRL | 5.68 | `#4D7C0F` | \$1,528 | \$542 | \$1,829 | \$528 | 289.6% |
| 48 | `Montevideo` | Montevideo, Uruguay | Latin America | UYU | 41.3 | `#0284C7` | \$1,635 | \$812 | \$2,034 | \$1,123 | 145.6% |
| 49 | `Chicago` | Chicago, US | North America | USD | 1 | `#0EA5E9` | \$3,027 | \$1,066 | \$3,206 | \$3,632 | 83.3% |
| 50 | `Boston` | Boston, US | North America | USD | 1 | `#881337` | \$3,908 | \$1,166 | \$4,060 | \$4,365 | 89.5% |
| 51 | `Denver` | Denver, US | North America | USD | 1 | `#5B21B6` | \$2,519 | \$1,019 | \$2,673 | \$4,156 | **60.6%** |
| 52 | `Miami` | Miami, US | North America | USD | 1 | `#06B6D4` | \$3,039 | \$1,061 | \$3,165 | \$3,439 | 88.4% |
| 53 | `Phoenix` | Phoenix, US | North America | USD | 1 | `#EA580C` | \$2,242 | \$935 | \$2,441 | \$3,548 | 63.2% |
| 54 | `Dallas` | Dallas, US | North America | USD | 1 | `#4338CA` | \$2,352 | \$1,010 | \$2,462 | \$3,626 | 64.9% |
| 55 | `Houston` | Houston, US | North America | USD | 1 | `#15803D` | \$2,128 | \$915 | \$2,313 | \$3,490 | **61.0%** |
| 56 | `LosAngeles` | Los Angeles, US | North America | USD | 1 | `#D97706` | \$3,365 | \$1,156 | \$3,569 | \$3,750 | 89.7% |
| 57 | `Athens` | Athens, Greece | Europe | EUR | 0.9224 | `#005BAE` | \$1,467 | \$719 | \$1,816 | \$1,354 | 108.3% |
| 58 | `Istanbul` | Istanbul, Turkey | Europe | TRY | 51.1 | `#C8102E` | \$1,365 | \$609 | \$1,709 | \$820 | 166.5% |
| 59 | `Vienna` | Vienna, Austria | Europe | EUR | 0.9224 | `#BE123C` | \$2,231 | \$887 | \$2,528 | \$3,676 | **60.7%** |
| 60 | `Berlin` | Berlin, Germany | Europe | EUR | 0.9224 | `#1E293B` | \$2,052 | \$892 | \$2,397 | \$3,090 | 66.4% |
| 61 | `Munich` | Munich, Germany | Europe | EUR | 0.9224 | `#0066B1` | \$2,576 | \$939 | \$2,912 | \$3,721 | 69.2% |
| 62 | `Amsterdam` | Amsterdam, Netherlands | Europe | EUR | 0.9224 | `#E85D04` | \$2,901 | \$1,025 | \$3,182 | \$3,661 | 79.2% |
| 63 | `Oslo` | Oslo, Norway | Europe | NOK | 9.86 | `#1D3557` | \$3,068 | \$1,192 | \$3,437 | \$4,665 | 65.8% |
| 64 | `Copenhagen` | Copenhagen, Denmark | Europe | DKK | 6.91 | `#A4161A` | \$3,041 | \$1,123 | \$3,492 | \$4,389 | 69.3% |
| 65 | `Reykjavik` | Reykjavik, Iceland | Europe | ISK | 126.02 | `#0277BD` | \$3,490 | **\$1,427** | \$3,979 | \$4,898 | 71.2% |
| 66 | `Montreal` | Montreal, Canada | North America | CAD | 1.431 | `#9333EA` | \$2,067 | \$844 | \$2,231 | \$2,927 | 70.6% |
| 67 | `AnnArbor` | Ann Arbor, US | North America | USD | 1 | `#00274C` | \$2,394 | \$958 | \$2,582 | \$3,764 | **63.6%** |

### All Registered Exceptions in `data/provenance/ledger.json`
- **`APPROVED_NULL` (Missing-Safe CPD):**
  - `2B_rail`: `Kyiv`, `Tashkent`, `Almaty`, `HoChiMinhCity`, `Hanoi`, `CapeTown`, `BuenosAires`, `Santiago`, `Bogota`, `Medellin`, `Montevideo`, `Houston`, `Reykjavik`, `Montreal`, `AnnArbor` (15 cities without operational airport rail in Dec 2026)
  - `2B_taxi`: `Kyiv` (airspace closed under martial law)
  - `6D_sbux`: `Kyiv`, `Tashkent` (Starbucks absent; note Reykjavik IS active since Jul 2025!)
  - `12C_nflx` & `12C_spot`: `Shanghai`, `Beijing`, `Chongqing`, `Shenzhen`, `Moscow`, `StPetersburg` (6 cities — strictly synced with `noGlobalStreamingCities` in `scripts/verify-engine.mjs`!)
  - `13C` (IKEA): `Rio`, `SaoPaulo`, `Moscow`, `StPetersburg`, `Kyiv`, `Tashkent`, `Astana`, `Almaty`, `HoChiMinhCity`, `Hanoi`, `CapeTown`, `Johannesburg`, `BuenosAires`, `PanamaCity`, `Montevideo` (15 cities where IKEA has no open retail store in Dec 2026)
- **`PEER_EQUIVALENT`:**
  - `6B`: `Moscow` / `StPetersburg` (Vkusno i Tochka Big Hit), `Astana` / `Almaty` (I'm), `Tashkent` (KFC/Wendy's), `Mumbai` / `NewDelhi` (McDonald's Maharaja Mac — no beef), `Reykjavik` (KFC Iceland combo — McDonald's exited 2009)
  - `6D_sbux`: `Moscow` / `StPetersburg` (Stars Coffee)
  - `8A`: `Reykjavik` (Hopp Taxi app — Uber absent)
  - `8D`: `Seoul` (Hyundai Avante/Elantra), `HongKong` (Honda Civic/Toyota Corolla HEV local spec), `Tashkent` (Chevrolet Cobalt/Onix/Monza), `Mumbai` / `NewDelhi` (Honda City / Hyundai Verna), `CapeTown` / `Johannesburg` (Toyota Corolla Quest / Corolla Cross local sedan peer)
- **`DUAL_REGIME` / `POLICY_REGIME`:**
  - `Shanghai` `8D` (`altPricesLocal: 95295` ex-Hu-pai auction), `Shenzhen` `8D` (`altPricesLocal: 94768` ex-Yue-B auction), `Singapore` `8D` (Cat A COE embedded), `Rome` `8A` (Uber Black/licensed NCC legal regime).

---

## 7. Frontend Architecture & Visual Design (`src/`)

- **Stack:** React 19.1, TypeScript 5.8, Vite 6.3, Tailwind CSS 4.1 (`@tailwindcss/vite`), `lucide-react`. Zero heavy chart libraries — all visualizations are crisp, responsive bespoke SVG & HTML/CSS for instant load & print-grade clarity.
- **Visual System (`src/index.css` & `index.html`):** Warm editorial paper background (`#FAF9F6`), crisp white cards (`border-[#E6E3DC]`), deep ink (`#14171A` / `#111827`), accent teal (`#0F766E`), typography pairing `Instrument Serif` (`.font-editorial`), `Inter` (body), and `JetBrains Mono` (`.font-mono-num` with `tabular-nums`).
- **5 Interactive Views (`src/App.tsx`):**
  1. **`QuadrantExplorer.tsx` (`2D Explorer`):** Plots any 2 of 23 metrics (18 category indices + Monthly Transit, Ex-Rent, % Pay, Rideshare/Transit, Balassa-Samuelson) across all 66 cities with 6 one-click paradox presets (`SCATTER_PRESETS`), regional filter chips, interactive hover tooltips, quadrant labels, and click-a-city drilldown into Tab 2.
  2. **`CityFingerprintView.tsx` (`City Fingerprint`):** Diverging 18-category bar chart grouped by 5 domains centered at `100` (baseline), expandable **SPD Anchor Audit Drawers** displaying exact local price, converted/work-time price, source summary, and city-specific note, plus the 10-card structural diagnostic grid, official wage/tax/tip/2026-policy dossier, and Same-Person peer table.
  3. **`CityComparatorView.tsx` (`Compare Cities`):** Side-by-side City A vs. City B comparison rebased to `City A = 100`, 8 quick-compare pairs (`INTERESTING_PAIRS`), full 18-category & 44-anchor delta breakdown, and a live **Persona-Weighted Purchasing-Power Relocation Salary Calculator**.
  4. **`BudgetPersonaView.tsx` (`Budget & Personas`):** Stacked physical monthly cash budget ranking (toggle `Transit` vs. `Car`, `Include Rent` vs. `Ex-Rent`, regional filter, `% of Net Pay` overlay) paired with the **Persona Weight Studio** (4 preset personas + 18 live `.prism-slider` category weight sliders that re-rank all 66 cities at 60fps).
  5. **`RawDataAuditView.tsx` (`Raw Data & Audit`):** Searchable/filterable 44-anchor × 66-city ledger (filter by category, region, or text query), 4 methodology audit highlight cards, and 1-click **CSV** (`buildCsvExport`) and **JSON** downloads.

---

## 8. 4-Pillar Data Governance, Audit Engine & CI/CD

### The 5 Automated Audit Gates (`scripts/audit-data.mjs`)
Every `npm run audit:data` run compiles `src/data/benchmarkData.ts` & `src/lib/priceEngine.ts` via local `esbuild` and enforces:

1. **Gate 1 — Schema, Protocol & Provenance Completeness:** Every city in `CITIES` must exist in `ledger.json` with `samePersonAuditPassed: true`, `wageAgency`, `>=3 primarySources`, all 6 `peers` keys, all 3 `lastRefreshedByTier` dates; every anchor must match `spd-catalog.v3.json` `categoryId`; every `null` cell must satisfy `allowNull: true` AND have an explicit `APPROVED_NULL` entry in `ledger.json`.
2. **Gate 2 — Vertical ("Same-Person") Behavioral Consistency Matrix (12 Checks × 66 Cities = 792 checks):**

| # | Check Name | Formula | Soft Band (`warn`) | Hard Band (`error`) |
|---:|---|---|---|----|
| 1 | `monthlyHoursPerNetWage` | `netMonthly / netHourly` | `145 – 205` | `145 – 205` |
| 2 | `barberToCleaningRatio` | `9A / 9B` | `0.45 – 2.2` | `0.25 – 3.5` |
| 3 | `barberToQuickLunchRatio` | `9A / 6A` | `1.0 – 5.5` | `0.6 – 8.0` |
| 4 | `sitDownToQuickLunchRatio` | `6C / 6A` | `1.5 – 5.0` | `1.15 – 7.5` |
| 5 | `gpToBarberRatio` | `10A / 9A` | `0.6 – 8.5` | `0.2 – 15.0` |
| 6 | `localBeerToRetailBeerRatio` | `11B_local / 11A` | `1.1 – 6.5` | `0.9 – 10.0` |
| 7 | `pubBeerVsLocalBeer` | `11B_pub / 11B_local` | `0.95 – 4.5` | `0.95 – 4.5` |
| 8 | `centralityGradient` | `1A_sqm / 1B_sqm` | `1.15 – 3.0` | `1.15 – 3.0` |
| 9 | `core1BrImpliedAreaRatio` | `1A_unit / (50 × 1A_sqm)` | `0.6 – 1.6` | `0.6 – 1.6` |
| 10 | `transitPassBreakeven` | `7B / 7A` | `15 – 95` | `15 – 95` |
| 11 | `iphoneUsdSanity` | `13A / fxPerUsd` | `$900 – $2,800` | `$900 – $2,800` |
| 12 | `nikeUsdSanity` | `13B / fxPerUsd` | `$65 – $260` | `$65 – $260` |

3. **Gate 3 — Horizontal Empirical Statistical Consistency (`σ` & `ρ`):** Computes exact OLS CPD log-residual dispersion `σ` and mean pairwise Spearman rank correlation `ρ` across all 66 cities. Non-exempt categories fail hard if `σ > 0.36` and warn if `ρ < 0.40`. Exempt policy categories (`C04`, `C05`, `C09`, `C11`, `C14`, `C16`, `C18`) still face hard ceilings: `C05 <= 0.48` and `C14_CLINICAL_PAIR (10A+10B) <= 0.42`.
4. **Gate 4 — Run-to-Run Drift & Regression Detection:** Compares every existing city×anchor value against the latest snapshot in `data/runs/*.json`. Moves `≥15%` emit a warning; moves `≥35%` fail hard (unless `--allow-drift` is explicitly passed on a verified currency/policy shock).
5. **Gate 5 — Freshness / Staleness SLA Monitor:** Checks `lastRefreshedByTier` ages against `90d / 180d / 270d` SLAs (`--check-freshness` runs automatically on the 1st of every month via `.github/workflows/data-freshness-monitor.yml`).

### Engine Regression Suite (`scripts/verify-engine.mjs`)
Verifies `CITIES.length >= 66`, `ANCHORS.length >= 44`, `CATEGORIES.length === 18`, zero NaNs across 3 global engine mode combinations, exact `C17 === null` for `noGlobalStreamingCities` (`Shanghai`, `Moscow`, `StPetersburg`, `Beijing`, `Chongqing`, `Shenzhen`), CSV export integrity, and ~30 empirical sanity locks (e.g., `C03` Hi Rome / Lo NewDelhi, `C04` Lo Bucharest, `C05` Hi Zurich, `C06` Hi Shanghai, `C07` Hi SanFrancisco, `C09` Hi London / Lo Tashkent, `C11` Hi Singapore, `C15` & `C16` Hi Reykjavik, `Reykjavik Ex-Rent > Zurich`, `Vienna < 63%`, `Denver/Houston < 63%`, `Munich > 1.2× Berlin`, `Toronto > 1.15× Montreal`, `Istanbul > 150%`, `HongKong > 3× Shenzhen`).

### CLI Commands (`package.json`)
- `npm run dev` — Vite dev server at `http://127.0.0.1:5173`
- `npm test` — `node scripts/verify-engine.mjs`
- `npm run audit:data` — `node scripts/audit-data.mjs` (supports `--verbose`, `--check-freshness`, `--write-report`, `--allow-drift`)
- `npm run data:record-run -- --label "<slug>" --type "city_onboarding|periodic_refresh" --notes "..."` — Writes immutable `data/runs/YYYY-MM-DD_<slug>.json` + updates `data/audit/latest-audit-report.json`
- `npm run build` — `tsc -b && vite build`
- `npm run check` — Full CI & Vercel gate: `npm test && npm run audit:data && npm run build`

---

## 9. Forensic Lessons Learned — Real Pitfalls Caught Across Waves 1–8 (Never Repeat!)

1. **Nordic Room Counting Trap (`1B_unit`):** In Norway (`2-roms`) and Denmark (`2-værelses`), "2-room" means **1 bedroom + 1 living room** (~50–55 m²). Canonical `1B_unit` requires a **2-bedroom** apartment (~75–90 m²), which is **`3-roms`** (NO) and **`3-værelses`** (DK). Always check `1B_unit / 1B_sqm ≈ 75–90 m²`.
2. **Electricity Double-Tax & Unit Traps (`3A`):**
   - `3A` is ALWAYS **per 1 kWh** (never monthly total for 250 kWh!).
   - Danish price trackers (`elspot.nu`) quote spot prices **already including 25% MOMS** — verify against `nordpoolgroup.com` EUR/MWh before multiplying by `1.25`!
   - Dutch electricity (`Amsterdam`) includes a massive `-€628.96/yr` statutory *vermindering energiebelasting* credit (`€0.5133` gross → `€0.3037/kWh` net at 3,000 kWh/yr).
   - German cities (`Berlin` Vattenfall vs `Munich` SWM) must use matching incumbent Grundversorgung tiers so Berlin/Munich are apples-to-apples with Rome ARERA / London Ofgem / Paris EDF Tarif Bleu.
3. **Refundable Deposit Parity (`5C`, `11A`):** European `Pfand` (DE/AT), `statiegeld` (NL), `pant` (NO/DK), and `skilagjald` (IS) are 100% refundable at supermarket machines and MUST be excluded per `spd-protocol.md`.
4. **Mainland China Horizontal Harmonization:** Always use **95# RON** petrol (never 92#), actual **4S dealer cash OTR** Corolla (not inflated MSRP), unsubsidized **Grade-A Texu** outpatient GP (not ¥15 subsidized basic queue), and verify `11B_pub / 11B_local <= 4.5`. When adding a new Mainland China city, add its `CityId` to `noGlobalStreamingCities` in `scripts/verify-engine.mjs`!
5. **Subagent Schema Drift (`3B`/`3C` swap & invented numbering):** In Wave 7 (Panama) and Wave 8 (Reykjavik), research agents occasionally swapped `3B` (mobile SIM) and `3C` (fiber broadband) or drifted off canonical SPD codes. Always run a pre-integration forensic audit verifying every single code matches `spd-catalog.v3.json` before patching.
6. **Regex / JS String Replacement Pitfall in Merge Scripts:** Never pass raw price strings directly into `String.prototype.replace(marker, str)` because `$'` / `$&` inside currency symbols (`C$`, `R$`, `$U`) corrupt output! Always use a callback replacer: `.replace(marker, () => str)`. Also handle all 3 `notes:` block shapes in `benchmarkData.ts` (single-line `notes: { ... },`, multi-line `notes: {\n...\n},`, and absent `notes:` before `sourceSummary:`).
7. **Global Extreme Assertions in `verify-engine.mjs`:** Never distort real primary data to preserve old rank assertions — if a new city legitimately overtakes a global #1/#66 extreme (as Reykjavik did in `C15`, `C16`, and `Ex-Rent`, or if a future city overtakes Rome in `C03` or Istanbul in `13A`), verify the primary source and update the assertion in `verify-engine.mjs`.
8. **Environment Notes (Local macOS Dev):** `node` (v26) and `npm` live in `/usr/local/bin`; Vite outputs an informational `>500 kB` chunk notice (`~542 kB` minified / `176 kB` gzip at 66 cities, exit 0) which is harmless until manual code-splitting is added.

---

## 10. Exact Playbook for Wave 9+ Onboarding & Periodic Refreshes

### Adding New Cities (Wave 9+)
1. **Lock FX:** Freeze a single-day mid-market FX snapshot for any new currencies (keep existing currencies on the vintage snapshot during same-vintage waves, or update ALL 35+ currencies simultaneously during a full periodic refresh).
2. **Collect 44 SPDs + Wage Derivation + Peer Map:** Follow `.agents/skills/priceprism-data-pull/SKILL.md` & `references/spd-protocol.md` verbatim.
3. **Pre-Integration Forensic Audit:** Check all 44 canonical codes, `3A` per 1 kWh, `1B_unit` = 2BR (~75–90 m²), refundable deposits excluded, and all 12 Same-Person ratios before touching code.
4. **Patch 6 Exact Repo Files:**
   - `src/data/benchmarkData.ts`: extend `CityId`, `CurrencyCode` (if new), append `CityMeta` blocks (pick unused editorial hex colors!), append `pricesLocal` & `notes` across all 44 `ANCHORS`, update `REGION_FILTERS` labels, and refresh `SCATTER_PRESETS` narrative if global rankings shifted.
   - `src/lib/priceEngine.ts`: add any new currency to `CURRENCY_META` (use unambiguous prefixes like `'SEK '`, `'PLN '`, `'CZK '`).
   - `data/provenance/ledger.json`: add complete city provenance + every `APPROVED_NULL` / `PEER_EQUIVALENT` exception.
   - `src/components/CityComparatorView.tsx`: refresh `INTERESTING_PAIRS` if desired.
   - `scripts/verify-engine.mjs`: bump `CITIES.length >= N`, update `noGlobalStreamingCities` if adding Mainland China / Russia / Belarus / Iran / North Korea cities, add new sanity locks.
   - `README.md` (and `PROJECT_CONTEXT.md`): update city/currency counts and wave list.
5. **Audit → Record Immutable Run → Verify → Ship:**
   ```bash
   npm run audit:data -- --verbose        # Must be 0 errors, 0 warnings
   npm run data:record-run -- --label "wave9-<slug>-<N>-total" --type "city_onboarding" --notes "..."
   npm run check                          # npm test && npm run audit:data && npm run build
   git add -A && git commit -m "data(YYYY-MM): add Wave 9 cities (...) — N global cities verified"
   git push                               # Auto-triggers GitHub Actions CI + Vercel deploy
   ```

### High-Value Next Expansion & Engineering Ideas
- **Suggested Wave 9+ Metros (Geographic Coverage Gaps):**
  - *Nordics & Central Europe:* Stockholm (`SEK`), Helsinki (`EUR`), Prague (`CZK`), Warsaw (`PLN`), Dublin (`EUR`), Brussels (`EUR`), Milan (`EUR`), Barcelona (`EUR`), Geneva (`CHF`)
  - *MENA & Africa:* Riyadh (`SAR`), Doha (`QAR`), Tel Aviv (`ILS`), Cairo (`EGP`), Casablanca (`MAD`), Nairobi (`KES`), Lagos (`NGN`)
  - *APAC & Oceania:* Osaka (`JPY`), Chengdu (`CNY`), Guangzhou (`CNY`), Bengaluru (`INR`), Manila (`PHP`), Auckland (`NZD`)
  - *Americas:* Lima (`PEN`), San José (`CRC`), Austin (`USD`), Seattle (`USD`), Atlanta (`USD`), Washington D.C. (`USD`), Calgary (`CAD`), Guadalajara (`MXN`)
- **Suggested Engineering Enhancements:**
  1. **Bundle Code-Splitting (`vite.config.ts`):** Lazy-load tab views and/or split `benchmarkData.ts` into its own chunk so main JS bundle stays well below Vite's 500 kB chunk warning as PricePrism scales to 100+ cities.
  2. **Historical Multi-Vintage Time-Series View:** Consume `data/runs/*.json` (once Q1/Q2 2027 periodic refreshes land) to plot real local inflation vs. FX-adjusted price drift over time.
  3. **Interactive World Map View:** Add a 6th tab plotting all 66+ cities geographically colored by any of the 18 categories or `% of Net Pay`.
