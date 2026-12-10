import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import {
  CATEGORIES,
  CITIES,
  CITY_MAP,
  REGION_FILTERS,
  SCATTER_PRESETS,
  matchesRegionFilter,
  type CityId,
  type RegionFilterId,
} from '../data/benchmarkData';
import {
  formatMoney,
  usdToCurrency,
  type ComputedCategory,
  type EngineSettings,
  type MonthlyBudgetBreakdown,
  type StructuralRatios,
} from '../lib/priceEngine';

interface QuadrantExplorerProps {
  settings: EngineSettings;
  computedCats: Record<string, ComputedCategory>;
  ratios: Record<CityId, StructuralRatios>;
  budgets: Record<CityId, MonthlyBudgetBreakdown>;
  onSelectCity: (cityId: CityId) => void;
}

interface MetricOption {
  id: string;
  label: string;
  unitLabel: string;
  isIndex: boolean;
  getVal: (cityId: CityId) => number | null;
  format: (v: number) => string;
}

export const QuadrantExplorer: React.FC<QuadrantExplorerProps> = ({
  settings,
  computedCats,
  ratios,
  budgets,
  onSelectCity,
}) => {
  const [xMetric, setXMetric] = useState<string>('C09');
  const [yMetric, setYMetric] = useState<string>('C10');
  const [activePreset, setActivePreset] = useState<string>('mobility_split');
  const [regionFilter, setRegionFilter] = useState<RegionFilterId>('ALL');
  const [hoveredCity, setHoveredCity] = useState<CityId | null>(null);

  const visibleCities = useMemo(
    () => CITIES.filter((c) => matchesRegionFilter(c.region, regionFilter)),
    [regionFilter]
  );

  const baselineLabel =
    settings.baseline === 'MEDIAN' ? `${CITIES.length}-City Median = 100` : `${CITY_MAP[settings.baseline].name} = 100`;

  const metricOptions: MetricOption[] = useMemo(() => {
    const catOpts: MetricOption[] = CATEGORIES.map((c) => ({
      id: c.id,
      label: `${c.shortName} (Index)`,
      unitLabel: baselineLabel,
      isIndex: true,
      getVal: (cityId) => computedCats[c.id]?.index[cityId] ?? null,
      format: (v) => v.toFixed(1),
    }));

    const extraOpts: MetricOption[] = [
      {
        id: 'TOTAL_TRANSIT_USD',
        label: 'Monthly Living Cost (Transit, 50m²)',
        unitLabel: settings.displayCurrency,
        isIndex: false,
        getVal: (cityId) => usdToCurrency(budgets[cityId].totalTransitUsd, settings.displayCurrency),
        format: (v) => formatMoney(v, settings.displayCurrency),
      },
      {
        id: 'EX_RENT_USD',
        label: 'Ex-Rent Monthly Living Cost',
        unitLabel: settings.displayCurrency,
        isIndex: false,
        getVal: (cityId) => usdToCurrency(budgets[cityId].exRentTransitUsd, settings.displayCurrency),
        format: (v) => formatMoney(v, settings.displayCurrency),
      },
      {
        id: 'TRANSIT_PCT_PAY',
        label: 'Monthly Cost (% of Median Net Pay)',
        unitLabel: '% of net pay',
        isIndex: false,
        getVal: (cityId) => budgets[cityId].transitPctOfPay,
        format: (v) => `${v.toFixed(1)}%`,
      },
      {
        id: 'RATIO_RIDE_TRANSIT',
        label: 'Rideshare ÷ Transit Multiplier',
        unitLabel: '× transit fare',
        isIndex: false,
        getVal: (cityId) => ratios[cityId].rideshareToTransit,
        format: (v) => `${v.toFixed(1)}×`,
      },
      {
        id: 'RATIO_EAT_OUT',
        label: 'Eat-Out Premium (Dinner ÷ Home)',
        unitLabel: '× home meal',
        isIndex: false,
        getVal: (cityId) => ratios[cityId].eatOutPremium,
        format: (v) => `${v.toFixed(1)}×`,
      },
      {
        id: 'RATIO_BS',
        label: 'Balassa–Samuelson Gap (Services % iPhone)',
        unitLabel: '% of iPhone',
        isIndex: false,
        getVal: (cityId) => ratios[cityId].balassaSamuelsonPct,
        format: (v) => `${v.toFixed(2)}%`,
      },
    ];
    return [...catOpts, ...extraOpts];
  }, [computedCats, ratios, budgets, baselineLabel, settings.displayCurrency]);

  const metricMap = useMemo(
    () => Object.fromEntries(metricOptions.map((m) => [m.id, m])),
    [metricOptions]
  );

  const xOpt = metricMap[xMetric] ?? metricOptions[0];
  const yOpt = metricMap[yMetric] ?? metricOptions[1];

  const points = useMemo(() => {
    return visibleCities.map((city) => {
      const x = xOpt.getVal(city.id);
      const y = yOpt.getVal(city.id);
      return { city, x, y };
    }).filter((p): p is { city: (typeof CITIES)[number]; x: number; y: number } => p.x !== null && p.y !== null);
  }, [visibleCities, xOpt, yOpt]);

  // SVG Layout (spacious 820x470 canvas for up to 25 cities)
  const W = 820;
  const H = 470;
  const padL = 72;
  const padR = 36;
  const padT = 30;
  const padB = 56;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const xVals = points.map((p) => p.x);
  const yVals = points.map((p) => p.y);
  const xMinRaw = Math.min(...xVals, xOpt.isIndex ? 100 : Infinity);
  const xMaxRaw = Math.max(...xVals, xOpt.isIndex ? 100 : -Infinity);
  const yMinRaw = Math.min(...yVals, yOpt.isIndex ? 100 : Infinity);
  const yMaxRaw = Math.max(...yVals, yOpt.isIndex ? 100 : -Infinity);

  const xPad = Math.max((xMaxRaw - xMinRaw) * 0.14, 10);
  const yPad = Math.max((yMaxRaw - yMinRaw) * 0.16, 10);
  const xMin = Math.max(0, xMinRaw - xPad);
  const xMax = xMaxRaw + xPad;
  const yMin = Math.max(0, yMinRaw - yPad);
  const yMax = yMaxRaw + yPad;

  const scaleX = (v: number) => padL + ((v - xMin) / (xMax - xMin || 1)) * innerW;
  const scaleY = (v: number) => padT + innerH - ((v - yMin) / (yMax - yMin || 1)) * innerH;

  const refX = xOpt.isIndex
    ? 100
    : [...xVals].sort((a, b) => a - b)[Math.floor(xVals.length / 2)];
  const refY = yOpt.isIndex
    ? 100
    : [...yVals].sort((a, b) => a - b)[Math.floor(yVals.length / 2)];

  const xTicks = Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) * i) / 4);
  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);

  // Deterministic collision-free label placement for the 7 city bubbles
  const placedPoints = useMemo(() => {
    const boxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const bubbleCoords = points.map((p) => ({
      ...p,
      cx: scaleX(p.x),
      cy: scaleY(p.y),
    }));

    const overlaps = (
      a: { x1: number; y1: number; x2: number; y2: number },
      b: { x1: number; y1: number; x2: number; y2: number }
    ) => !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);

    return bubbleCoords.map((pt, idx) => {
      const textW = Math.max(36, pt.city.shortName.length * 7.2 + 8);
      const textH = 16;
      const candidates: Array<{ dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }> = [
        { dx: 13, dy: 4, anchor: 'start' },
        { dx: 0, dy: -14, anchor: 'middle' },
        { dx: 0, dy: 21, anchor: 'middle' },
        { dx: -13, dy: 4, anchor: 'end' },
        { dx: 11, dy: -12, anchor: 'start' },
        { dx: 11, dy: 19, anchor: 'start' },
        { dx: -11, dy: -12, anchor: 'end' },
        { dx: -11, dy: 19, anchor: 'end' },
        { dx: 18, dy: -18, anchor: 'start' },
        { dx: 18, dy: 26, anchor: 'start' },
        { dx: -18, dy: -18, anchor: 'end' },
        { dx: -18, dy: 26, anchor: 'end' },
      ];

      let best = candidates[0];
      let bestPenalty = Infinity;

      for (const cand of candidates) {
        const lx = pt.cx + cand.dx;
        const ly = pt.cy + cand.dy;
        const x1 = cand.anchor === 'start' ? lx : cand.anchor === 'end' ? lx - textW : lx - textW / 2;
        const x2 = x1 + textW;
        const y1 = ly - textH + 3;
        const y2 = ly + 3;
        const box = { x1, y1, x2, y2 };

        let penalty = 0;
        // Penalize going outside chart plot frame
        if (x1 < padL + 4) penalty += 50;
        if (x2 > W - padR - 4) penalty += 50;
        if (y1 < padT + 18) penalty += 35; // avoid quadrant corner label strip
        if (y2 > H - padB - 16) penalty += 35;

        // Penalize overlapping previously placed labels
        for (const existing of boxes) {
          if (overlaps(box, existing)) penalty += 100;
        }
        // Penalize overlapping any other city bubble circle
        for (let j = 0; j < bubbleCoords.length; j++) {
          if (j === idx) continue;
          const ob = bubbleCoords[j];
          const bubbleBox = { x1: ob.cx - 11, y1: ob.cy - 11, x2: ob.cx + 11, y2: ob.cy + 11 };
          if (overlaps(box, bubbleBox)) penalty += 80;
        }

        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          best = cand;
        }
      }

      const lx = pt.cx + best.dx;
      const ly = pt.cy + best.dy;
      const x1 = best.anchor === 'start' ? lx : best.anchor === 'end' ? lx - textW : lx - textW / 2;
      boxes.push({ x1, y1: ly - textH + 3, x2: x1 + textW, y2: ly + 3 });

      return { ...pt, lx, ly, anchor: best.anchor };
    });
  }, [points, xMin, xMax, yMin, yMax]);

  const currentPresetObj = SCATTER_PRESETS.find((p) => p.id === activePreset);

  // Per-city quick stats: find each city's #1 priciest & #1 cheapest category (vs median)
  const cityHighlights = useMemo(() => {
    return visibleCities.map((city) => {
      const scored = CATEGORIES.map((cat) => ({
        cat,
        idx: computedCats[cat.id]?.index[city.id] ?? null,
      })).filter((x): x is { cat: (typeof CATEGORIES)[number]; idx: number } => x.idx !== null);
      scored.sort((a, b) => b.idx - a.idx);
      return {
        city,
        priciest: scored[0],
        cheapest: scored[scored.length - 1],
        budget: budgets[city.id],
      };
    });
  }, [visibleCities, computedCats, budgets]);

  return (
    <div className="space-y-8">
      {/* Editorial Intro Banner */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#0F766E]/10 px-2.5 py-0.5 text-xs font-medium text-[#0F766E]">
              <Compass className="h-3.5 w-3.5" />
              2D Price Regime Explorer
            </div>
            <h2 className="font-editorial text-3xl tracking-tight text-[#111827] sm:text-4xl">
              Why no single number captures a city&apos;s true price level
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
              Plot any two orthogonal price categories or structural ratios against each other across all{' '}
              <strong>{CITIES.length} audited global cities</strong>. Cities that rank near the top in one price regime
              regularly sit near the bottom in another. Click any city bubble to open its full 18-category Price Fingerprint.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-[#6B7280]">
            <span className="rounded-md border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1">
              Baseline: <strong className="text-[#111827]">{baselineLabel}</strong>
            </span>
            <span className="rounded-md border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1">
              Data Vintage: <strong className="text-[#111827]">Dec 2026</strong>
            </span>
          </div>
        </div>

        {/* One-Click Presets */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
            Signature Views:
          </span>
          {SCATTER_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  setActivePreset(preset.id);
                  setXMetric(preset.xMetric);
                  setYMetric(preset.yMetric);
                }}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'border border-[#E5E7EB] bg-[#FAF9F6] text-[#374151] hover:border-[#9CA3AF] hover:bg-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Region Filter Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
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

        {/* Custom Axis Selectors */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Horizontal Axis (X)
            </label>
            <select
              value={xMetric}
              onChange={(e) => {
                setXMetric(e.target.value);
                setActivePreset('custom');
              }}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm font-medium text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              {metricOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
              Vertical Axis (Y)
            </label>
            <select
              value={yMetric}
              onChange={(e) => {
                setYMetric(e.target.value);
                setActivePreset('custom');
              }}
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm font-medium text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              {metricOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Insight Strip */}
        {currentPresetObj && (
          <div className="mt-4 rounded-lg border-l-4 border-[#0F766E] bg-[#0F766E]/5 px-4 py-2.5 text-sm text-[#1F2937]">
            <strong className="font-semibold text-[#0F766E]">Key Discovery: </strong>
            {currentPresetObj.insight}
          </div>
        )}

        {/* Interactive SVG Scatter Plot */}
        <div className="relative mt-5 overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="mx-auto w-full max-w-[860px] select-none"
            role="img"
            aria-label={`Scatter plot of ${xOpt.label} vs ${yOpt.label}`}
          >
            {/* Subtle Quadrant Shading */}
            <rect
              x={padL}
              y={padT}
              width={Math.max(0, scaleX(refX) - padL)}
              height={Math.max(0, scaleY(refY) - padT)}
              fill="#FEF3C7"
              fillOpacity={0.22}
            />
            <rect
              x={scaleX(refX)}
              y={padT}
              width={Math.max(0, W - padR - scaleX(refX))}
              height={Math.max(0, scaleY(refY) - padT)}
              fill="#FEE2E2"
              fillOpacity={0.25}
            />
            <rect
              x={padL}
              y={scaleY(refY)}
              width={Math.max(0, scaleX(refX) - padL)}
              height={Math.max(0, H - padB - scaleY(refY))}
              fill="#D1FAE5"
              fillOpacity={0.25}
            />
            <rect
              x={scaleX(refX)}
              y={scaleY(refY)}
              width={Math.max(0, W - padR - scaleX(refX))}
              height={Math.max(0, H - padB - scaleY(refY))}
              fill="#E0E7FF"
              fillOpacity={0.22}
            />

            {/* Gridlines */}
            {xTicks.map((t, i) => (
              <g key={`xt-${i}`}>
                <line
                  x1={scaleX(t)}
                  y1={padT}
                  x2={scaleX(t)}
                  y2={H - padB}
                  stroke="#E5E7EB"
                  strokeWidth={1}
                />
                <text
                  x={scaleX(t)}
                  y={H - padB + 18}
                  textAnchor="middle"
                  className="fill-[#6B7280] font-mono-num text-[11px]"
                >
                  {xOpt.format(t)}
                </text>
              </g>
            ))}
            {yTicks.map((t, i) => (
              <g key={`yt-${i}`}>
                <line
                  x1={padL}
                  y1={scaleY(t)}
                  x2={W - padR}
                  y2={scaleY(t)}
                  stroke="#E5E7EB"
                  strokeWidth={1}
                />
                <text
                  x={padL - 10}
                  y={scaleY(t) + 4}
                  textAnchor="end"
                  className="fill-[#6B7280] font-mono-num text-[11px]"
                >
                  {yOpt.format(t)}
                </text>
              </g>
            ))}

            {/* Reference Crosshairs */}
            <line
              x1={scaleX(refX)}
              y1={padT}
              x2={scaleX(refX)}
              y2={H - padB}
              stroke="#6B7280"
              strokeWidth={1.25}
              strokeDasharray="4 4"
            />
            <line
              x1={padL}
              y1={scaleY(refY)}
              x2={W - padR}
              y2={scaleY(refY)}
              stroke="#6B7280"
              strokeWidth={1.25}
              strokeDasharray="4 4"
            />

            {/* Quadrant Corner Labels */}
            <text x={padL + 8} y={padT + 16} className="fill-[#92400E] text-[10px] font-semibold uppercase tracking-wide">
              Low X / High Y
            </text>
            <text x={W - padR - 8} y={padT + 16} textAnchor="end" className="fill-[#991B1B] text-[10px] font-semibold uppercase tracking-wide">
              High Both
            </text>
            <text x={padL + 8} y={H - padB - 8} className="fill-[#065F46] text-[10px] font-semibold uppercase tracking-wide">
              Low Both
            </text>
            <text x={W - padR - 8} y={H - padB - 8} textAnchor="end" className="fill-[#3730A3] text-[10px] font-semibold uppercase tracking-wide">
              High X / Low Y
            </text>

            {/* Outer Plot Frame */}
            <rect
              x={padL}
              y={padT}
              width={innerW}
              height={innerH}
              fill="none"
              stroke="#D1D5DB"
              strokeWidth={1}
            />

            {/* Axis Titles */}
            <text
              x={padL + innerW / 2}
              y={H - 12}
              textAnchor="middle"
              className="fill-[#374151] text-[12px] font-semibold"
            >
              {xOpt.label} ({xOpt.unitLabel})
            </text>
            <text
              x={18}
              y={padT + innerH / 2}
              textAnchor="middle"
              transform={`rotate(-90 18 ${padT + innerH / 2})`}
              className="fill-[#374151] text-[12px] font-semibold"
            >
              {yOpt.label}
            </text>

            {/* City Data Bubbles */}
            {placedPoints.map(({ city, cx, cy, lx, ly, anchor }) => {
              const isHover = hoveredCity === city.id;
              return (
                <g
                  key={city.id}
                  onMouseEnter={() => setHoveredCity(city.id)}
                  onMouseLeave={() => setHoveredCity(null)}
                  onClick={() => onSelectCity(city.id)}
                  className="cursor-pointer"
                >
                  {isHover && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={18}
                      fill={city.color}
                      fillOpacity={0.18}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHover ? 9.5 : 6.5}
                    fill={city.color}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    paintOrder="stroke"
                    stroke="#FFFFFF"
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                    className={`text-[11px] font-semibold transition-all ${
                      isHover ? 'fill-[#111827]' : 'fill-[#374151]'
                    }`}
                  >
                    {city.shortName}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Interactive Hover Readout Bar */}
          <div className="mt-3 flex min-h-[44px] items-center justify-between rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-2 text-xs">
            {hoveredCity ? (
              (() => {
                const c = CITY_MAP[hoveredCity];
                const xv = xOpt.getVal(hoveredCity);
                const yv = yOpt.getVal(hoveredCity);
                return (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <span className="inline-flex items-center gap-2 font-semibold text-[#111827]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.name} ({c.country})
                    </span>
                    <span className="text-[#4B5563]">
                      {xOpt.label}: <strong className="font-mono-num text-[#111827]">{xv !== null ? xOpt.format(xv) : 'N/A'}</strong>
                    </span>
                    <span className="text-[#4B5563]">
                      {yOpt.label}: <strong className="font-mono-num text-[#111827]">{yv !== null ? yOpt.format(yv) : 'N/A'}</strong>
                    </span>
                    <span className="text-[#0F766E] font-medium">Click bubble to inspect Fingerprint →</span>
                  </div>
                );
              })()
            ) : (
              <span className="text-[#6B7280]">
                Hover over any city bubble to compare exact coordinates, or click to drill into its 18-category Fingerprint.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* 7-City Executive Scorecard Strip */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="font-editorial text-2xl text-[#111827]">
            {CITIES.length}-City Regime Paradoxes at a Glance
          </h3>
          <span className="text-xs text-[#6B7280]">
            Click any city card to inspect all 44 verified raw anchors
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cityHighlights.map(({ city, priciest, cheapest, budget }) => (
            <button
              key={city.id}
              onClick={() => onSelectCity(city.id)}
              className="group cursor-pointer rounded-2xl border border-[#E6E3DC] bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-[#0F766E]/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: city.color }} />
                    <span className="text-base font-bold text-[#111827]">{city.name}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#6B7280]">
                    {city.country} · {city.currency}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] transition group-hover:text-[#0F766E]" />
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-lg bg-[#FAF9F6] p-2.5">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    Transit Basket
                  </div>
                  <div className="font-mono-num text-sm font-bold text-[#111827]">
                    {formatMoney(usdToCurrency(budget.totalTransitUsd, settings.displayCurrency), settings.displayCurrency)}
                    <span className="text-[10px] font-normal text-[#6B7280]">/mo</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                    Ex-Rent Cost
                  </div>
                  <div className="font-mono-num text-sm font-bold text-[#111827]">
                    {formatMoney(usdToCurrency(budget.exRentTransitUsd, settings.displayCurrency), settings.displayCurrency)}
                    <span className="text-[10px] font-normal text-[#6B7280]">/mo</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[#B91C1C]">
                    <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                    Peak: <strong className="truncate">{priciest.cat.shortName}</strong>
                  </span>
                  <span className="font-mono-num font-semibold text-[#B91C1C]">
                    {priciest.idx.toFixed(0)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[#047857]">
                    <TrendingDown className="h-3.5 w-3.5 shrink-0" />
                    Lowest: <strong className="truncate">{cheapest.cat.shortName}</strong>
                  </span>
                  <span className="font-mono-num font-semibold text-[#047857]">
                    {cheapest.idx.toFixed(0)}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
