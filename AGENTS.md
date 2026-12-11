# PricePrism — Data Consistency, Validity & Governance Rules

This repository powers **PricePrism** (`https://priceprism.vercel.app`), a multi-dimensional urban price-level benchmark. Every price displayed on the site must be **real, raw, dated, all-in normalized, horizontally comparable, and vertically consistent**.

Whenever you add new cities, refresh existing prices, or modify `src/data/benchmarkData.ts` or `src/lib/priceEngine.ts`, you **MUST** strictly follow these non-negotiable rules.

> **Complete AI Handoff & Architecture Context:** Read [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) first for the full end-to-end architecture, mathematical formulas, all 66 cities / 35 currencies, documented exceptions, historical forensic lessons, and step-by-step Wave 9+ playbooks.

---

## 1. Non-Negotiable Data Validity Laws

1. **Primary & Dated Sources Only (Zero Synthetic Estimates):**
   - Never copy crowd-sourced aggregates (Numbeo, Expatistan, LivingCost) or invent prices from memory.
   - Every anchor cell must trace to a dated primary source: official transit/utility/tax schedules (Tier A), live grocery/merchant webstores, Google Maps menus/photos, ride-hailing/broker listings (Tier B), or official national wage/housing statistical agencies (BLS, ONS, MHLW, IBGE, MOM, Municipal Bureaus).
2. **All-In Out-of-Door Normalization:**
   - Every recorded number in `pricesLocal` MUST be the final local-currency cash paid at checkout: `base + VAT/GST/sales tax + mandatory fees (e.g. Council Tax, condomínio + IPTU, Dubai 5% DEWA housing fee, Singapore ++ ×1.199) + customary tips/service charges`.
   - Record prices strictly in **local currency** (never pre-converted USD). All FX conversions happen dynamically in `src/lib/priceEngine.ts` using a single frozen mid-market FX snapshot date per run.
3. **Dual Consistency Mandate (Horizontal + Vertical):**
   - **Horizontal (Cross-City):** Exact physical/quality SPD match across every city (e.g., fresh boneless skinless chicken breast 1 kg—never bone-in; natural aged cheddar block—never processed slices; 24-hr weights/cardio gym—never luxury club or municipal pool; digital no-contract SIM—never legacy telco postpaid).
   - **Vertical ("Same-Person" Intra-City):** Every anchor inside one city must belong to the **same median urban professional spender**. Never mix street-stall lunches with luxury mall salons (`9A`), tourist/expat international hospitals (`10A`), or hotel-lounge cocktail bars (`11B_local`).
4. **Explicit Missingness (`null`) Over Forced Substitution:**
   - If a standardized global brand does not officially operate in a market (e.g., IKEA `13C` in Brazil; Netflix/Spotify `12C_*` in Mainland China), store `null` and register the explicit exception in `data/provenance/ledger.json`. Missing-safe Multilateral CPD handles `null` mathematically without bias.

---

## 2. Mandatory Workflow for Any Data Pull or Price Refresh

Before editing `src/data/benchmarkData.ts`, **load and follow the workspace skill** `.agents/skills/priceprism-data-pull/SKILL.md` and its protocol sheet `.agents/skills/priceprism-data-pull/references/spd-protocol.md`.

Every data update MUST complete all 5 gates in order:

1. **Define / Verify Peer Map First:** Establish each city's Zone A (≤20 min CBD), Zone B (35–45 min transit), supermarket, quick lunch, sit-down dinner, walk-in barber, local bar vs. Western pub, local urban clinic, and official net median wage source before pulling prices.
2. **Update Data + Provenance Together:** Update `src/data/benchmarkData.ts` AND `data/provenance/ledger.json` (recording `observedDate`, `fxSnapshotDate`, `sourceSummary`, `collectionTier`, and any approved `null` or structural exceptions).
3. **Run the Automated Consistency & Validity Audit:**
   ```bash
   npm run audit:data
   ```
   Every hard check (schema completeness, provenance coverage, Same-Person behavioral ratios, intra-category `σ`/`ρ` dispersion, global tradables bounds, and run-to-run drift >20%) MUST pass with `0` errors. Any soft warning must be verified and explicitly justified in the run record.
4. **Record an Immutable Run Snapshot:**
   ```bash
   npm run data:record-run -- --label "<yyyy-mm-topic>" --notes "<concise summary of cities/refreshes & audit notes>"
   ```
   This commits a permanent, diffable audit trail under `data/runs/` and refreshes `data/audit/latest-audit-report.json`.
5. **Pass Full CI Verification Before Commit/Push:**
   ```bash
   npm run check
   ```
   (`npm test && npm run audit:data && npm run build`). Never commit or push if any test, audit rule, or TypeScript/Vite build check fails.

---

## 3. Refresh Staleness SLAs (Monitored Monthly in CI)

- **Tier 1 (High Volatility — Refresh ≤ 90 days):** FX rates, petrol (`8C`), fresh groceries (`C05`), dairy (`C06`), hotels (`2A`), rideshare (`8A`).
- **Tier 2 (Regulated / Commercial — Refresh ≤ 180 days):** Transit (`C09`), taxis (`8B`), electricity (`3A`), telecom (`C04`), dining (`C07–C08`), services (`C12–C14`), alcohol (`C15`), leisure & streaming (`C16–C17`), global tradables (`C18`).
- **Tier 3 (Structural — Refresh ≤ 180–365 days):** Residential rents (`C01`), new car OTR (`8D`), official net median wages.

---

## 4. Protected Files & Architecture Invariants

- Canonical SPD specification: `data/protocol/spd-catalog.v3.json`
- Provenance registry: `data/provenance/ledger.json`
- Immutable run history: `data/runs/*.json` (never overwrite or delete past run files; append new dated runs)
- Automated gates: `scripts/verify-engine.mjs`, `scripts/audit-data.mjs`, `scripts/record-run.mjs`
- CI enforcement: `.github/workflows/ci.yml` and `.github/workflows/data-freshness-monitor.yml`
