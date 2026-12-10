import React, { useMemo, useState } from 'react';
import { Car, RotateCcw, SlidersHorizontal, Train } from 'lucide-react';
import {
  CATEGORIES,
  CITIES,
  CITY_MAP,
  PERSONAS,
  REGION_FILTERS,
  matchesRegionFilter,
  type CityId,
  type RegionFilterId,
} from '../data/benchmarkData';
import {
  computeAllCategories,
  computePersonaComposites,
  formatMoney,
  usdToCurrency,
  type ComputedCategory,
  type EngineSettings,
  type MonthlyBudgetBreakdown,
} from '../lib/priceEngine';

interface BudgetPersonaViewProps {
  settings: EngineSettings;
  computedCats: Record<string, ComputedCategory>;
  budgets: Record<CityId, MonthlyBudgetBreakdown>;
  onSelectCity: (cityId: CityId) => void;
}

export const BudgetPersonaView: React.FC<BudgetPersonaViewProps> = ({
  settings,
  budgets,
  onSelectCity,
}) => {
  const [mobilityMode, setMobilityMode] = useState<'transit' | 'car'>('transit');
  const [includeRent, setIncludeRent] = useState<boolean>(true);
  const [regionFilter, setRegionFilter] = useState<RegionFilterId>('ALL');
  const [activePersonaId, setActivePersonaId] = useState<string>('transit_single');
  const [customWeights, setCustomWeights] = useState<Record<string, number>>(
    () => ({ ...PERSONAS[0].weights })
  );

  const visibleCities = useMemo(
    () => CITIES.filter((c) => matchesRegionFilter(c.region, regionFilter)),
    [regionFilter]
  );

  const activePersona = PERSONAS.find((p) => p.id === activePersonaId) ?? PERSONAS[0];

  const personaCats = useMemo(() => {
    return computeAllCategories({
      ...settings,
      alcoholMode: activePersona.usesPubAlcohol ? 'pub' : settings.alcoholMode,
    });
  }, [settings, activePersona.usesPubAlcohol]);

  const compositeScores = useMemo(() => {
    return computePersonaComposites(customWeights, personaCats, settings.baseline);
  }, [customWeights, personaCats, settings.baseline]);

  const sortedComposites = useMemo(() => {
    return [...visibleCities]
      .map((city) => ({ city, score: compositeScores[city.id] }))
      .sort((a, b) => b.score - a.score);
  }, [visibleCities, compositeScores]);

  const totalWeight = Object.values(customWeights).reduce((a, b) => a + b, 0);

  // Stacked monthly budget sorting
  const sortedBudgets = useMemo(() => {
    return [...visibleCities]
      .map((city) => {
        const b = budgets[city.id];
        const total = includeRent
          ? mobilityMode === 'transit'
            ? b.totalTransitUsd
            : b.totalCarUsd
          : mobilityMode === 'transit'
            ? b.exRentTransitUsd
            : b.exRentCarUsd;
        return { city, b, total };
      })
      .sort((a, b) => b.total - a.total);
  }, [visibleCities, budgets, mobilityMode, includeRent]);

  const maxBudgetVal = Math.max(
    ...sortedBudgets.map((x) => Math.max(x.total, x.b.netMonthlyPayUsd))
  );

  const handleSelectPersona = (id: string) => {
    const p = PERSONAS.find((x) => x.id === id);
    if (!p) return;
    setActivePersonaId(id);
    setCustomWeights({ ...p.weights });
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Concrete Identical Monthly Living Cost */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-editorial text-3xl text-[#111827]">
              Identical Physical Monthly Living Cost vs. Local Median Net Pay
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-[#4B5563]">
              Real monthly cash required to live the exact same lifestyle across all {CITIES.length} cities (50 m² Zone A apartment +
              250 kWh + digital SIM &amp; fiber + groceries + 16 dining-out meals + 8 lattes + mobility + 1 haircut + 2h
              cleaning + routine healthcare + local alcohol + 24h gym + cinema + streaming + amortized tech).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-1 text-xs font-semibold">
              <button
                onClick={() => setMobilityMode('transit')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                  mobilityMode === 'transit' ? 'bg-[#111827] text-white' : 'text-[#4B5563]'
                }`}
              >
                <Train className="h-3.5 w-3.5" /> Transit-First
              </button>
              <button
                onClick={() => setMobilityMode('car')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                  mobilityMode === 'car' ? 'bg-[#111827] text-white' : 'text-[#4B5563]'
                }`}
              >
                <Car className="h-3.5 w-3.5" /> Car-Owning
              </button>
            </div>

            <button
              onClick={() => setIncludeRent((v) => !v)}
              className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                includeRent
                  ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E]'
                  : 'border-[#E5E7EB] bg-white text-[#4B5563]'
              }`}
            >
              {includeRent ? 'Including 50 m² Core Rent' : 'Ex-Rent Only'}
            </button>
          </div>
        </div>

        {/* Region Filter Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
            Region:
          </span>
          {REGION_FILTERS.map((rf) => {
            const active = regionFilter === rf.id;
            return (
              <button
                key={rf.id}
                onClick={() => setRegionFilter(rf.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#0F766E] text-white'
                    : 'border border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#0F766E]'
                }`}
              >
                {rf.label}
              </button>
            );
          })}
        </div>

        {/* Stacked Legend */}
        <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#4B5563]">
          {includeRent && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A8A]" /> 50 m² Core Rent
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F766E]" /> Food &amp; Dining
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" /> Mobility ({mobilityMode === 'transit' ? 'Transit+Rides' : 'Car+Fuel'})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#7C3AED]" /> Utilities, Services &amp; Lifestyle
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827]">
            <span className="inline-block h-3.5 w-[2.5px] bg-[#111827]" /> Local Median Net Monthly Pay
          </span>
        </div>

        {/* Stacked Bars */}
        <div className="mt-5 space-y-4">
          {sortedBudgets.map(({ city, b, total }) => {
            const mobVal = mobilityMode === 'transit' ? b.mobilityTransitUsd : b.mobilityCarUsd;
            const otherVal = b.utilitiesTelecomUsd + b.servicesHealthUsd + b.lifestyleTradablesUsd;
            const pctPay = (total / b.netMonthlyPayUsd) * 100;
            const segW = (v: number) => `${(v / maxBudgetVal) * 100}%`;
            const payMarkerPct = Math.min(99, (b.netMonthlyPayUsd / maxBudgetVal) * 100);

            return (
              <div
                key={city.id}
                onClick={() => onSelectCity(city.id)}
                className="cursor-pointer rounded-xl border border-[#F3F4F6] p-3 transition hover:border-[#D1D5DB] hover:bg-[#FAF9F6]"
              >
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: city.color }} />
                    <span className="text-sm font-bold text-[#111827]">{city.name}</span>
                    {mobilityMode === 'car' && city.id === 'Singapore' && (
                      <span className="rounded-full bg-[#FFE4E6] px-2 py-0.5 text-[10px] font-semibold text-[#BE123C]">
                        +{formatMoney(usdToCurrency(b.mobilityCarUsd - b.mobilityTransitUsd, settings.displayCurrency), settings.displayCurrency)}/mo COE car shock
                      </span>
                    )}
                    {!includeRent && city.id === sortedBudgets[sortedBudgets.length - 1]?.city.id && (
                      <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#047857]">
                        Lowest Ex-Rent ({formatMoney(usdToCurrency(total, settings.displayCurrency), settings.displayCurrency)}/mo)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 font-mono-num">
                    <span className="text-sm font-bold text-[#111827]">
                      {formatMoney(usdToCurrency(total, settings.displayCurrency), settings.displayCurrency)}/mo
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        pctPay <= 100
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : pctPay <= 130
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#FFE4E6] text-[#BE123C]'
                      }`}
                    >
                      {pctPay.toFixed(0)}% of net pay
                    </span>
                  </div>
                </div>

                <div className="relative h-7 w-full rounded-md bg-[#F3F4F6]">
                  <div className="flex h-full overflow-hidden rounded-md">
                    {includeRent && (
                      <div
                        className="h-full bg-[#1E3A8A]/85 transition-all duration-300"
                        style={{ width: segW(b.shelterUsd) }}
                        title={`50 m² Core Rent: ${formatMoney(b.shelterUsd, 'USD')}`}
                      />
                    )}
                    <div
                      className="h-full bg-[#0F766E]/85 transition-all duration-300"
                      style={{ width: segW(b.foodDiningUsd) }}
                      title={`Food & Dining: ${formatMoney(b.foodDiningUsd, 'USD')}`}
                    />
                    <div
                      className="h-full bg-[#D97706]/85 transition-all duration-300"
                      style={{ width: segW(mobVal) }}
                      title={`Mobility: ${formatMoney(mobVal, 'USD')}`}
                    />
                    <div
                      className="h-full bg-[#7C3AED]/75 transition-all duration-300"
                      style={{ width: segW(otherVal) }}
                      title={`Utilities, Services & Lifestyle: ${formatMoney(otherVal, 'USD')}`}
                    />
                  </div>
                  {/* Local Median Net Monthly Pay Marker */}
                  <div
                    className="absolute -top-1 -bottom-1 z-10 w-[2.5px] bg-[#111827]"
                    style={{ left: `${payMarkerPct}%` }}
                    title={`Local Median Net Pay: ${formatMoney(b.netMonthlyPayUsd, 'USD')}/mo`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Interactive Live Persona Weight Builder */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Interactive Composite Weight Studio
            </div>
            <h3 className="font-editorial text-3xl text-[#111827]">
              Watch rankings change live as you edit spending weights
            </h3>
          </div>
          <button
            onClick={() => handleSelectPersona(activePersonaId)}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#374151] hover:border-[#9CA3AF]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Preset
          </button>
        </div>

        {/* Preset Switcher */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {PERSONAS.map((p) => {
            const active = activePersonaId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => handleSelectPersona(p.id)}
                className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E]/5 ring-1 ring-[#0F766E]'
                    : 'border-[#E5E7EB] bg-[#FAF9F6] hover:border-[#9CA3AF]'
                }`}
              >
                <div className="text-sm font-bold text-[#111827]">{p.name}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#6B7280]">{p.tagline}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Live Ranked Output */}
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-5 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#374151]">
                Live Persona Composite Ranking
              </span>
              <span className="font-mono-num text-xs text-[#6B7280]">
                Base: {settings.baseline === 'MEDIAN' ? `${CITIES.length}-City Median = 100` : `${CITY_MAP[settings.baseline].shortName} = 100`}
              </span>
            </div>

            <div className="space-y-3">
              {sortedComposites.map(({ city, score }, i) => {
                const maxS = sortedComposites[0]?.score || 100;
                return (
                  <div key={city.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-[#111827]">
                        <span className="font-mono-num w-4 text-[#9CA3AF]">#{i + 1}</span>
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: city.color }} />
                        {city.name}
                      </span>
                      <span className="font-mono-num text-sm font-bold text-[#111827]">
                        {score.toFixed(1)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${(score / maxS) * 100}%`,
                          backgroundColor: city.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 18 Interactive Category Sliders */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#374151]">
                Drag any sub-category slider (auto-normalized across active weights)
              </span>
              <span className="font-mono-num rounded bg-[#F3F4F6] px-2 py-0.5 font-semibold text-[#111827]">
                Weight Sum: {totalWeight} pts
              </span>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {CATEGORIES.map((cat) => {
                const w = customWeights[cat.id] ?? 0;
                const sharePct = totalWeight > 0 ? (w / totalWeight) * 100 : 0;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#374151]">{cat.shortName}</span>
                      <span className="font-mono-num text-[11px] font-semibold text-[#0F766E]">
                        {sharePct.toFixed(0)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={45}
                      step={1}
                      value={w}
                      onChange={(e) =>
                        setCustomWeights((prev) => ({
                          ...prev,
                          [cat.id]: Number(e.target.value),
                        }))
                      }
                      className="prism-slider w-full"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
