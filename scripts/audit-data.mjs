import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');

const CONF_ORDER = { A: 3, B: 2, C: 1 };

function loadJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8'));
}

async function loadTsModules() {
  const esbuildPkgPath = path.join(ROOT_DIR, 'node_modules', 'esbuild', 'lib', 'main.js');
  const { buildSync } = await import(pathToFileURL(esbuildPkgPath).href);
  const pid = `${process.pid}-${Date.now()}`;
  const dataOut = path.join(os.tmpdir(), `priceprism-audit-data-${pid}.mjs`);
  const engOut = path.join(os.tmpdir(), `priceprism-audit-eng-${pid}.mjs`);

  try {
    buildSync({
      entryPoints: [path.join(ROOT_DIR, 'src', 'data', 'benchmarkData.ts')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: dataOut,
    });
    buildSync({
      entryPoints: [path.join(ROOT_DIR, 'src', 'lib', 'priceEngine.ts')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: engOut,
    });
    const data = await import(pathToFileURL(dataOut).href);
    const engine = await import(pathToFileURL(engOut).href);
    return { data, engine };
  } finally {
    fs.rmSync(dataOut, { force: true });
    fs.rmSync(engOut, { force: true });
  }
}

function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (pivotRow !== col) [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = col; j <= n; j++) M[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      if (r !== col) {
        const factor = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

function rankArray(arr) {
  const indexed = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array(arr.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
    const avgRank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[indexed[k].i] = avgRank;
    i = j + 1;
  }
  return ranks;
}

function spearmanRho(x, y) {
  const n = x.length;
  if (n < 3) return null;
  const rx = rankArray(x);
  const ry = rankArray(y);
  const mx = rx.reduce((a, b) => a + b, 0) / n;
  const my = ry.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2;
    dy += (ry[i] - my) ** 2;
  }
  if (dx === 0 || dy === 0) return null;
  return num / Math.sqrt(dx * dy);
}

/**
 * Compute empirical CPD log-dispersion (sigma) and mean pairwise Spearman rank correlation (rho)
 * for a category's active anchor codes across all cities with observations.
 */
function computeCategoryDiagnostics(codes, cities, anchorMap) {
  if (codes.length < 2) return { sigma: null, rho: null, obsCount: cities.length };
  const presentCities = cities.filter((c) => codes.some((code) => anchorMap[code]?.pricesLocal[c.id] != null));
  const nC = presentCities.length;
  const nI = codes.length;
  const obs = [];

  for (let ji = 0; ji < nI; ji++) {
    for (let ci = 0; ci < nC; ci++) {
      const c = presentCities[ci];
      const loc = anchorMap[codes[ji]]?.pricesLocal[c.id];
      if (loc != null && loc > 0) {
        obs.push({ ci, ji, y: Math.log(loc / c.fxPerUsd) });
      }
    }
  }

  const p = nC - 1 + nI;
  const XtX = Array.from({ length: p }, () => Array(p).fill(0));
  const Xty = Array(p).fill(0);
  for (const o of obs) {
    const idxs = [];
    if (o.ci > 0) idxs.push(o.ci - 1);
    idxs.push(nC - 1 + o.ji);
    for (const a of idxs) {
      Xty[a] += o.y;
      for (const b of idxs) XtX[a][b] += 1;
    }
  }
  const beta = solveLinearSystem(XtX, Xty);

  let sse = 0;
  for (const o of obs) {
    const pred = (o.ci > 0 ? beta[o.ci - 1] : 0) + beta[nC - 1 + o.ji];
    sse += (o.y - pred) ** 2;
  }
  const df = Math.max(1, obs.length - p);
  const sigma = Math.sqrt(sse / df);

  // Pairwise Spearman rho across items
  const rhos = [];
  for (let a = 0; a < codes.length; a++) {
    for (let b = a + 1; b < codes.length; b++) {
      const va = [];
      const vb = [];
      for (const c of presentCities) {
        const pa = anchorMap[codes[a]]?.pricesLocal[c.id];
        const pb = anchorMap[codes[b]]?.pricesLocal[c.id];
        if (pa != null && pb != null) {
          va.push(pa / c.fxPerUsd);
          vb.push(pb / c.fxPerUsd);
        }
      }
      const r = spearmanRho(va, vb);
      if (r !== null) rhos.push(r);
    }
  }
  const rho = rhos.length > 0 ? rhos.reduce((a, b) => a + b, 0) / rhos.length : null;
  return { sigma: Number(sigma.toFixed(3)), rho: rho !== null ? Number(rho.toFixed(3)) : null, obsCount: obs.length };
}

export function getLatestRunFile() {
  const runsDir = path.join(ROOT_DIR, 'data', 'runs');
  if (!fs.existsSync(runsDir)) return null;
  const files = fs
    .readdirSync(runsDir)
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .sort();
  if (files.length === 0) return null;
  const latest = files[files.length - 1];
  return {
    filename: latest,
    fullPath: path.join(runsDir, latest),
    data: JSON.parse(fs.readFileSync(path.join(runsDir, latest), 'utf8')),
  };
}

function daysBetween(isoDateA, isoDateB) {
  const a = Date.parse(`${isoDateA}T00:00:00Z`);
  const b = Date.parse(`${isoDateB}T00:00:00Z`);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export async function runAudit(options = {}) {
  const {
    checkFreshness = false,
    allowDrift = false,
    asOfDate = new Date().toISOString().slice(0, 10),
  } = options;

  const protocol = loadJson('data/protocol/spd-catalog.v3.json');
  const ledger = loadJson('data/provenance/ledger.json');
  const { data } = await loadTsModules();

  const errors = [];
  const warnings = [];
  const anchorMap = Object.fromEntries(data.ANCHORS.map((a) => [a.code, a]));

  // --- GATE 1: Schema, Protocol & Provenance Completeness ---
  for (const city of data.CITIES) {
    const prov = ledger.cities[city.id];
    if (!prov) {
      errors.push(`[PROVENANCE] City "${city.id}" is missing from data/provenance/ledger.json.`);
      continue;
    }
    if (!prov.samePersonAuditPassed) {
      errors.push(`[SAME-PERSON] City "${city.id}" has samePersonAuditPassed=false in ledger.json.`);
    }
    if (!prov.wageAgency || !prov.primarySources || prov.primarySources.length < 3) {
      errors.push(`[PROVENANCE] City "${city.id}" must document wageAgency and >=3 primarySources in ledger.json.`);
    }
    const peerKeys = ['supermarket', 'quickLunch', 'sitDown', 'barber', 'localBar', 'pubBar'];
    for (const pk of peerKeys) {
      if (!city.peers?.[pk] || city.peers[pk].trim().length < 3) {
        errors.push(`[PEER-MAP] City "${city.id}" missing required Same-Person peer "${pk}".`);
      }
    }
    for (const tier of Object.keys(protocol.volatilityTiers)) {
      if (!prov.lastRefreshedByTier?.[tier]) {
        errors.push(`[PROVENANCE] City "${city.id}" missing lastRefreshedByTier.${tier} date.`);
      }
    }
  }

  for (const [code, spec] of Object.entries(protocol.anchors)) {
    const anchor = anchorMap[code];
    if (!anchor) {
      errors.push(`[PROTOCOL] Required SPD anchor "${code}" from spd-catalog.v3.json is missing in benchmarkData.ts.`);
      continue;
    }
    if (anchor.categoryId !== spec.categoryId) {
      errors.push(`[PROTOCOL] Anchor "${code}" category mismatch: benchmarkData=${anchor.categoryId}, protocol=${spec.categoryId}.`);
    }
    if ((CONF_ORDER[anchor.confidence] ?? 0) < (CONF_ORDER[spec.minConfidence] ?? 0)) {
      warnings.push(`[CONFIDENCE] Anchor "${code}" grade ${anchor.confidence} is below target minimum ${spec.minConfidence}.`);
    }
    if (!anchor.sourceSummary || anchor.sourceSummary.trim().length < 8) {
      errors.push(`[PROVENANCE] Anchor "${code}" is missing a primary sourceSummary.`);
    }

    for (const city of data.CITIES) {
      const val = anchor.pricesLocal[city.id];
      const exceptions = ledger.cities[city.id]?.documentedExceptions ?? [];
      const approvedNull = exceptions.some((e) => e.anchor === code && e.type === 'APPROVED_NULL');

      if (val === null || val === undefined) {
        if (!spec.allowNull) {
          errors.push(`[MISSING] Anchor "${code}" in "${city.id}" is null, which is prohibited by protocol.`);
        } else if (!approvedNull) {
          errors.push(`[PROVENANCE] Null anchor "${code}" in "${city.id}" must be explicitly declared as APPROVED_NULL in ledger.json.`);
        }
      } else if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
        errors.push(`[INVALID-VALUE] Anchor "${code}" in "${city.id}" has invalid price: ${val}.`);
      }
    }
  }

  for (const anchor of data.ANCHORS) {
    if (!protocol.anchors[anchor.code]) {
      errors.push(`[PROTOCOL] Unregistered anchor "${anchor.code}" in benchmarkData.ts must be added to data/protocol/spd-catalog.v3.json.`);
    }
  }

  // --- GATE 2: Vertical ("Same-Person") Behavioral Consistency Matrix ---
  const samePersonMatrix = {};
  const rules = protocol.samePersonChecks;

  const evalBand = (cityId, checkName, val, rule) => {
    if (val === null || !Number.isFinite(val)) {
      errors.push(`[SAME-PERSON] ${cityId}.${checkName} could not be computed.`);
      return;
    }
    const hardMin = rule.hardMin ?? rule.min;
    const hardMax = rule.hardMax ?? rule.max;
    if (val < hardMin || val > hardMax) {
      errors.push(
        `[SAME-PERSON] ${cityId} failed hard bound ${checkName}=${val.toFixed(2)} (allowed ${hardMin}-${hardMax}). ${rule.rationale}`
      );
    } else if (val < rule.min || val > rule.max) {
      warnings.push(
        `[SAME-PERSON] ${cityId} outside soft band ${checkName}=${val.toFixed(2)} (target ${rule.min}-${rule.max}). ${rule.rationale}`
      );
    }
  };

  for (const city of data.CITIES) {
    const p = (code) => anchorMap[code]?.pricesLocal[city.id] ?? null;
    const metrics = {
      monthlyHoursPerNetWage: city.netMonthlyWageLocal / city.netHourlyWageLocal,
      barberToCleaningRatio: p('9A') / p('9B'),
      barberToQuickLunchRatio: p('9A') / p('6A'),
      sitDownToQuickLunchRatio: p('6C') / p('6A'),
      gpToBarberRatio: p('10A') / p('9A'),
      localBeerToRetailBeerRatio: p('11B_local') / p('11A'),
      pubBeerVsLocalBeer: p('11B_pub') / p('11B_local'),
      centralityGradient: p('1A_sqm') / p('1B_sqm'),
      core1BrImpliedAreaRatio: p('1A_unit') / (50 * p('1A_sqm')),
      transitPassBreakeven: p('7B') / p('7A'),
      iphoneUsdSanity: p('13A') / city.fxPerUsd,
      nikeUsdSanity: p('13B') / city.fxPerUsd,
    };

    samePersonMatrix[city.id] = Object.fromEntries(
      Object.entries(metrics).map(([k, v]) => [k, Number(v.toFixed(2))])
    );
    for (const [k, v] of Object.entries(metrics)) {
      evalBand(city.id, k, v, rules[k]);
    }
  }

  // --- GATE 3: Horizontal Empirical Statistical Consistency (sigma & rho) ---
  const categoryStats = {};
  const { defaultMaxSigma, defaultMinRho, structuralPolicyCategories } = protocol.statisticalConsistencyGates;

  for (const cat of data.CATEGORIES) {
    const diag = computeCategoryDiagnostics(cat.cpdCodes, data.CITIES, anchorMap);
    const isExempt = Boolean(structuralPolicyCategories[cat.id]);
    categoryStats[cat.id] = {
      shortName: cat.shortName,
      method: cat.method,
      ...diag,
      policyExempt: isExempt,
    };

    if (diag.sigma !== null && !isExempt) {
      if (diag.sigma > defaultMaxSigma) {
        errors.push(
          `[STAT-CONSISTENCY] ${cat.id} (${cat.shortName}) residual dispersion sigma=${diag.sigma} exceeds limit ${defaultMaxSigma}. Re-audit item comparability!`
        );
      }
      if (diag.rho !== null && diag.rho < defaultMinRho) {
        warnings.push(
          `[STAT-CONSISTENCY] ${cat.id} (${cat.shortName}) mean Spearman rho=${diag.rho} is below target ${defaultMinRho}.`
        );
      }
    }
  }

  // Dedicated hard ceiling on C05 (agricultural tariff basket) so real unit typos still fail hard
  if (categoryStats.C05?.sigma !== null && categoryStats.C05.sigma > 0.48) {
    errors.push(
      `[STAT-CONSISTENCY] C05 (Local Groceries) sigma=${categoryStats.C05.sigma} exceeds agricultural ceiling 0.48 — check for pack-size or unit normalization bug!`
    );
  }

  // Dedicated strict clinical-labor consistency sub-check (10A GP vs 10B Dental excluding 3%-weight OTC pills)
  const clinicalPairDiag = computeCategoryDiagnostics(['10A', '10B'], data.CITIES, anchorMap);
  categoryStats.C14_CLINICAL_PAIR = {
    shortName: 'Clinical Labor Pair (10A+10B)',
    method: 'AUDIT_PAIR',
    ...clinicalPairDiag,
    policyExempt: false,
  };
  if (clinicalPairDiag.sigma !== null && clinicalPairDiag.sigma > 0.42) {
    errors.push(
      `[STAT-CONSISTENCY] C14 clinical labor pair (10A+10B) sigma=${clinicalPairDiag.sigma} exceeds 0.42 — check for expat-clinic vs local-clinic mismatch!`
    );
  }

  // --- GATE 4: Run-to-Run Drift & Regression Detection ---
  const latestRun = getLatestRunFile();
  const diffsVsPreviousRun = [];
  const { driftWarnPct, driftErrorPct } = protocol.statisticalConsistencyGates;

  if (latestRun?.data?.snapshot) {
    const prev = latestRun.data.snapshot;
    for (const city of data.CITIES) {
      const prevFx = prev.fxPerUsd?.[city.id];
      if (prevFx != null && prevFx !== city.fxPerUsd) {
        const pct = ((city.fxPerUsd - prevFx) / prevFx) * 100;
        diffsVsPreviousRun.push({ city: city.id, field: 'fxPerUsd', prev: prevFx, curr: city.fxPerUsd, pct: Number(pct.toFixed(2)) });
      }
      for (const anchor of data.ANCHORS) {
        const prevVal = prev.pricesLocal?.[anchor.code]?.[city.id];
        const currVal = anchor.pricesLocal[city.id];
        if (prevVal !== undefined && prevVal !== currVal) {
          const pct = prevVal && currVal ? ((currVal - prevVal) / prevVal) * 100 : null;
          diffsVsPreviousRun.push({
            city: city.id,
            field: anchor.code,
            prev: prevVal,
            curr: currVal,
            pct: pct !== null ? Number(pct.toFixed(2)) : null,
          });
          if (pct !== null && Math.abs(pct) >= driftErrorPct && !allowDrift) {
            errors.push(
              `[DRIFT] ${city.id}.${anchor.code} jumped ${pct >= 0 ? '+' : ''}${pct.toFixed(1)}% vs ${latestRun.filename} (${prevVal} -> ${currVal}). Verify raw source or record a justified run.`
            );
          } else if (pct !== null && Math.abs(pct) >= driftWarnPct) {
            warnings.push(
              `[DRIFT] ${city.id}.${anchor.code} moved ${pct >= 0 ? '+' : ''}${pct.toFixed(1)}% vs ${latestRun.filename} (${prevVal} -> ${currVal}).`
            );
          }
        }
      }
    }
  }

  // --- GATE 5: Freshness / Staleness SLA Monitor ---
  const freshnessReport = [];
  let staleCount = 0;
  let dueSoonCount = 0;

  for (const city of data.CITIES) {
    const prov = ledger.cities[city.id];
    if (!prov?.lastRefreshedByTier) continue;
    for (const [tierKey, tierSpec] of Object.entries(protocol.volatilityTiers)) {
      const lastDate = prov.lastRefreshedByTier[tierKey];
      if (!lastDate) continue;
      const ageDays = daysBetween(lastDate, asOfDate);
      let status = 'FRESH';
      if (ageDays > tierSpec.maxStalenessDays) {
        status = 'OVERDUE';
        staleCount++;
        const msg = `[STALE] ${city.id} ${tierKey} last refreshed ${lastDate} (${ageDays}d old > ${tierSpec.maxStalenessDays}d SLA).`;
        if (checkFreshness) warnings.push(msg);
      } else if (ageDays >= tierSpec.warnAtDays) {
        status = 'DUE_SOON';
        dueSoonCount++;
      }
      freshnessReport.push({
        city: city.id,
        tier: tierKey,
        lastRefreshed: lastDate,
        ageDays,
        maxStalenessDays: tierSpec.maxStalenessDays,
        status,
      });
    }
  }

  return {
    auditedAt: new Date().toISOString(),
    asOfDate,
    vintageDate: ledger.datasetVintageDate,
    protocolVersion: protocol.protocolVersion,
    previousRunFile: latestRun?.filename ?? null,
    summary: {
      status: errors.length === 0 ? 'PASS' : 'FAIL',
      citiesAudited: data.CITIES.length,
      anchorsAudited: data.ANCHORS.length,
      categoriesAudited: data.CATEGORIES.length,
      errors: errors.length,
      warnings: warnings.length,
      diffsDetected: diffsVsPreviousRun.length,
      staleTiers: staleCount,
      dueSoonTiers: dueSoonCount,
    },
    errors,
    warnings,
    samePersonMatrix,
    categoryStats,
    diffsVsPreviousRun,
    freshnessReport,
    snapshot: {
      fxPerUsd: Object.fromEntries(data.CITIES.map((c) => [c.id, c.fxPerUsd])),
      netHourlyWageLocal: Object.fromEntries(data.CITIES.map((c) => [c.id, c.netHourlyWageLocal])),
      netMonthlyWageLocal: Object.fromEntries(data.CITIES.map((c) => [c.id, c.netMonthlyWageLocal])),
      pricesLocal: Object.fromEntries(
        data.ANCHORS.map((a) => [a.code, { ...a.pricesLocal }])
      ),
    },
  };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = new Set(process.argv.slice(2));
  const asOfIdx = process.argv.indexOf('--as-of');
  const asOfDate = asOfIdx !== -1 && process.argv[asOfIdx + 1]
    ? process.argv[asOfIdx + 1]
    : new Date().toISOString().slice(0, 10);

  const report = await runAudit({
    checkFreshness: args.has('--check-freshness'),
    allowDrift: args.has('--allow-drift'),
    asOfDate,
  });

  if (args.has('--write-report')) {
    const outDir = path.join(ROOT_DIR, 'data', 'audit');
    fs.mkdirSync(outDir, { recursive: true });
    const { snapshot: _omit, ...publicReport } = report;
    fs.writeFileSync(
      path.join(outDir, 'latest-audit-report.json'),
      JSON.stringify(publicReport, null, 2) + '\n',
      'utf8'
    );
  }

  console.log(`\n=== PricePrism Consistency & Validity Audit (Protocol v${report.protocolVersion}) ===`);
  console.log(
    `Vintage: ${report.vintageDate} | Cities: ${report.summary.citiesAudited} | Anchors: ${report.summary.anchorsAudited} | ` +
    `Errors: ${report.summary.errors} | Warnings: ${report.summary.warnings} | Drift Changes: ${report.summary.diffsDetected}`
  );

  if (args.has('--verbose') || args.has('--check-freshness')) {
    console.log('\n--- Freshness SLA Status (as of ' + report.asOfDate + ') ---');
    console.log(`Fresh: ${report.freshnessReport.length - report.summary.staleTiers - report.summary.dueSoonTiers} | Due Soon: ${report.summary.dueSoonTiers} | Overdue: ${report.summary.staleTiers}`);
  }

  if (report.warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of report.warnings) console.log(`  ! ${w}`);
  }

  if (report.errors.length > 0) {
    console.error('\nERRORS (Hard Gate Failed):');
    for (const e of report.errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }

  if (args.has('--fail-on-stale') && report.summary.staleTiers > 0) {
    console.error(`\n✗ Freshness SLA failed: ${report.summary.staleTiers} city-tier buckets are overdue for refresh.`);
    process.exit(2);
  }

  console.log('✓ PricePrism Data Consistency & Validity Audit PASSED.\n');
}
