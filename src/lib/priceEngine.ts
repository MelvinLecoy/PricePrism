import {
  ANCHORS,
  ANCHOR_MAP,
  CATEGORIES,
  CITIES,
  CITY_MAP,
  type AnchorItem,
  type CategoryDef,
  type CityId,
  type CurrencyCode,
} from '../data/benchmarkData';

export type BaselineMode = 'MEDIAN' | CityId;
export type DisplayMode = 'fx' | 'work_hours' | 'local';
export type AlcoholMode = 'local' | 'pub';
export type CarMode = 'urban_otr' | 'ex_plate';

export interface EngineSettings {
  baseline: BaselineMode;
  displayMode: DisplayMode;
  displayCurrency: CurrencyCode;
  alcoholMode: AlcoholMode;
  carMode: CarMode;
}

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; perUsd: number; decimals: number }> = {
  USD: { symbol: '$', perUsd: 1.0, decimals: 2 },
  GBP: { symbol: '£', perUsd: 1 / 1.31, decimals: 2 },
  JPY: { symbol: '¥', perUsd: 160.5, decimals: 0 },
  BRL: { symbol: 'R$', perUsd: 5.68, decimals: 2 },
  AED: { symbol: 'AED ', perUsd: 3.6725, decimals: 2 },
  CNY: { symbol: '¥', perUsd: 6.67, decimals: 2 },
  SGD: { symbol: 'S$', perUsd: 1.292, decimals: 2 },
  CHF: { symbol: 'CHF ', perUsd: 0.8583, decimals: 2 },
  EUR: { symbol: '€', perUsd: 0.9224, decimals: 2 },
  KRW: { symbol: '₩', perUsd: 1321.9, decimals: 0 },
  AUD: { symbol: 'A$', perUsd: 1.5156, decimals: 2 },
  THB: { symbol: '฿', perUsd: 33.87, decimals: 2 },
  MXN: { symbol: 'MX$', perUsd: 19.84, decimals: 2 },
  RUB: { symbol: '₽', perUsd: 82.25, decimals: 0 },
  UAH: { symbol: '₴', perUsd: 45.13, decimals: 2 },
  CAD: { symbol: 'C$', perUsd: 1.431, decimals: 2 },
  HUF: { symbol: 'Ft ', perUsd: 338.24, decimals: 0 },
  RON: { symbol: 'RON ', perUsd: 4.9235, decimals: 2 },
  HKD: { symbol: 'HK$', perUsd: 7.832, decimals: 2 },
  TWD: { symbol: 'NT$', perUsd: 33.03, decimals: 0 },
  MYR: { symbol: 'RM ', perUsd: 4.145, decimals: 2 },
  IDR: { symbol: 'Rp ', perUsd: 18388, decimals: 0 },
  UZS: { symbol: 'UZS ', perUsd: 12121, decimals: 0 },
  KZT: { symbol: '₸', perUsd: 463.09, decimals: 0 },
  INR: { symbol: '₹', perUsd: 92.74, decimals: 2 },
  VND: { symbol: '₫', perUsd: 25990, decimals: 0 },
  ZAR: { symbol: 'R', perUsd: 17.44, decimals: 2 },
  ARS: { symbol: 'ARS ', perUsd: 1630, decimals: 0 },
  CLP: { symbol: 'CLP ', perUsd: 1030, decimals: 0 },
  COP: { symbol: 'COP ', perUsd: 3515, decimals: 0 },
  UYU: { symbol: '$U ', perUsd: 41.3, decimals: 0 },
  TRY: { symbol: '₺', perUsd: 51.1, decimals: 2 },
  NOK: { symbol: 'NOK ', perUsd: 9.86, decimals: 2 },
  DKK: { symbol: 'DKK ', perUsd: 6.91, decimals: 2 },
  ISK: { symbol: 'ISK ', perUsd: 126.02, decimals: 0 },
  NZD: { symbol: 'NZ$', perUsd: 1.845, decimals: 2 },
  MNT: { symbol: '₮', perUsd: 3616, decimals: 0 },
  ILS: { symbol: '₪', perUsd: 3.3, decimals: 2 },
  EGP: { symbol: 'EGP ', perUsd: 54.26, decimals: 0 },
  DZD: { symbol: 'DZD ', perUsd: 138.65, decimals: 0 },
  TND: { symbol: 'TND ', perUsd: 3.09, decimals: 2 },
  MAD: { symbol: 'MAD ', perUsd: 10.15, decimals: 2 },
};

