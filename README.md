# PricePrism — Global Urban Price Level Atlas

**PricePrism** separates global city price levels into **18 economically homogeneous price regimes**, **44 standardized anchor items (SPDs)**, **8 FX-invariant structural ratios**, real physical monthly cash baskets, and live interactive lifestyle personas—eliminating the distortions of single-number cost-of-living indices.

## Benchmark Cities (85 Global Metros across 42 Currencies · Dec 2026 Verified)

- **Wave 1 (7 Cities):** **New York City** (`USD`) · **London** (`GBP`) · **Tokyo** (`JPY`) · **Rio de Janeiro** (`BRL`) · **Dubai** (`AED`) · **Shanghai** (`CNY`) · **Singapore** (`SGD`)
- **Wave 2 (6 Cities):** **Zurich** (`CHF`) · **Paris** (`EUR`) · **Seoul** (`KRW`) · **Sydney** (`AUD`) · **Bangkok** (`THB`) · **Mexico City** (`MXN`)
- **Wave 3 (12 Cities):** **Moscow** (`RUB`) · **St. Petersburg** (`RUB`) · **Kyiv** (`UAH`) · **Rome** (`EUR`) · **San Francisco** (`USD`) · **Vancouver** (`CAD`) · **Toronto** (`CAD`) · **Melbourne** (`AUD`) · **Budapest** (`HUF`) · **Bucharest** (`RON`) · **Madrid** (`EUR`) · **Lisbon** (`EUR`)
- **Wave 4 (6 Cities):** **Beijing** (`CNY`) · **Chongqing** (`CNY`) · **Hong Kong** (`HKD`) · **Taipei** (`TWD`) · **Kuala Lumpur** (`MYR`) · **Jakarta** (`IDR`)
- **Wave 5 (8 Cities):** **Shenzhen** (`CNY`) · **Tashkent** (`UZS`) · **Astana** (`KZT`) · **Almaty** (`KZT`) · **Mumbai** (`INR`) · **New Delhi** (`INR`) · **Ho Chi Minh City** (`VND`) · **Hanoi** (`VND`)
- **Wave 6 (4 Cities):** **Cape Town** (`ZAR`) · **Johannesburg** (`ZAR`) · **Buenos Aires** (`ARS`) · **Santiago** (`CLP`)
- **Wave 7 (13 Cities):** **Panama City** (`USD`) · **Bogotá** (`COP`) · **Medellín** (`COP`) · **São Paulo** (`BRL`) · **Montevideo** (`UYU`) · **Chicago** (`USD`) · **Boston** (`USD`) · **Denver** (`USD`) · **Miami** (`USD`) · **Phoenix** (`USD`) · **Dallas** (`USD`) · **Houston** (`USD`) · **Los Angeles** (`USD`)
- **Wave 8 (11 Cities):** **Athens** (`EUR`) · **Istanbul** (`TRY`) · **Vienna** (`EUR`) · **Berlin** (`EUR`) · **Munich** (`EUR`) · **Amsterdam** (`EUR`) · **Oslo** (`NOK`) · **Copenhagen** (`DKK`) · **Reykjavik** (`ISK`) · **Montreal** (`CAD`) · **Ann Arbor** (`USD`)
- **Wave 9 (10 Cities):** **Perth** (`AUD`) · **Brisbane** (`AUD`) · **Auckland** (`NZD`) · **Ulaanbaatar** (`MNT`) · **Tel Aviv** (`ILS`) · **Cairo** (`EGP`) · **Algiers** (`DZD`) · **Tunis** (`TND`) · **Casablanca** (`MAD`) · **Marrakesh** (`MAD`)
- **Wave 10 (8 Cities):** **Seattle** (`USD`) · **San Diego** (`USD`) · **Anchorage** (`USD`) · **Atlanta** (`USD`) · **Orlando** (`USD`) · **Washington, D.C.** (`USD`) · **Philadelphia** (`USD`) · **San Juan** (`USD`)

