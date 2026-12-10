---
name: priceprism-data-pull
description: >-
  Standard operating procedure for onboarding new cities into PricePrism or running
  periodic price refreshes while strictly guaranteeing horizontal comparability,
  vertical "Same-Person" consistency, primary-source provenance, and automated
  statistical/drift auditing. Activate whenever collecting new city prices, updating
  existing benchmark numbers, refreshing FX/wages, or auditing PricePrism datasets.
---

# PricePrism Data Pull & Periodic Refresh Protocol

Follow this 7-stage protocol verbatim whenever adding new cities or refreshing prices in PricePrism. Do not skip stages or bypass `npm run audit:data`.

Read the canonical item specifications before collecting a single number:
- [Canonical 44-SPD Protocol & Trap Guide](./references/spd-protocol.md)
- Machine-readable rules: `data/protocol/spd-catalog.v3.json`
- Current provenance registry: `data/provenance/ledger.json`

---

## Stage 0 — Freeze Run Scope & Single-Day FX Snapshot

1. Pick one exact **vintage date** (`YYYY-MM-DD`).
2. Pull **single-day mid-market FX rates** (`local currency per 1 USD`) for all currencies in scope from an authoritative source (ECB, Federal Reserve H.10, or Xe mid-market close on the vintage date).
3. For a **periodic refresh**, check which categories are due or overdue first:
   ```bash
   npm run audit:data -- --check-freshness
   ```

## Stage 1 — Lock Each City's Anchor Peer Map (Before Pulling Prices)

For every new city (or when auditing an existing city), establish its exact **Same-Person** peer institutions first and record them in `CITIES[...].peers` and `data/provenance/ledger.json`:

| Peer Slot | Required Standard | Forbidden Mistake |
|---|---|---|
| `zoneADesc` | Central residential ≤20 min transit to primary CBD | Ultra-luxury penthouse districts or outer suburbs |
| `zoneBDesc` | Established commuter residential 35–45 min transit to CBD | Informal settlements or exurban satellite towns |
| `supermarket` | National mid-tier supermarket own-brand (Tesco, ShopRite, Aeon, FairPrice, Carrefour, Hema) | Organic specialty boutiques (Whole Foods, Erewhon) or wholesale clubs |
| `quickLunch` | Everyday weekday worker meal (no drink): noodle/rice bowl, hawker/teishoku, fast-casual | Convenience-store snack or upscale bistro |
| `sitDown` | Local mid-range neighborhood sit-down dinner (main + non-alcoholic drink, incl. tax/tip) | Fine dining, hotel restaurants, or fast food |
| `barber` | Neighborhood walk-in men's basic haircut (wash/cut) | Shopping-mall luxury salons or ¥10 ultra-discount clippers |
| `localBar` | Everyday local-resident venue beer (~500 mL) (izakaya, kopitiam, boteco, pub, local beer hall) | Rooftop cocktail bars or 5★ hotel lounges |
| `pubBar` | International / Western-style neighborhood pub pint (~500 mL) | Nightclubs with cover charges |
| Local Clinic (`10A`) | Uninsured walk-in visit at a standard local urban clinic / public hospital out-of-pocket tier | International English-only expat clinics |
| Net Median Wage | Official national/metro statistics full-time median gross → net take-home after current-year tax + mandatory social insurance | Expat salary surveys or average (mean) skewed by top earners |

## Stage 2 — Collect All 44 SPDs with Full Normalization & Provenance

Pull every anchor strictly according to [references/spd-protocol.md](./references/spd-protocol.md):

1. Record the **raw shelf/menu/tariff price**, the exact **tax/fee/tip formula**, and the resulting **All-In Out-of-Door local price**.
2. Use multi-merchant triangulation (`n ≥ 3` where feasible for retail/dining/barber/rent) and take the median — never a single promotional outlier.
3. For any brand that genuinely does not operate in the country (e.g., IKEA in Brazil, Netflix/Spotify in Mainland China), store `null` and add an explicit entry under `approvedNulls` in `data/provenance/ledger.json`.
4. Store a clear, concise city-specific evidence note (merchant/agency name + date + math) in `ANCHORS[...].notes[cityId]`.

## Stage 3 — Run the Vertical ("Same-Person") Sanity Audit

Before updating run logs, inspect the intra-city behavioral ratios printed by `npm run audit:data`:

- **Work-Hours / Month (`netMonthly / netHourly`):** must fall in `145 – 205` hrs/mo.
- **Haircut ÷ 1-Hr Cleaning (`9A / 9B`):** target `0.45× – 2.20×` (catches luxury salon vs. neighborhood barber drift).
- **Haircut ÷ Quick Lunch (`9A / 6A`):** target `1.00× – 5.50×`.
- **Sit-Down Dinner ÷ Quick Lunch (`6C / 6A`):** target `1.50× – 5.00×` (catches fine-dining vs. mid-range drift).
- **Local GP Visit ÷ Haircut (`10A / 9A`):** target `≤ 8.5×` (catches accidental expat-hospital pricing unless documented).
- **Local Venue Beer ÷ Retail Beer (`11B_local / 11A`):** target `1.10× – 6.50×`.
- **Zone A ÷ Zone B Rent/m² (`1A_sqm / 1B_sqm`):** target `1.15× – 3.00×`.
- **Core 1BR ÷ 50 m² Implied (`1A_unit / (50 × 1A_sqm)`):** target `0.60× – 1.60×`.
- **Monthly Pass Breakeven (`7B / 7A`):** target `15 – 95` rides.
- **iPhone 18 Pro USD (`13A / fx`):** target `\$900 – \$2,800` (catches currency-unit or storage-tier errors).

If ANY ratio triggers a warning or error, re-verify the raw source before proceeding — only add an explicit documented structural exemption in `data/provenance/ledger.json` if the real-world policy genuinely causes it (e.g., US uninsured urgent care, Singapore COE).

## Stage 4 — Run Automated Statistical, Drift & Provenance Audit

Update `src/data/benchmarkData.ts` and `data/provenance/ledger.json`, then run:

```bash
npm run audit:data
```

Verify:
- **0 hard errors** across schema, provenance coverage, Same-Person bounds, and CPD calculations.
- **Intra-category consistency (`σ` & `ρ`):** verify adding a city or refreshing prices did not blow up log-dispersion (`σ > 0.35`) or collapse rank correlation (`ρ < 0.40`) on homogeneous categories.
- **Run-to-run drift:** any single-anchor local-currency jump `> 20%` since the previous run in `data/runs/` is automatically flagged — confirm it is a real policy/market change (e.g., transit hike, VAT change) and explain it in the run notes.

## Stage 5 — Record an Immutable Run Manifest

Once `npm run audit:data` is clean, lock the audit trail permanently:

```bash
npm run data:record-run -- --label "2027-03-q1-refresh" --notes "Q1 2027 FX, grocery, fuel, and transit tariff refresh"
```

This creates `data/runs/YYYY-MM-DD_<label>.json` containing the full timestamped snapshot, price diffs vs. the prior run, computed `σ`/`ρ` scorecard, and Same-Person diagnostic matrix, and updates `data/audit/latest-audit-report.json`. Never overwrite prior files in `data/runs/`.

## Stage 6 — Run Full CI Gate & Ship

```bash
npm run check
```

(`npm test && npm run audit:data && npm run build`). Commit with a structured message (`data(YYYY-MM): <summary>`) and push to `main` — GitHub Actions and Vercel will automatically re-verify and deploy to production.
