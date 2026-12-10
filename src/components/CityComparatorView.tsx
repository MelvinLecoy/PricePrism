import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Calculator, Sparkles } from 'lucide-react';
import {
  ANCHORS,
  CATEGORIES,
  CITIES,
  CITY_MAP,
  PERSONAS,
  type CityId,
} from '../data/benchmarkData';
import {
  computeAllCategories,
  computePersonaComposites,
  formatMoney,
  formatValueByMode,
  formatWorkTime,
  getAnchorLocalPrice,
  localToUsd,
  usdToCurrency,
  type ComputedCategory,
  type EngineSettings,
} from '../lib/priceEngine';

interface CityComparatorViewProps {
  settings: EngineSettings;
  computedCats: Record<string, ComputedCategory>;
}

const INTERESTING_PAIRS: Array<{ a: CityId; b: CityId; label: string }> = [
  { a: 'CapeTown', b: 'Johannesburg', label: 'Cape Town vs. Joburg' },
  { a: 'BuenosAires', b: 'Santiago', label: 'Buenos Aires vs. Santiago' },
  { a: 'Mumbai', b: 'NewDelhi', label: 'Mumbai vs. New Delhi' },
  { a: 'HongKong', b: 'Shenzhen', label: 'Hong Kong vs. Shenzhen' },
  { a: 'Almaty', b: 'Tashkent', label: 'Almaty vs. Tashkent' },
  { a: 'HoChiMinhCity', b: 'Hanoi', label: 'HCMC vs. Hanoi' },
  { a: 'NYC', b: 'SanFrancisco', label: 'NYC vs. San Francisco' },
  { a: 'Zurich', b: 'Budapest', label: 'Zurich vs. Budapest' },
];

