# PricePrism — Global Urban Price Level Atlas

**PricePrism** separates global city price levels into **18 economically homogeneous price regimes**, **44 standardized anchor items (SPDs)**, **8 FX-invariant structural ratios**, real physical monthly cash baskets, and live interactive lifestyle personas—eliminating the distortions of single-number cost-of-living indices.

## Benchmark Cities (Wave 1 · Dec 2026 Verified)

- **New York City** (`USD`) · **London** (`GBP`) · **Tokyo** (`JPY`) · **Rio de Janeiro** (`BRL`) · **Dubai** (`AED`) · **Shanghai** (`CNY`) · **Singapore** (`SGD`)

Every price is normalized **All-In Out-of-Door** (base + VAT/GST/sales tax + mandatory housing/utility fees + customary tipping) and audited for **Horizontal** (exact cross-city item equivalence) and **Vertical ("Same-Person")** intra-city spender consistency.

## Key Features

- **2D Price Regime Explorer:** Plot any two orthogonal categories or structural ratios (e.g., *Public Transit vs. Rideshare*, *Local Groceries vs. Western Dairy*) with one-click paradox presets.
- **City Price Fingerprint:** Diverging 18-category bar profile with expandable **SPD Anchor Audit Drawers**, local/converted/work-time views, and 8 currency-free structural diagnostics.
- **Head-to-Head Comparator & Relocation Calculator:** Side-by-side city deltas across all 18 categories and 44 anchors, plus a persona-weighted purchasing-power salary equivalence calculator.
- **Monthly Budget & Persona Weight Studio:** Compare identical physical monthly living costs against local median net pay (*Transit-First vs. Car-Owning*, *Rent vs. Ex-Rent*) and adjust 18 category sliders to re-rank cities live.
- **Raw Data Ledger & Export:** Searchable/filterable 44-anchor table with one-click **CSV** and **JSON** export.

## Local Development

```bash
npm ci
npm run dev      # Start Vite dev server at http://127.0.0.1:5173
npm test         # Run automated dataset & Multilateral CPD engine verification
npm run build    # Type-check (tsc -b) and build production bundle to dist/
npm run check    # Run full CI pipeline locally (npm test && npm run build)
```

## Automated CI/CD & Vercel Deployment

- **GitHub Actions CI** (`.github/workflows/ci.yml`): Runs `npm ci`, `npm test` (validating all city schemas, CPD regressions, structural ratios, persona weights, and benchmark locks), and `npm run build` on every push and pull request to `main`.
- **Vercel Zero-Config Deployment** (`vercel.json`): Configured for Vite (`npm run check` -> `dist/`) with immutable asset caching, SPA rewrites, and security headers. Connect this GitHub repository in Vercel to automatically build preview URLs for PRs and deploy `main` to production on every push.

## Architecture

- `src/data/benchmarkData.ts` — Verified city metadata, FX rates, wages, 44 SPD anchors, 18 perfected categories, personas, and scatter presets.
- `src/lib/priceEngine.ts` — Client-side Multilateral Country-Product-Dummy (CPD) log-linear solver, expenditure-weighted cash basket engine, work-time converter, structural ratios, and CSV builder.
- `scripts/verify-engine.mjs` — Automated integrity test suite ensuring zero NaNs, broken anchor codes, or regression drift whenever new cities or updated price vintages are added.