export const CITY_IDS: CityId[] = CITIES.map((c) => c.id);

export function getAnchorLocalPrice(
  code: string,
  cityId: CityId,
  settings: Pick<EngineSettings, 'carMode'>
): number | null {
  const anchor = ANCHOR_MAP[code];
  if (!anchor) return null;
  if (code === '8D' && settings.carMode === 'ex_plate' && anchor.altPricesLocal?.[cityId] != null) {
    return anchor.altPricesLocal[cityId]!;
  }
  return anchor.pricesLocal[cityId];
}

export function localToUsd(cityId: CityId, localAmount: number | null): number | null {
  if (localAmount === null) return null;
  return localAmount / CITY_MAP[cityId].fxPerUsd;
}

export function usdToCurrency(usdAmount: number | null, currency: CurrencyCode): number | null {
  if (usdAmount === null) return null;
  return usdAmount * CURRENCY_META[currency].perUsd;
}

export function formatMoney(amount: number | null, currency: CurrencyCode, compact = false): string {
  if (amount === null || Number.isNaN(amount)) return 'N/A';
  const meta = CURRENCY_META[currency];
  if (compact && Math.abs(amount) >= 1_000_000_000) {
    const b = amount / 1_000_000_000;
    return `${meta.symbol}${b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)}B`;
  }
  if (compact && Math.abs(amount) >= 1_000_000) {
    const m = amount / 1_000_000;
    return `${meta.symbol}${m.toFixed(m >= 100 ? 0 : m >= 10 ? 1 : 2)}M`;
  }
  if (compact && Math.abs(amount) >= 10000) {
    const k = amount / 1000;
    return `${meta.symbol}${k.toFixed(k >= 100 ? 0 : 1)}k`;
  }
  const decimals = Math.abs(amount) >= 100 ? (currency === 'JPY' ? 0 : 0) : meta.decimals;
  return `${meta.symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatWorkTime(hours: number | null): string {
  if (hours === null || Number.isNaN(hours)) return 'N/A';
  if (hours < 1) {
    return `${Math.round(hours * 60)} min`;
  }
  if (hours < 24) {
    return `${hours.toFixed(1)} hrs`;
  }
  if (hours < 200) {
    return `${Math.round(hours)} hrs`;
  }
  return `${Math.round(hours).toLocaleString('en-US')} hrs`;
}

export function formatValueByMode(
  cityId: CityId,
  localAmount: number | null,
  settings: EngineSettings,
  compact = false
): string {
  if (localAmount === null) return 'Unavailable';
  if (settings.displayMode === 'local') {
    return formatMoney(localAmount, CITY_MAP[cityId].currency, compact);
  }
  if (settings.displayMode === 'work_hours') {
    const hrs = localAmount / CITY_MAP[cityId].netHourlyWageLocal;
    return formatWorkTime(hrs);
  }
  const usd = localToUsd(cityId, localAmount);
  const converted = usdToCurrency(usd, settings.displayCurrency);
  return formatMoney(converted, settings.displayCurrency, compact);
}

/**
 * Solve small linear system A x = b via Gaussian elimination with partial pivoting.
 */
function solveLinearSystem(A: number[][], b: number[]): number[] {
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
    if (pivotRow !== col) {
      [M[col], M[pivotRow]] = [M[pivotRow], M[col]];
    }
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

function median(values: number[]): number {
  if (values.length === 0) return 1;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

/**
 * Multilateral Country-Product-Dummy (CPD) log-linear regression.
 * Returns raw base-invariant parities per city (null if city has 0 observed items).
 */
export function computeCpdParities(
  codes: string[],
  settings: Pick<EngineSettings, 'carMode' | 'displayMode'>
): Record<CityId, number | null> {
  const presentCities: CityId[] = [];
  const observations: Array<{ ci: number; ji: number; logVal: number }> = [];

  for (const c of CITY_IDS) {
    const hasAny = codes.some((code) => getAnchorLocalPrice(code, c, settings) !== null);
    if (hasAny) presentCities.push(c);
  }
  const nC = presentCities.length;
  const nI = codes.length;
  if (nC === 0) {
    return Object.fromEntries(CITY_IDS.map((c) => [c, null])) as Record<CityId, number | null>;
  }

  for (let ji = 0; ji < nI; ji++) {
    const code = codes[ji];
    for (let ci = 0; ci < nC; ci++) {
      const c = presentCities[ci];
      const localVal = getAnchorLocalPrice(code, c, settings);
      if (localVal !== null && localVal > 0) {
        const val =
          settings.displayMode === 'work_hours'
            ? localVal / CITY_MAP[c].netHourlyWageLocal
            : localVal / CITY_MAP[c].fxPerUsd;
        observations.push({ ci, ji, logVal: Math.log(val) });
      }
    }
  }

  const p = nC - 1 + nI;
  const XtX: number[][] = Array.from({ length: p }, () => Array(p).fill(0));
  const Xty: number[] = Array(p).fill(0);

  for (const obs of observations) {
    const idxs: number[] = [];
    if (obs.ci > 0) idxs.push(obs.ci - 1);
    idxs.push(nC - 1 + obs.ji);
    for (const a of idxs) {
      Xty[a] += obs.logVal;
      for (const b of idxs) {
        XtX[a][b] += 1;
      }
    }
  }

  const beta = solveLinearSystem(XtX, Xty);
  const out = Object.fromEntries(CITY_IDS.map((c) => [c, null])) as Record<CityId, number | null>;
  for (let ci = 0; ci < nC; ci++) {
    const gamma = ci === 0 ? 0 : beta[ci - 1];
    out[presentCities[ci]] = Math.exp(gamma);
  }
  return out;
}

export interface ComputedCategory {
  category: CategoryDef;
  activeCodes: string[];
  basketLocal: Record<CityId, number | null>;
  basketUsd: Record<CityId, number | null>;
  basketHours: Record<CityId, number | null>;
  index: Record<CityId, number | null>; // Rebased to settings.baseline = 100
  meanUsd: number;
  medianUsd: number;
  hiLoRatio: number;
  highestCity: CityId;
  lowestCity: CityId;
}

export function getEffectiveCategoryRecipe(
  cat: CategoryDef,
  alcoholMode: AlcoholMode
): { recipe: Array<{ qty: number; code: string }>; cpdCodes: string[] } {
  if (cat.id === 'C15' && alcoholMode === 'pub') {
    return {
      recipe: [
        { qty: 4, code: '11A' },
        { qty: 4, code: '11B_pub' },
      ],
      cpdCodes: ['11A', '11B_pub'],
    };
  }
  return { recipe: cat.recipe, cpdCodes: cat.cpdCodes };
}

export function computeAllCategories(settings: EngineSettings): Record<string, ComputedCategory> {
  const result: Record<string, ComputedCategory> = {};

  for (const cat of CATEGORIES) {
    const { recipe, cpdCodes } = getEffectiveCategoryRecipe(cat, settings.alcoholMode);
    const basketLocal = {} as Record<CityId, number | null>;
    const basketUsd = {} as Record<CityId, number | null>;
    const basketHours = {} as Record<CityId, number | null>;

    for (const c of CITY_IDS) {
      let sum = 0;
      let missing = false;
      // Missing-safe display fallback for C08 when Starbucks does not operate (e.g., Kyiv -> 1x indie latte)
      if (cat.id === 'C08' && getAnchorLocalPrice('6D_sbux', c, settings) === null) {
        const indie = getAnchorLocalPrice('6D_indie', c, settings);
        if (indie === null) {
          missing = true;
        } else {
          sum = indie;
        }
      } else {
        for (const item of recipe) {
          const p = getAnchorLocalPrice(item.code, c, settings);
          if (p === null) {
            missing = true;
            break;
          }
          sum += item.qty * p;
        }
      }
      basketLocal[c] = missing ? null : sum;
      basketUsd[c] = missing ? null : sum / CITY_MAP[c].fxPerUsd;
      basketHours[c] = missing ? null : sum / CITY_MAP[c].netHourlyWageLocal;
    }

    // Raw parity before rebasing
    let rawScore: Record<CityId, number | null>;
    if (cat.method === 'CPD') {
      rawScore = computeCpdParities(cpdCodes, settings);
    } else {
      rawScore = {} as Record<CityId, number | null>;
      for (const c of CITY_IDS) {
        rawScore[c] = settings.displayMode === 'work_hours' ? basketHours[c] : basketUsd[c];
      }
    }

    const validRaw = CITY_IDS.map((c) => rawScore[c]).filter((v): v is number => v !== null);
    const baseVal =
      settings.baseline === 'MEDIAN'
        ? median(validRaw)
        : (rawScore[settings.baseline] ?? median(validRaw));

    const index = {} as Record<CityId, number | null>;
    for (const c of CITY_IDS) {
      index[c] = rawScore[c] === null ? null : (rawScore[c]! / baseVal) * 100;
    }

    const validUsdPairs = CITY_IDS.filter((c) => basketUsd[c] !== null).map((c) => ({
      city: c,
      val: basketUsd[c]!,
    }));
    const usdVals = validUsdPairs.map((x) => x.val);
    const meanUsd = usdVals.reduce((a, b) => a + b, 0) / Math.max(1, usdVals.length);
    const medianUsd = median(usdVals);

    const validIdxPairs = CITY_IDS.filter((c) => index[c] !== null).map((c) => ({
      city: c,
      val: index[c]!,
    }));
    const sorted = [...validIdxPairs].sort((a, b) => a.val - b.val);
    const lowestCity = sorted[0]?.city ?? 'Rio';
    const highestCity = sorted[sorted.length - 1]?.city ?? 'NYC';
    const hiLoRatio = sorted.length > 1 ? sorted[sorted.length - 1].val / sorted[0].val : 1;

    result[cat.id] = {
      category: cat,
      activeCodes: cpdCodes,
      basketLocal,
      basketUsd,
      basketHours,
      index,
      meanUsd,
      medianUsd,
      hiLoRatio,
      highestCity,
      lowestCity,
    };
  }

  return result;
}

export interface StructuralRatios {
  rideshareToTransit: number;
  passBreakeven: number;
  eatOutPremium: number;
  balassaSamuelsonPct: number;
  serviceInequalityDentalCut: number;
  centralityGradient: number;
  hrsCore1BR: number;
  hrsIphone: number;
  hrsCorolla: number;
  minsQuickLunch: number;
}

export function computeStructuralRatios(
  settings: Pick<EngineSettings, 'carMode'>
): Record<CityId, StructuralRatios> {
  const out = {} as Record<CityId, StructuralRatios>;
  for (const c of CITY_IDS) {
    const p = (code: string) => getAnchorLocalPrice(code, c, settings) ?? 0;
    const w = CITY_MAP[c].netHourlyWageLocal;
    const homeMeal = 0.25 * p('4B') + 0.15 * p('4C') + (2 / 12) * p('4A') + 0.25 * p('4D');
    out[c] = {
      rideshareToTransit: p('8A') / p('7A'),
      passBreakeven: p('7B') / p('7A'),
      eatOutPremium: p('6C') / homeMeal,
      balassaSamuelsonPct: ((p('9A') + p('9B')) / p('13A')) * 100,
      serviceInequalityDentalCut: p('10B') / p('9A'),
      centralityGradient: p('1A_sqm') / p('1B_sqm'),
      hrsCore1BR: p('1A_unit') / w,
      hrsIphone: p('13A') / w,
      hrsCorolla: p('8D') / w,
      minsQuickLunch: (p('6A') / w) * 60,
    };
  }
  return out;
}

export interface MonthlyBudgetBreakdown {
  cityId: CityId;
  shelterUsd: number; // Standardized 50m² Zone A
  utilitiesTelecomUsd: number;
  foodDiningUsd: number;
  mobilityTransitUsd: number;
  mobilityCarUsd: number;
  servicesHealthUsd: number;
  lifestyleTradablesUsd: number;
  exRentTransitUsd: number;
  exRentCarUsd: number;
  totalTransitUsd: number;
  totalCarUsd: number;
  netMonthlyPayUsd: number;
  transitPctOfPay: number;
  carPctOfPay: number;
  exRentPctOfPay: number;
}

export function computeMonthlyBudgets(
  settings: Pick<EngineSettings, 'carMode' | 'alcoholMode'>
): Record<CityId, MonthlyBudgetBreakdown> {
  const out = {} as Record<CityId, MonthlyBudgetBreakdown>;
  for (const c of CITY_IDS) {
    const u = (code: string) => {
      const local = getAnchorLocalPrice(code, c, settings);
      return local === null ? 0 : local / CITY_MAP[c].fxPerUsd;
    };
    const alcCode = settings.alcoholMode === 'pub' ? '11B_pub' : '11B_local';
    const streamUsd = getAnchorLocalPrice('12C_nflx', c, settings) !== null
      ? u('12C_nflx') + u('12C_spot')
      : 6.0; // Domestic streaming eq. where Netflix/Spotify unavailable (Shanghai iQIYI+QQ / Russia Yandex Plus)
    const latteUsd = getAnchorLocalPrice('6D_sbux', c, settings) !== null
      ? 0.5 * (u('6D_sbux') + u('6D_indie'))
      : u('6D_indie');

    const shelterUsd = 50 * u('1A_sqm');
    const utilitiesTelecomUsd = 250 * u('3A') + u('3B') + u('3C');
    const foodDiningUsd =
      4.33 * (u('4A') + u('4B') + u('4C') + u('4D')) +
      1.5 * (u('5A') + u('5B')) +
      10 * u('6A') +
      2 * u('6B') +
      4 * u('6C') +
      8 * latteUsd;
    const mobilityTransitUsd = u('7B') + 2 * 0.5 * (u('8A') + u('8B'));
    const mobilityCarUsd = u('8D') / 120 + 80 * u('8C');
    const servicesHealthUsd = u('9A') + 2 * u('9B') + (u('10A') + u('10B')) / 12;
    const lifestyleTradablesUsd =
      4 * u('11A') +
      4 * u(alcCode) +
      u('12A') +
      2 * u('12B') +
      streamUsd +
      u('13A') / 36 +
      u('13B') / 12;

    const exRentTransitUsd =
      utilitiesTelecomUsd + foodDiningUsd + mobilityTransitUsd + servicesHealthUsd + lifestyleTradablesUsd;
    const exRentCarUsd =
      utilitiesTelecomUsd + foodDiningUsd + mobilityCarUsd + servicesHealthUsd + lifestyleTradablesUsd;
    const totalTransitUsd = shelterUsd + exRentTransitUsd;
    const totalCarUsd = shelterUsd + exRentCarUsd;
    const netMonthlyPayUsd = CITY_MAP[c].netMonthlyWageLocal / CITY_MAP[c].fxPerUsd;

    out[c] = {
      cityId: c,
      shelterUsd,
      utilitiesTelecomUsd,
      foodDiningUsd,
      mobilityTransitUsd,
      mobilityCarUsd,
      servicesHealthUsd,
      lifestyleTradablesUsd,
      exRentTransitUsd,
      exRentCarUsd,
      totalTransitUsd,
      totalCarUsd,
      netMonthlyPayUsd,
      transitPctOfPay: (totalTransitUsd / netMonthlyPayUsd) * 100,
      carPctOfPay: (totalCarUsd / netMonthlyPayUsd) * 100,
      exRentPctOfPay: (exRentTransitUsd / netMonthlyPayUsd) * 100,
    };
  }
  return out;
}

/**
 * Compute Persona Composite Index across all 7 cities using weighted geometric mean
 * of active category indices, skipping unavailable categories (e.g., C17 in Shanghai) cleanly.
 */
export function computePersonaComposites(
  weights: Record<string, number>,
  computedCats: Record<string, ComputedCategory>,
  baseline: BaselineMode
): Record<CityId, number> {
  const raw = {} as Record<CityId, number>;
  for (const c of CITY_IDS) {
    let wSum = 0;
    let logSum = 0;
    for (const [catId, w] of Object.entries(weights)) {
      if (w <= 0) continue;
      const val = computedCats[catId]?.index[c];
      if (val !== null && val !== undefined && val > 0) {
        wSum += w;
        logSum += w * Math.log(val);
      }
    }
    raw[c] = wSum > 0 ? Math.exp(logSum / wSum) : 100;
  }

  const baseVal = baseline === 'MEDIAN' ? median(Object.values(raw)) : raw[baseline];
  const out = {} as Record<CityId, number>;
  for (const c of CITY_IDS) {
    out[c] = (raw[c] / baseVal) * 100;
  }
  return out;
}

export function buildCsvExport(settings: EngineSettings): string {
  const headers = [
    'Code',
    'Category',
    'Anchor Name',
    'Unit',
    'Spatial Tier',
    'Confidence',
    'Driver',
    ...CITY_IDS.flatMap((c) => [`${c}_Local_${CITY_MAP[c].currency}`, `${c}_USD`]),
    'Source Summary',
  ];
  const escape = (v: string | number | null) => {
    if (v === null) return 'Unavailable';
    const s = String(v);
    return s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = ANCHORS.map((a: AnchorItem) => {
    const vals = CITY_IDS.flatMap((c) => {
      const loc = getAnchorLocalPrice(a.code, c, settings);
      const usd = localToUsd(c, loc);
      return [loc !== null ? loc.toFixed(2) : 'Unavailable', usd !== null ? usd.toFixed(2) : 'Unavailable'];
    });
    return [
      a.code,
      a.categoryId,
      a.name,
      a.unit,
      a.spatialTier,
      a.confidence,
      a.driver,
      ...vals,
      a.sourceSummary,
    ]
      .map(escape)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}
