import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpBundle = path.join(os.tmpdir(), `priceprism-engine-test-${process.pid}.mjs`);

// Resolve esbuild binary from local node_modules (works cleanly on macOS, Linux CI, Windows)
const esbuildPkgPath = path.join(rootDir, 'node_modules', 'esbuild', 'lib', 'main.js');
const { buildSync } = await import(pathToFileURL(esbuildPkgPath).href);

try {
  buildSync({
    entryPoints: [path.join(rootDir, 'src', 'lib', 'priceEngine.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: tmpBundle,
  });

  const engine = await import(pathToFileURL(tmpBundle).href);
  const dataTmp = path.join(os.tmpdir(), `priceprism-data-test-${process.pid}.mjs`);
  buildSync({
    entryPoints: [path.join(rootDir, 'src', 'data', 'benchmarkData.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: dataTmp,
  });
  const data = await import(pathToFileURL(dataTmp).href);

  try {
    // 1. Structural dataset schema assertions
    assert.ok(data.CITIES.length >= 85, 'Expected at least 85 benchmark cities');
    assert.ok(data.ANCHORS.length >= 44, 'Expected at least 44 verified SPD anchors');
    assert.equal(data.CATEGORIES.length, 18, 'Expected 18 perfected categories');

    const anchorCodes = new Set(data.ANCHORS.map((a) => a.code));
    for (const cat of data.CATEGORIES) {
      for (const r of cat.recipe) {
        assert.ok(anchorCodes.has(r.code), `Category ${cat.id} recipe references missing anchor ${r.code}`);
      }
      for (const code of cat.cpdCodes) {
        assert.ok(anchorCodes.has(code), `Category ${cat.id} cpdCodes references missing anchor ${code}`);
      }
    }

    for (const city of data.CITIES) {
      assert.ok(city.fxPerUsd > 0 && Number.isFinite(city.fxPerUsd), `Invalid FX for ${city.id}`);
      assert.ok(city.netHourlyWageLocal > 0, `Invalid net hourly wage for ${city.id}`);
      assert.ok(city.netMonthlyWageLocal > 0, `Invalid net monthly wage for ${city.id}`);
    }

    // 2. Verify all combinations of global engine modes produce finite outputs
    const modes = [
      { baseline: 'MEDIAN', displayMode: 'fx', displayCurrency: 'USD', alcoholMode: 'local', carMode: 'urban_otr' },
      { baseline: 'NYC', displayMode: 'work_hours', displayCurrency: 'USD', alcoholMode: 'pub', carMode: 'ex_plate' },
      { baseline: 'London', displayMode: 'local', displayCurrency: 'GBP', alcoholMode: 'local', carMode: 'urban_otr' },
    ];

    for (const settings of modes) {
      const cats = engine.computeAllCategories(settings);
      for (const cat of data.CATEGORIES) {
        const comp = cats[cat.id];
        assert.ok(comp, `Missing computed category ${cat.id}`);
        assert.ok(Number.isFinite(comp.hiLoRatio) && comp.hiLoRatio >= 1, `Invalid hiLoRatio for ${cat.id}`);

        const noGlobalStreamingCities = new Set(['Shanghai', 'Moscow', 'StPetersburg', 'Beijing', 'Chongqing', 'Shenzhen']);
        for (const city of data.CITIES) {
          const idx = comp.index[city.id];
          if (cat.id === 'C17' && noGlobalStreamingCities.has(city.id)) {
            assert.equal(idx, null, `Expected C17 Global Streaming to be null in ${city.id}`);
          } else {
            assert.ok(idx !== null && Number.isFinite(idx) && idx > 0, `Invalid index for ${cat.id} in ${city.id}`);
          }
        }
      }

      const budgets = engine.computeMonthlyBudgets(settings);
      for (const city of data.CITIES) {
        const b = budgets[city.id];
        assert.ok(b.totalTransitUsd > 0 && Number.isFinite(b.totalTransitUsd), `Invalid transit budget for ${city.id}`);
        assert.ok(b.totalCarUsd > b.totalTransitUsd || city.id === 'NYC', `Expected valid car budget for ${city.id}`);
      }

      const ratios = engine.computeStructuralRatios(settings);
      for (const city of data.CITIES) {
        for (const [k, v] of Object.entries(ratios[city.id])) {
          assert.ok(Number.isFinite(v) && v > 0, `Invalid structural ratio ${k} for ${city.id}: ${v}`);
        }
      }

      for (const persona of data.PERSONAS) {
        const scores = engine.computePersonaComposites(persona.weights, cats, settings.baseline);
        for (const city of data.CITIES) {
          assert.ok(Number.isFinite(scores[city.id]) && scores[city.id] > 0, `Invalid persona score ${persona.id}/${city.id}`);
        }
      }
    }

    // 3. Spot-check verified Dec 2026 baseline benchmarks (sanity lock against accidental typos)
    const defaultSettings = modes[0];
    const baseCats = engine.computeAllCategories(defaultSettings);
    const baseBudgets = engine.computeMonthlyBudgets(defaultSettings);

    assert.ok(['SanDiego', 'Rome'].includes(baseCats.C03.highestCity), 'San Diego (SDG&E) / Rome (ARERA) must lead Electricity (C03)');
    assert.equal(baseCats.C04.lowestCity, 'Bucharest', 'Bucharest must rank lowest in Telecom (C04) via Digi/Yoxo');
    assert.equal(baseCats.C05.highestCity, 'Zurich', 'Zurich must rank #1 in Local Groceries (C05)');
    assert.equal(baseCats.C06.highestCity, 'Shanghai', 'Shanghai must rank #1 in Western Dairy (C06)');
    assert.ok(['Seattle', 'SanFrancisco'].includes(baseCats.C07.highestCity), 'Seattle / San Francisco must lead Eating Out (C07)');
    assert.equal(baseCats.C09.highestCity, 'London', 'London must rank #1 in Public Transit (C09)');
    assert.ok(['Cairo', 'Tunis', 'Algiers', 'Tashkent'].includes(baseCats.C09.lowestCity), 'Ultra-subsidized North Africa / Central Asia transit must rank lowest in C09');
    assert.ok(['Tashkent', 'Cairo', 'Algiers', 'Tunis'].includes(baseCats.C10.lowestCity), 'Central Asia / North Africa rideshare must rank lowest in C10');
    assert.equal(baseCats.C11.highestCity, 'Singapore', 'Singapore must rank #1 in Car & Fuel (C11)');
    assert.ok(
      ['Moscow', 'StPetersburg', 'Rio'].includes(baseCats.C18.highestCity),
      'Russia parallel-import / Brazil tariff wall must lead Global Tradables (C18)'
    );
    assert.ok(Math.abs(baseBudgets.NYC.totalTransitUsd - 5333) < 5, 'NYC monthly transit budget mismatch');
    assert.ok(Math.abs(baseBudgets.Shanghai.exRentTransitUsd - 436) < 5, 'Shanghai Ex-Rent budget mismatch');
    assert.ok(baseBudgets.Zurich.transitPctOfPay < 65, 'Zurich must rank #1 most affordable vs local median net pay');
    assert.ok(baseBudgets.Melbourne.transitPctOfPay < 72, 'Melbourne must sit below 72% of local median net pay');
    assert.ok(baseBudgets.Sydney.transitPctOfPay < 80, 'Sydney must sit below 80% of local median net pay');
    assert.ok(baseBudgets.Seoul.transitPctOfPay < 85, 'Seoul must sit below 85% of local median net pay');
    assert.ok(baseBudgets.Kyiv.totalTransitUsd < 1050, 'Kyiv total monthly living cost must sit below $1,050/mo');
    assert.ok(
      baseBudgets.Singapore.totalCarUsd - baseBudgets.Singapore.totalTransitUsd > 1400,
      'Singapore COE car jump must exceed $1,400/mo'
    );
    assert.ok(['Cairo', 'Tunis', 'Algiers', 'Chongqing'].includes(baseCats.C01.lowestCity), 'Post-float North Africa / Chongqing must rank lowest in Shelter (C01)');
    assert.ok(['Cairo', 'Algiers', 'NewDelhi'].includes(baseCats.C03.lowestCity), 'Subsidized MENA/India residential electricity must rank lowest in C03');
    assert.ok(baseBudgets.NewDelhi.totalTransitUsd < 580, 'New Delhi total monthly living cost must lead lowest (<$580/mo)');
    assert.ok(baseBudgets.Chongqing.totalTransitUsd < 650, 'Chongqing total monthly living cost must sit below $650/mo');
    assert.ok(baseBudgets.Mumbai.totalTransitUsd > baseBudgets.NewDelhi.totalTransitUsd * 1.45, 'Mumbai must exceed New Delhi by >45% on shelter/power gap');
    assert.ok(baseBudgets.HongKong.totalTransitUsd > baseBudgets.Shenzhen.totalTransitUsd * 3.0, 'Hong Kong must exceed cross-border Shenzhen by >3x');
    assert.ok(baseBudgets.CapeTown.totalTransitUsd > baseBudgets.Johannesburg.totalTransitUsd * 1.15, 'Cape Town must exceed Johannesburg by >15% on semigration rent & power');
    assert.ok(baseBudgets.BuenosAires.exRentTransitUsd > baseBudgets.Santiago.exRentTransitUsd * 1.15, 'Buenos Aires post-convergence Ex-Rent must exceed Santiago by >15%');
    assert.ok(baseBudgets.Montevideo.exRentTransitUsd > 780, 'Montevideo Ex-Rent must lead Latin America (>$780/mo on 22% IVA + ANCAP/UTE)');
    assert.ok(baseBudgets.Denver.transitPctOfPay < 63, 'Denver must rank among top global affordability leaders (<63% of net pay)');
    assert.ok(baseBudgets.Houston.transitPctOfPay < 63, 'Houston must rank among top global affordability leaders (<63% of net pay)');
    assert.ok(baseBudgets.NYC.totalTransitUsd > baseBudgets.Houston.totalTransitUsd * 2.3, 'NYC must exceed Houston by >2.3x inside the same country');
    assert.ok(baseBudgets.Taipei.transitPctOfPay < 92, 'Taipei must sit below 92% of local median net pay');
    assert.ok(baseBudgets.HongKong.totalTransitUsd > 3800 && baseBudgets.HongKong.exRentTransitUsd < 800, 'Hong Kong shelter-vs-ex-rent wedge sanity check');
    assert.equal(baseCats.C15.highestCity, 'Reykjavik', 'Reykjavik must rank #1 in Alcohol & Bars (C15)');
    assert.equal(baseCats.C16.highestCity, 'Reykjavik', 'Reykjavik must rank #1 in Gym & Cinema (C16)');
    assert.ok(baseBudgets.Reykjavik.exRentTransitUsd > baseBudgets.Zurich.exRentTransitUsd, 'Reykjavik Ex-Rent must edge Zurich as #1 globally');
    assert.ok(baseBudgets.Vienna.transitPctOfPay < 63, 'Vienna must rank top-3 globally in real affordability (<63% of net pay)');
    assert.ok(baseBudgets.Oslo.transitPctOfPay < 68, 'Oslo must sit below 68% of local median net pay');
    assert.ok(baseBudgets.Munich.totalTransitUsd > baseBudgets.Berlin.totalTransitUsd * 1.2, 'Munich must exceed Berlin by >20% on shelter/services gap');
    assert.ok(baseBudgets.Toronto.totalTransitUsd > baseBudgets.Montreal.totalTransitUsd * 1.15, 'Toronto must exceed Montreal by >15% on rent & hydro gap');
    assert.ok(baseBudgets.Istanbul.transitPctOfPay > 150, 'Istanbul formal-wage squeeze must exceed 150% of net median pay');
    assert.ok(baseBudgets.AnnArbor.transitPctOfPay < 66, 'Ann Arbor must rank top-10 globally in real affordability (<66% of net pay)');
    assert.ok(baseBudgets.Chicago.totalTransitUsd > baseBudgets.AnnArbor.totalTransitUsd * 1.2, 'Chicago must exceed Ann Arbor by >20% on rent & taxes');
    assert.ok(baseBudgets.Seattle.transitPctOfPay < 62, 'Seattle must rank among top global affordability leaders (<62% of net pay via 0% WA income tax)');
    assert.ok(baseBudgets.Anchorage.transitPctOfPay < 60, 'Anchorage must lead global affordability (<60% of net pay via 0% AK income & sales tax)');
    assert.ok(baseBudgets.WashingtonDC.transitPctOfPay < baseBudgets.Philadelphia.transitPctOfPay, 'Washington DC higher net wage must outperform Philadelphia in affordability');
    assert.ok(baseBudgets.SanJuan.transitPctOfPay > 100, 'San Juan USD costs vs Caribbean median pay must exceed 100% of net pay');

    // 4. CSV export integrity
    const csv = engine.buildCsvExport(defaultSettings);
    const csvLines = csv.trim().split('\n');
    assert.equal(csvLines.length, data.ANCHORS.length + 1, 'CSV export row count mismatch');

    console.log(
      `✓ PricePrism Engine Verification Passed: ${data.CITIES.length} cities, ${data.ANCHORS.length} SPD anchors, ` +
      `${data.CATEGORIES.length} categories, ${data.PERSONAS.length} personas, 3 engine mode profiles, CSV export.`
    );
  } finally {
    fs.rmSync(dataTmp, { force: true });
  }
} finally {
  fs.rmSync(tmpBundle, { force: true });
}
