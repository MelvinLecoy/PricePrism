import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, FileJson, Search } from 'lucide-react';
import {
  ANCHORS,
  CATEGORIES,
  CITIES,
  CITY_MAP,
  REGION_FILTERS,
  matchesRegionFilter,
  type CityId,
  type RegionFilterId,
} from '../data/benchmarkData';
import {
  buildCsvExport,
  formatMoney,
  formatValueByMode,
  getAnchorLocalPrice,
  localToUsd,
  type EngineSettings,
} from '../lib/priceEngine';

interface RawDataAuditViewProps {
  settings: EngineSettings;
}

const AUDIT_HIGHLIGHTS = [
  {
    title: 'Western Dairy Split (Removed Coca-Cola)',
    before: 'σ=0.45 · ρ=+0.02 (139% max err)',
    after: 'σ=0.17 · ρ=+0.86 (23% max err)',
    why: 'Local-bottled Coke ($0.87 in Shanghai) masked Shanghai’s #1 priciest cheddar ($14.96) & milk ($2.92).',
  },
  {
    title: 'Meal Dining vs. Café Lattes Split',
    before: 'ρ=+0.68 mixed with status lattes',
    after: 'Meals σ=0.14 · ρ=+0.83 | Cafés σ=0.13',
    why: 'Third-wave lattes vary only 1.7× globally; separating them proved all 3 meal tiers co-move cleanly.',
  },
  {
    title: 'Same-Person Barber & Local Alcohol Audit',
    before: 'Mall salons (¥88 SH / S$45 SG) + expat pubs',
    after: 'Community barbers (¥45 / S$20) + Local/Pub split',
    why: 'Aligned vertical intra-city spenders; lifted Services 2A rank correlation to ρ=+0.96!',
  },
  {
    title: 'Hybrid Basket + CPD Aggregation',
    before: 'Unweighted CPD gave bananas = chicken weight',
    after: 'Cash-Weighted Baskets + Missing-Safe CPD',
    why: 'Restored real-cash grocery truth (Dubai $21.25 > Tokyo $16.43) while handling missing IKEA/Netflix cleanly.',
  },
];

export const RawDataAuditView: React.FC<RawDataAuditViewProps> = ({ settings }) => {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [regionFilter, setRegionFilter] = useState<RegionFilterId>('ALL');

  const visibleCities = useMemo(
    () => CITIES.filter((c) => matchesRegionFilter(c.region, regionFilter)),
    [regionFilter]
  );

  const filteredAnchors = useMemo(() => {
    return ANCHORS.filter((a) => {
      if (catFilter !== 'ALL' && a.categoryId !== catFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.driver.toLowerCase().includes(q) ||
        a.sourceSummary.toLowerCase().includes(q)
      );
    });
  }, [query, catFilter]);

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Methodology & Statistical Audit Cards */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-editorial text-3xl text-[#111827]">
              Verified Raw Anchor Ledger &amp; Open Data Export
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Every number on PricePrism traces to dated 2025–2026 primary sources, all-in tax/tip rules, and our
              dual Horizontal + Vertical (“Same-Person”) consistency audit.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                downloadFile(
                  buildCsvExport(settings),
                  `priceprism_${CITIES.length}city_dec2026.csv`,
                  'text/csv;charset=utf-8'
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0F766E]"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              onClick={() =>
                downloadFile(
                  JSON.stringify({ vintage: '2026-12-10', cities: CITIES, anchors: ANCHORS }, null, 2),
                  `priceprism_${CITIES.length}city_dec2026.json`,
                  'application/json'
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] transition hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <FileJson className="h-3.5 w-3.5" /> Export JSON
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {AUDIT_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#111827]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                {item.title}
              </div>
              <div className="mt-1.5 font-mono-num text-[11px] text-[#9CA3AF] line-through">{item.before}</div>
              <div className="font-mono-num text-[11px] font-bold text-[#0F766E]">{item.after}</div>
              <p className="mt-1.5 leading-relaxed text-[#4B5563]">{item.why}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Searchable 44-Row Master Table */}
      <section className="rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#9CA3AF]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anchors, merchants, tariffs, or drivers..."
              className="w-full rounded-xl border border-[#D1D5DB] bg-[#FAF9F6] py-2 pr-3 pl-9 text-sm text-[#111827] focus:border-[#0F766E] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value as RegionFilterId)}
              className="rounded-xl border border-[#D1D5DB] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              {REGION_FILTERS.map((rf) => (
                <option key={rf.id} value={rf.id}>
                  {rf.label}
                </option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-[#D1D5DB] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#111827] focus:border-[#0F766E] focus:outline-none"
            >
              <option value="ALL">All 18 Categories ({ANCHORS.length} Anchors)</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} · {c.shortName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            className="w-full border-collapse text-left text-xs"
            style={{ minWidth: `${260 + visibleCities.length * 92}px` }}
          >
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#FAF9F6] text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                <th className="sticky left-0 z-10 bg-[#FAF9F6] py-2.5 px-2.5 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                  Code &amp; Anchor (SPD)
                </th>
                {visibleCities.map((c) => (
                  <th key={c.id} className="py-2.5 px-2 text-right">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.shortName}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredAnchors.map((a) => {
                const cmpVals = visibleCities.map((c) => {
                  const loc = getAnchorLocalPrice(a.code, c.id, settings);
                  if (loc === null) return null;
                  const metric =
                    settings.displayMode === 'work_hours'
                      ? loc / c.netHourlyWageLocal
                      : localToUsd(c.id, loc);
                  return metric !== null ? { id: c.id as CityId, val: metric } : null;
                }).filter((x): x is { id: CityId; val: number } => x !== null);
                const maxId = cmpVals.reduce((best, cur) => (cur.val > best.val ? cur : best), cmpVals[0])?.id;
                const minId = cmpVals.reduce((best, cur) => (cur.val < best.val ? cur : best), cmpVals[0])?.id;

                return (
                  <tr key={a.code} className="align-top hover:bg-[#FAF9F6]/80">
                    <td className="sticky left-0 z-10 max-w-[260px] bg-white py-2.5 px-2.5 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono-num rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#374151]">
                          {a.code}
                        </span>
                        <span className="font-semibold text-[#111827]">{a.name}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#6B7280]">
                        {a.driver} · {a.spatialTier} · Grade {a.confidence}
                      </div>
                    </td>
                    {visibleCities.map((c) => {
                      const loc = getAnchorLocalPrice(a.code, c.id, settings);
                      const isHi = c.id === maxId;
                      const isLo = c.id === minId;
                      return (
                        <td key={c.id} className="py-2.5 px-2 text-right font-mono-num">
                          {loc === null ? (
                            <span className="text-[11px] italic text-[#9CA3AF]">N/A</span>
                          ) : (
                            <div>
                              <div
                                className={`font-semibold ${
                                  isHi
                                    ? 'text-[#BE123C]'
                                    : isLo
                                      ? 'text-[#047857]'
                                      : 'text-[#111827]'
                                }`}
                              >
                                {formatValueByMode(c.id, loc, settings, true)}
                              </div>
                              {settings.displayMode !== 'local' && (
                                <div className="text-[10px] text-[#6B7280]">
                                  {formatMoney(loc, CITY_MAP[c.id].currency, true)}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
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
