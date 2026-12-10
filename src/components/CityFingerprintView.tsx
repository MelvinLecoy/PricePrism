import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  ANCHORS,
  CATEGORIES,
  CITIES,
  CITY_MAP,
  type CategoryDomain,
  type CityId,
} from '../data/benchmarkData';
import {
  formatMoney,
  formatValueByMode,
  formatWorkTime,
  getAnchorLocalPrice,
  localToUsd,
  usdToCurrency,
  type ComputedCategory,
  type EngineSettings,
  type StructuralRatios,
} from '../lib/priceEngine';

interface CityFingerprintViewProps {
  selectedCity: CityId;
  onSelectCity: (cityId: CityId) => void;
  settings: EngineSettings;
  computedCats: Record<string, ComputedCategory>;
  ratios: Record<CityId, StructuralRatios>;
}

const DOMAIN_ORDER: CategoryDomain[] = [
  'Shelter & Utilities',
  'Food & Dining',
  'Urban Mobility',
  'Services & Health',
  'Lifestyle & Goods',
];

export const CityFingerprintView: React.FC<CityFingerprintViewProps> = ({
  selectedCity,
  onSelectCity,
  settings,
  computedCats,
  ratios,
}) => {
  const [expandedCatId, setExpandedCatId] = useState<string | null>('C09');
  const city = CITY_MAP[selectedCity];
  const cityRatios = ratios[selectedCity];
  const baselineName =
    settings.baseline === 'MEDIAN' ? `${CITIES.length}-City Median` : CITY_MAP[settings.baseline].name;

  // Diverging bar scale: clamp visually around 0 to 350 with 100 centered at 38% width
  const renderDivergingBar = (idx: number | null) => {
    if (idx === null) {
      return (
        <div className="flex h-6 items-center justify-center rounded bg-[#F3F4F6] text-[11px] italic text-[#9CA3AF]">
          Unavailable in this market
        </div>
      );
    }
    const centerPct = 42; // 100 baseline mark
    const isHigher = idx >= 100;
    let widthPct = 0;
    let leftPct = centerPct;

    if (!isHigher) {
      // 0..100 maps smoothly to 0..centerPct
      widthPct = Math.min(centerPct, ((100 - idx) / 100) * centerPct);
      leftPct = centerPct - widthPct;
    } else {
      // 100..400 maps logarithmically/softly to remaining 58%
      const capped = Math.min(idx, 460);
      const ratio = Math.log(capped / 100) / Math.log(4.6);
      widthPct = Math.min(100 - centerPct, ratio * (100 - centerPct));
      leftPct = centerPct;
    }

    return (
      <div className="relative h-6 w-full overflow-hidden rounded bg-[#F5F4F0]">
        {/* Baseline 100 reference line */}
        <div
          className="absolute top-0 bottom-0 z-10 w-[1.5px] bg-[#6B7280]/70"
          style={{ left: `${centerPct}%` }}
        />
        <div
          className={`absolute top-1 bottom-1 rounded-xs transition-all duration-300 ${
            isHigher ? 'bg-[#E11D48]/80' : 'bg-[#0F766E]/80'
          }`}
          style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 1.5)}%` }}
        />
      </div>
    );
  };

  const ratioCards = [
    {
      label: 'Rideshare ÷ Transit',
      value: `${cityRatios.rideshareToTransit.toFixed(1)}×`,
      sub: '10 km rideshare vs 5 km metro',
    },
    {
      label: 'Pass Breakeven',
      value: `${cityRatios.passBreakeven.toFixed(0)} rides`,
      sub: 'Monthly pass ÷ single ride',
    },
    {
      label: 'Eat-Out Premium',
      value: `${cityRatios.eatOutPremium.toFixed(1)}×`,
      sub: 'Casual dinner ÷ home meal',
    },
    {
      label: 'Balassa–Samuelson',
      value: `${cityRatios.balassaSamuelsonPct.toFixed(2)}%`,
      sub: '(Haircut + Clean) ÷ iPhone',
    },
    {
      label: 'Skill Inequality',
      value: `${cityRatios.serviceInequalityDentalCut.toFixed(1)}×`,
      sub: 'Private dental ÷ haircut',
    },
    {
      label: 'Centrality Gradient',
      value: `${cityRatios.centralityGradient.toFixed(2)}×`,
      sub: 'Zone A ÷ Zone B rent/m²',
    },
    {
      label: 'Core 1BR Rent Work',
      value: `${Math.round(cityRatios.hrsCore1BR)} hrs`,
      sub: 'Of median net hourly pay',
    },
    {
      label: 'Quick Lunch Work',
      value: `${Math.round(cityRatios.minsQuickLunch)} min`,
      sub: 'Of median net hourly pay',
    },
  ];

  return (
    <div className="space-y-6">
      {/* City Selector Strip (Compact 25-City Grid) */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CITIES.map((c) => {
          const active = c.id === selectedCity;
          return (
            <button
              key={c.id}
              onClick={() => onSelectCity(c.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#111827] text-white shadow-sm'
                  : 'border border-[#E5E7EB] bg-white text-[#374151] hover:border-[#9CA3AF]'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
              {c.shortName}
            </button>
          );
        })}
      </div>

      {/* City Hero Header */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: city.color }} />
              <h2 className="font-editorial text-3xl text-[#111827] sm:text-4xl">
                {city.name} Price Fingerprint
              </h2>
              <span className="rounded-md bg-[#F3F4F6] px-2 py-0.5 font-mono-num text-xs font-semibold text-[#374151]">
                {city.currency} · 1 USD = {city.fxPerUsd.toFixed(city.fxPerUsd >= 10 ? 2 : 4)} {city.currency}
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-[#4B5563]">
              <strong>Zone A Core:</strong> {city.zoneADesc} &nbsp;·&nbsp; <strong>Zone B Commuter:</strong>{' '}
              {city.zoneBDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                Median Net Hourly Wage
              </div>
              <div className="font-mono-num text-lg font-bold text-[#111827]">
                {formatMoney(city.netHourlyWageLocal, city.currency)}/hr
                <span className="ml-1.5 text-xs font-normal text-[#6B7280]">
                  ({formatMoney(city.netHourlyWageLocal / city.fxPerUsd, 'USD')})
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                iPhone 18 Pro Work-Time
              </div>
              <div className="font-mono-num text-lg font-bold text-[#111827]">
                {formatWorkTime(cityRatios.hrsIphone)}
              </div>
            </div>
          </div>
        </div>

        {/* Policy & Healthcare Context Ribbon */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F3F4F6] pt-4 text-xs md:grid-cols-3">
          <div className="rounded-xl bg-[#FAF9F6] p-3">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#111827]">
              <Scale className="h-3.5 w-3.5 text-[#0F766E]" />
              Tax & Tipping Standard
            </div>
            <p className="leading-relaxed text-[#4B5563]">
              {city.taxSummary}. {city.tipSummary}.
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-3">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#111827]">
              <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
              Healthcare Payment Regime
            </div>
            <p className="leading-relaxed text-[#4B5563]">
              <strong>{city.healthcareRegime}:</strong> {city.healthcarePublicNote}.
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] p-3">
            <div className="mb-1 flex items-center gap-1.5 font-semibold text-[#111827]">
              <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
              2026 Regulatory Shifts Captured
            </div>
            <p className="leading-relaxed text-[#4B5563]">{city.policy2026}.</p>
          </div>
        </div>
        {city.specialWageNote && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#EFF6FF] px-3.5 py-2 text-xs text-[#1E40AF]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{city.specialWageNote}</span>
          </div>
        )}
      </section>

      {/* Main 18-Category Diverging Fingerprint */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-editorial text-2xl text-[#111827]">
              18 Perfected Category Averages vs. {baselineName} (= 100)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Teal bars extend left (cheaper than baseline); crimson bars extend right (pricier).{' '}
              <strong>Click any row</strong> to inspect its underlying raw SPD anchor items & sources.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#0F766E]" /> Cheaper (&lt;100)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#E11D48]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#E11D48]" /> Pricier (&gt;100)
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {DOMAIN_ORDER.map((domain) => {
            const domainCats = CATEGORIES.filter((c) => c.domain === domain);
            return (
              <div key={domain}>
                <div className="mb-2 border-b border-[#ECEAE4] pb-1 text-[11px] font-bold uppercase tracking-widest text-[#6B7280]">
                  {domain}
                </div>
                <div className="divide-y divide-[#F3F4F6]">
                  {domainCats.map((cat) => {
                    const comp = computedCats[cat.id];
                    const idx = comp.index[selectedCity];
                    const localVal = comp.basketLocal[selectedCity];
                    const isOpen = expandedCatId === cat.id;
                    const deltaPct = idx !== null ? idx - 100 : null;
                    const catAnchors = ANCHORS.filter((a) => a.categoryId === cat.id);

                    return (
                      <div key={cat.id} className="py-2">
                        <button
                          onClick={() => setExpandedCatId(isOpen ? null : cat.id)}
                          className="grid w-full cursor-pointer grid-cols-12 items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-[#FAF9F6]"
                        >
                          {/* Category Name + Consistency Tag */}
                          <div className="col-span-12 sm:col-span-4">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold text-[#111827]">{cat.shortName}</span>
                              <span className="rounded bg-[#F3F4F6] px-1.5 py-0.5 font-mono-num text-[10px] text-[#6B7280]">
                                {cat.method}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#6B7280]">{cat.basketUnit}</div>
                          </div>

                          {/* Diverging Visual Bar */}
                          <div className="col-span-7 sm:col-span-4">{renderDivergingBar(idx)}</div>

                          {/* Real Basket Value & Index */}
                          <div className="col-span-5 flex items-center justify-end gap-3 sm:col-span-4">
                            <div className="text-right">
                              <div className="font-mono-num text-sm font-bold text-[#111827]">
                                {formatValueByMode(selectedCity, localVal, settings)}
                              </div>
                              <div className="font-mono-num text-[11px] text-[#6B7280]">
                                {localVal !== null && settings.displayMode !== 'local'
                                  ? formatMoney(localVal, city.currency)
                                  : comp.basketUsd[selectedCity] !== null
                                    ? formatMoney(comp.basketUsd[selectedCity], 'USD')
                                    : 'N/A'}
                              </div>
                            </div>

                            <div className="w-16 text-right">
                              {idx !== null ? (
                                <>
                                  <div
                                    className={`font-mono-num text-sm font-bold ${
                                      idx >= 105
                                        ? 'text-[#BE123C]'
                                        : idx <= 95
                                          ? 'text-[#0F766E]'
                                          : 'text-[#374151]'
                                    }`}
                                  >
                                    {idx.toFixed(0)}
                                  </div>
                                  <div className="font-mono-num text-[10px] text-[#6B7280]">
                                    {deltaPct! >= 0 ? `+${deltaPct!.toFixed(0)}%` : `${deltaPct!.toFixed(0)}%`}
                                  </div>
                                </>
                              ) : (
                                <span className="text-xs text-[#9CA3AF]">N/A</span>
                              )}
                            </div>

                            <div className="text-[#9CA3AF]">
                              {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </div>
                          </div>
                        </button>

                        {/* Expandable SPD Audit Drawer */}
                        {isOpen && (
                          <div className="mt-2 ml-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] p-4">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5 text-xs">
                              <div>
                                <span className="font-semibold text-[#111827]">{cat.name}:</span>{' '}
                                <span className="text-[#4B5563]">{cat.basketDescription}</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {cat.sigma !== null && (
                                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-num text-[11px] text-[#374151] ring-1 ring-[#E5E7EB]">
                                    σ={cat.sigma.toFixed(2)} · ρ={cat.rho !== null ? `+${cat.rho.toFixed(2)}` : 'N/A'}
                                  </span>
                                )}
                                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-num text-[11px] text-[#374151] ring-1 ring-[#E5E7EB]">
                                  {CITIES.length}-City Median: {formatMoney(usdToCurrency(comp.medianUsd, settings.displayCurrency), settings.displayCurrency)}
                                </span>
                              </div>
                            </div>

                            <p className="mb-3 text-xs italic text-[#0F766E]">{cat.consistencyNote}</p>

                            <div className="space-y-2">
                              {catAnchors.map((a) => {
                                const loc = getAnchorLocalPrice(a.code, selectedCity, settings);
                                const usd = localToUsd(selectedCity, loc);
                                const hrs = loc !== null ? loc / city.netHourlyWageLocal : null;
                                const isInactiveAlc =
                                  cat.id === 'C15' && !comp.activeCodes.includes(a.code);
                                return (
                                  <div
                                    key={a.code}
                                    className={`flex flex-col justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs sm:flex-row sm:items-center ${
                                      isInactiveAlc
                                        ? 'border-dashed border-[#D1D5DB] bg-[#F9FAFB] opacity-70'
                                        : 'border-[#ECEAE4] bg-white'
                                    }`}
                                  >
                                    <div className="max-w-xl">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono-num rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#374151]">
                                          {a.code}
                                        </span>
                                        <span className="font-semibold text-[#111827]">{a.name}</span>
                                        <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#047857]">
                                          Grade {a.confidence}
                                        </span>
                                        {cat.id === 'C15' && (a.code === '11B_local' || a.code === '11B_pub') && (
                                          <span
                                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                              isInactiveAlc
                                                ? 'bg-[#F3F4F6] text-[#6B7280]'
                                                : 'bg-[#FEF3C7] text-[#92400E]'
                                            }`}
                                          >
                                            {isInactiveAlc ? 'Alt Tier (inactive)' : 'Active Tier'}
                                          </span>
                                        )}
                                        <span className="text-[10px] text-[#6B7280]">{a.spatialTier}</span>
                                      </div>
                                      <div className="mt-1 text-[11px] text-[#6B7280]">
                                        {a.notes?.[selectedCity] ?? a.spdSpec}
                                      </div>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-4 text-right font-mono-num">
                                      <div>
                                        <div className="text-sm font-bold text-[#111827]">
                                          {loc !== null ? formatMoney(loc, city.currency) : 'Unavailable'}
                                        </div>
                                        <div className="text-[11px] text-[#6B7280]">
                                          {usd !== null
                                            ? `${formatMoney(usdToCurrency(usd, settings.displayCurrency), settings.displayCurrency)} · ${formatWorkTime(hrs)}`
                                            : 'Missing-safe CPD'}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 Currency-Free Structural Ratios */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-editorial text-2xl text-[#111827]">
              Currency-Free Structural Diagnostics ({city.shortName})
            </h3>
            <p className="text-xs text-[#6B7280]">
              Computed strictly as Local Currency ÷ Local Currency — completely immune to exchange-rate swings.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857]">
            <CheckCircle2 className="h-3.5 w-3.5" /> FX-Invariant
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ratioCards.map((rc) => (
            <div key={rc.label} className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
                {rc.label}
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-[#111827]">{rc.value}</div>
              <div className="mt-0.5 text-[11px] text-[#6B7280]">{rc.sub}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