export const CityComparatorView: React.FC<CityComparatorViewProps> = ({
  settings,
  computedCats,
}) => {
  const [cityA, setCityA] = useState<CityId>('NYC');
  const [cityB, setCityB] = useState<CityId>('Singapore');
  const [personaId, setPersonaId] = useState<string>('transit_single');
  const [netAnnualA, setNetAnnualA] = useState<number>(80000);

  const metaA = CITY_MAP[cityA];
  const metaB = CITY_MAP[cityB];
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];

  // Rebase categories relative to City A = 100 for exact head-to-head comparison
  const catsRebasedA = useMemo(() => {
    return computeAllCategories({
      ...settings,
      baseline: cityA,
      alcoholMode: persona.usesPubAlcohol ? 'pub' : settings.alcoholMode,
    });
  }, [settings, cityA, persona.usesPubAlcohol]);

  const personaScores = useMemo(() => {
    return computePersonaComposites(persona.weights, catsRebasedA, cityA);
  }, [persona.weights, catsRebasedA, cityA]);

  const ratioBtoA = personaScores[cityB] / 100; // e.g., 0.656 means City B costs 65.6% of City A
  const netAnnualAUsd = netAnnualA / metaA.fxPerUsd;
  const equivAnnualBUsd = netAnnualAUsd * ratioBtoA;
  const equivAnnualBLocal = equivAnnualBUsd * metaB.fxPerUsd;

  return (
    <div className="space-y-6">
      {/* City Pair Picker & Quick Presets */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-editorial text-3xl text-[#111827]">
              Head-to-Head City Comparator &amp; Salary Equivalence
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Compare any two benchmark cities across all 18 perfected categories and all 44 verified raw anchors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={cityA}
              onChange={(e) => setCityA(e.target.value as CityId)}
              className="rounded-xl border border-[#D1D5DB] bg-[#FAF9F6] px-3.5 py-2 text-sm font-bold text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  Base: {c.name} ({c.currency})
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setCityA(cityB);
                setCityB(cityA);
              }}
              title="Swap cities"
              className="cursor-pointer rounded-xl border border-[#E5E7EB] bg-white p-2 text-[#374151] transition hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <select
              value={cityB}
              onChange={(e) => setCityB(e.target.value as CityId)}
              className="rounded-xl border border-[#D1D5DB] bg-[#FAF9F6] px-3.5 py-2 text-sm font-bold text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  Target: {c.name} ({c.currency})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
            High-Contrast Pairs:
          </span>
          {INTERESTING_PAIRS.map((pair) => (
            <button
              key={pair.label}
              onClick={() => {
                setCityA(pair.a);
                setCityB(pair.b);
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                cityA === pair.a && cityB === pair.b
                  ? 'bg-[#111827] text-white'
                  : 'border border-[#E5E7EB] bg-[#FAF9F6] text-[#374151] hover:border-[#9CA3AF]'
              }`}
            >
              {pair.label}
            </button>
          ))}
        </div>
      </section>

      {/* Relocation Salary Equivalence Calculator */}
      <section className="rounded-2xl border border-[#0F766E]/30 bg-gradient-to-br from-white to-[#F0FDFA]/60 p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-sm font-bold text-[#0F766E]">
          <Calculator className="h-4 w-4" />
          Purchasing-Power Relocation Equivalence Calculator
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#374151]">
                Your Annual Net (Take-Home) Pay in {metaA.name} ({metaA.currency})
              </label>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-sm font-bold text-[#6B7280]">{metaA.currencySymbol}</span>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={netAnnualA}
                  onChange={(e) => setNetAnnualA(Math.max(0, Number(e.target.value)))}
                  className="font-mono-num w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-base font-bold text-[#111827] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div className="mt-1 text-[11px] text-[#6B7280]">
                ≈ {formatMoney(netAnnualAUsd, 'USD')} USD/yr (Local median net: {formatMoney(metaA.netMonthlyWageLocal * 12, metaA.currency)}/yr)
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#374151]">Lifestyle Persona Basket</label>
              <div className="flex flex-wrap gap-1.5">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersonaId(p.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      personaId === p.id
                        ? 'bg-[#0F766E] text-white'
                        : 'border border-[#D1D5DB] bg-white text-[#374151] hover:border-[#0F766E]'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#CCFBF1] bg-white p-5 lg:col-span-7">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Equivalent Net Income Needed in {metaB.name} ({persona.name})
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="font-mono-num text-3xl font-bold text-[#111827]">
                {formatMoney(equivAnnualBLocal, metaB.currency)}
                <span className="text-sm font-normal text-[#6B7280]"> / yr</span>
              </span>
              <span className="font-mono-num text-base font-semibold text-[#0F766E]">
                ({formatMoney(equivAnnualBUsd, 'USD')} USD)
              </span>
            </div>
            <p className="mt-2 text-sm text-[#374151]">
              Under a <strong>{persona.name}</strong> basket, <strong>{metaB.name}</strong> is{' '}
              <strong className={ratioBtoA <= 1 ? 'text-[#0F766E]' : 'text-[#BE123C]'}>
                {ratioBtoA <= 1
                  ? `${((1 - ratioBtoA) * 100).toFixed(1)}% cheaper`
                  : `${((ratioBtoA - 1) * 100).toFixed(1)}% more expensive`}
              </strong>{' '}
              than {metaA.name} overall — though individual categories diverge dramatically below.
            </p>
          </div>
        </div>
      </section>

      {/* 18-Category Head-to-Head Delta Bars */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <h3 className="font-editorial text-2xl text-[#111827]">
          Category-by-Category Delta: {metaB.name} relative to {metaA.name} (= 100)
        </h3>
        <p className="mb-4 text-xs text-[#6B7280]">
          Green bars show categories where {metaB.shortName} is cheaper than {metaA.shortName}; red bars show where {metaB.shortName} is pricier.
        </p>

        <div className="divide-y divide-[#F3F4F6]">
          {CATEGORIES.map((cat) => {
            const comp = catsRebasedA[cat.id];
            const idxB = comp.index[cityB];
            const locA = comp.basketLocal[cityA];
            const locB = comp.basketLocal[cityB];
            const pctDiff = idxB !== null ? idxB - 100 : null;

            const centerPct = 44;
            let leftPct = centerPct;
            let widthPct = 0;
            if (idxB !== null) {
              if (idxB < 100) {
                widthPct = Math.min(centerPct, ((100 - idxB) / 100) * centerPct);
                leftPct = centerPct - widthPct;
              } else {
                const ratio = Math.log(Math.min(idxB, 550) / 100) / Math.log(5.5);
                widthPct = Math.min(100 - centerPct, ratio * (100 - centerPct));
              }
            }

            return (
              <div key={cat.id} className="grid grid-cols-12 items-center gap-3 py-2.5 text-xs">
                <div className="col-span-12 sm:col-span-3">
                  <div className="font-semibold text-[#111827]">{cat.shortName}</div>
                  <div className="text-[10px] text-[#6B7280]">{cat.basketUnit}</div>
                </div>
                <div className="col-span-6 text-right font-mono-num text-[#4B5563] sm:col-span-2">
                  {locA !== null ? formatValueByMode(cityA, locA, settings) : 'N/A'}
                </div>
                <div className="col-span-12 sm:col-span-4">
                  {idxB !== null ? (
                    <div className="relative h-5 w-full overflow-hidden rounded bg-[#F5F4F0]">
                      <div
                        className="absolute top-0 bottom-0 z-10 w-[1.5px] bg-[#6B7280]"
                        style={{ left: `${centerPct}%` }}
                      />
                      <div
                        className={`absolute top-1 bottom-1 rounded-xs ${
                          idxB >= 100 ? 'bg-[#E11D48]/80' : 'bg-[#0F766E]/80'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 1.5)}%` }}
                      />
                    </div>
                  ) : (
                    <div className="rounded bg-[#F3F4F6] py-0.5 text-center text-[10px] italic text-[#9CA3AF]">
                      Unavailable in {metaB.shortName}
                    </div>
                  )}
                </div>
                <div className="col-span-6 flex items-center justify-end gap-3 font-mono-num sm:col-span-3">
                  <span className="font-bold text-[#111827]">
                    {locB !== null ? formatValueByMode(cityB, locB, settings) : 'N/A'}
                  </span>
                  <span
                    className={`w-14 text-right font-bold ${
                      pctDiff === null
                        ? 'text-[#9CA3AF]'
                        : pctDiff > 3
                          ? 'text-[#BE123C]'
                          : pctDiff < -3
                            ? 'text-[#0F766E]'
                            : 'text-[#4B5563]'
                    }`}
                  >
                    {pctDiff === null ? 'N/A' : pctDiff >= 0 ? `+${pctDiff.toFixed(0)}%` : `${pctDiff.toFixed(0)}%`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complete 44-Item Side-by-Side Raw Delta Table */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <h3 className="font-editorial text-2xl text-[#111827]">
          All 44 Verified Raw Anchors: {metaA.shortName} vs. {metaB.shortName}
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                <th className="py-2 pr-3">Anchor Item</th>
                <th className="py-2 px-3 text-right">
                  {metaA.shortName} ({settings.displayMode === 'work_hours' ? 'Work-Time / Local' : `Local / ${settings.displayCurrency}`})
                </th>
                <th className="py-2 px-3 text-right">
                  {metaB.shortName} ({settings.displayMode === 'work_hours' ? 'Work-Time / Local' : `Local / ${settings.displayCurrency}`})
                </th>
                <th className="py-2 pl-3 text-right">{metaB.shortName} vs. {metaA.shortName}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {ANCHORS.map((a) => {
                const locA = getAnchorLocalPrice(a.code, cityA, settings);
                const locB = getAnchorLocalPrice(a.code, cityB, settings);
                const usdA = localToUsd(cityA, locA);
                const usdB = localToUsd(cityB, locB);
                const hrsA = locA !== null ? locA / metaA.netHourlyWageLocal : null;
                const hrsB = locB !== null ? locB / metaB.netHourlyWageLocal : null;
                const diff =
                  settings.displayMode === 'work_hours'
                    ? hrsA && hrsB
                      ? ((hrsB / hrsA) - 1) * 100
                      : null
                    : usdA && usdB
                      ? ((usdB / usdA) - 1) * 100
                      : null;
                return (
                  <tr key={a.code} className="hover:bg-[#FAF9F6]">
                    <td className="py-2 pr-3">
                      <span className="font-mono-num mr-1.5 text-[10px] text-[#9CA3AF]">{a.code}</span>
                      <span className="font-medium text-[#111827]">{a.name}</span>
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {settings.displayMode === 'work_hours' ? (
                        <>
                          <span className="font-semibold text-[#111827]">
                            {hrsA !== null ? formatWorkTime(hrsA) : 'N/A'}
                          </span>
                          {locA !== null && (
                            <span className="ml-1.5 text-[#6B7280]">({formatMoney(locA, metaA.currency)})</span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-[#111827]">
                            {locA !== null ? formatMoney(locA, metaA.currency) : 'N/A'}
                          </span>
                          {usdA !== null && metaA.currency !== settings.displayCurrency && (
                            <span className="ml-1.5 text-[#6B7280]">
                              ({formatMoney(usdToCurrency(usdA, settings.displayCurrency), settings.displayCurrency)})
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {settings.displayMode === 'work_hours' ? (
                        <>
                          <span className="font-semibold text-[#111827]">
                            {hrsB !== null ? formatWorkTime(hrsB) : 'N/A'}
                          </span>
                          {locB !== null && (
                            <span className="ml-1.5 text-[#6B7280]">({formatMoney(locB, metaB.currency)})</span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-[#111827]">
                            {locB !== null ? formatMoney(locB, metaB.currency) : 'N/A'}
                          </span>
                          {usdB !== null && metaB.currency !== settings.displayCurrency && (
                            <span className="ml-1.5 text-[#6B7280]">
                              ({formatMoney(usdToCurrency(usdB, settings.displayCurrency), settings.displayCurrency)})
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td
                      className={`py-2 pl-3 text-right font-mono-num font-bold ${
                        diff === null
                          ? 'text-[#9CA3AF]'
                          : diff > 3
                            ? 'text-[#BE123C]'
                            : diff < -3
                              ? 'text-[#0F766E]'
                              : 'text-[#4B5563]'
                      }`}
                    >
                      {diff === null ? 'N/A' : diff >= 0 ? `+${diff.toFixed(0)}%` : `${diff.toFixed(0)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