Every price is normalized **All-In Out-of-Door** (base + VAT/GST/sales tax + mandatory housing/utility fees + customary tipping) and audited for **Horizontal** (exact cross-city item equivalence) and **Vertical ("Same-Person")** intra-city spender consistency.

## Key Features

- **2D Price Regime Explorer:** Plot any two orthogonal categories or structural ratios (e.g., *Public Transit vs. Rideshare*, *Local Groceries vs. Western Dairy*) with one-click paradox presets.
- **City Price Fingerprint:** Diverging 18-category bar profile with expandable **SPD Anchor Audit Drawers**, local/converted/work-time views, and 8 currency-free structural diagnostics.
- **Head-to-Head Comparator & Relocation Calculator:** Side-by-side city deltas across all 18 categories and 44 anchors, plus a persona-weighted purchasing-power salary equivalence calculator.
- **Monthly Budget & Persona Weight Studio:** Compare identical physical monthly living costs against local median net pay (*Transit-First vs. Car-Owning*, *Rent vs. Ex-Rent*) and adjust 18 category sliders to re-rank cities live.
- **Raw Data Ledger & Export:** Searchable/filterable 44-anchor table with one-click **CSV** and **JSON** export.

## Local Development & Data Governance

```bash
npm ci
npm run dev            # Start Vite dev server at http://127.0.0.1:5173
npm test               # Run automated dataset & Multilateral CPD engine verification
npm run audit:data     # Run full consistency, provenance, Same-Person, sigma/rho & drift audit
npm run data:record-run -- --label "2027-03-refresh" --notes "Summary of refresh"
npm run build          # Type-check (tsc -b) and build production bundle to dist/
npm run check          # Full CI gate: npm test && npm run audit:data && npm run build
```

## Data Consistency, Provenance & Refresh Governance

Every city addition and periodic price refresh is governed by a 4-pillar system built directly into the repository:

1. **Agent Rules & Collection SOP:** Always-on governance constitution in `AGENTS.md` + reusable 7-stage collection & refresh skill in `.agents/skills/priceprism-data-pull/SKILL.md` and `references/spd-protocol.md`.
2. **Canonical Protocol & Provenance Ledger:** Machine-readable 44-SPD rules, volatility SLAs, and diagnostic bands in `data/protocol/spd-catalog.v3.json`, paired with city-level primary source provenance and approved exceptions in `data/provenance/ledger.json`.
3. **Immutable Run History & Drift Tracking:** Every verified pull is permanently recorded under `data/runs/YYYY-MM-DD_<label>.json` with exact before/after diffs, live `σ`/`ρ` category consistency scores, and Same-Person behavioral ratios via `npm run data:record-run`.
4. **Automated CI & Freshness Monitoring:** `.github/workflows/ci.yml` + `vercel.json` enforce `npm run check` before any merge or production deploy, and `.github/workflows/data-freshness-monitor.yml` checks volatility SLAs (90d high-volatility / 180d tariffs & services / 270d structural) every month.

## Automated CI/CD & Vercel Deployment

- **GitHub Actions CI** (`.github/workflows/ci.yml`): Runs `npm ci`, `npm test`, `npm run audit:data`, and `npm run build` on every push and pull request to `main`.
- **Vercel Zero-Config Deployment** (`vercel.json`): Live at https://priceprism.vercel.app — executes `npm run check` before publishing `dist/` with immutable asset caching, SPA rewrites, and security headers.

## Architecture

- `PROJECT_CONTEXT.md` — Complete end-to-end architecture, mathematical engine specification, 85-city/42-currency registry, documented exceptions, forensic pitfalls, and AI handoff playbook.
- `src/data/benchmarkData.ts` — Verified city metadata, FX rates, wages, 44 SPD anchors, 18 perfected categories, personas, and scatter presets.
- `src/lib/priceEngine.ts` — Client-side Multilateral Country-Product-Dummy (CPD) log-linear solver, expenditure-weighted cash basket engine, work-time converter, structural ratios, and CSV builder.
- `scripts/verify-engine.mjs` — Automated integrity test suite ensuring zero NaNs, broken anchor codes, or regression drift whenever new cities or updated price vintages are added.
