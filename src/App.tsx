import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Clock,
  Compass,
  Database,
  GitCompare,
  Globe2,
  Layers,
  Wallet,
} from 'lucide-react';
import { CITIES, type CityId, type CurrencyCode } from './data/benchmarkData';
import {
  computeAllCategories,
  computeMonthlyBudgets,
  computeStructuralRatios,
  type AlcoholMode,
  type BaselineMode,
  type CarMode,
  type DisplayMode,
  type EngineSettings,
} from './lib/priceEngine';
import { QuadrantExplorer } from './components/QuadrantExplorer';
import { CityFingerprintView } from './components/CityFingerprintView';
import { CityComparatorView } from './components/CityComparatorView';
import { BudgetPersonaView } from './components/BudgetPersonaView';
import { RawDataAuditView } from './components/RawDataAuditView';

type TabId = 'explorer' | 'fingerprint' | 'compare' | 'budget' | 'raw';

const CURRENCIES: CurrencyCode[] = Array.from(new Set(CITIES.map((c) => c.currency)));

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('explorer');
  const [selectedCity, setSelectedCity] = useState<CityId>('Singapore');
  const [baseline, setBaseline] = useState<BaselineMode>('MEDIAN');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('fx');
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>('USD');
  const [alcoholMode, setAlcoholMode] = useState<AlcoholMode>('local');
  const [carMode, setCarMode] = useState<CarMode>('urban_otr');

  const settings: EngineSettings = useMemo(
    () => ({ baseline, displayMode, displayCurrency, alcoholMode, carMode }),
    [baseline, displayMode, displayCurrency, alcoholMode, carMode]
  );

  const computedCats = useMemo(() => computeAllCategories(settings), [settings]);
  const ratios = useMemo(() => computeStructuralRatios(settings), [settings]);
  const budgets = useMemo(() => computeMonthlyBudgets(settings), [settings]);

  const handleOpenCity = (cityId: CityId) => {
    setSelectedCity(cityId);
    setActiveTab('fingerprint');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navTabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'explorer', label: '2D Explorer', icon: <Compass className="h-4 w-4" /> },
    { id: 'fingerprint', label: 'City Fingerprint', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'compare', label: 'Compare Cities', icon: <GitCompare className="h-4 w-4" /> },
    { id: 'budget', label: 'Budget & Personas', icon: <Wallet className="h-4 w-4" /> },
    { id: 'raw', label: 'Raw Data & Audit', icon: <Database className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#14171A]">
      {/* Sticky Editorial Header + Global Controls */}
      <header className="sticky top-0 z-30 border-b border-[#E6E3DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Top Brand & Nav Row */}
          <div className="flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-white shadow-xs">
                <Layers className="h-5 w-5 text-[#2DD4BF]" />
              </div>
              <div>
                <div className="flex items-baseline gap-2">
                  <h1 className="font-editorial text-2xl leading-none tracking-tight text-[#111827]">
                    PricePrism
                  </h1>
                  <span className="rounded-full bg-[#0F766E]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {CITIES.length}-City Global Atlas
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  Multi-Regime Global Urban Price Atlas · Dec 2026 Verified Data
                </p>
              </div>
            </div>

            {/* Primary Navigation */}
            <nav className="flex flex-wrap gap-1 rounded-xl bg-[#F5F4F0] p-1">
              {navTabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Global Live Control Strip (60fps Client-Side Rebasing & Toggles) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#F3F4F6] py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Baseline Picker */}
              <label className="inline-flex items-center gap-1.5">
                <span className="font-semibold text-[#6B7280]">Base (=100):</span>
                <select
                  value={baseline}
                  onChange={(e) => setBaseline(e.target.value as BaselineMode)}
                  className="rounded-lg border border-[#D1D5DB] bg-[#FAF9F6] px-2.5 py-1 font-semibold text-[#111827] focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="MEDIAN">{CITIES.length}-City Median</option>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Display Mode Toggle: Market FX vs Work-Time vs Local */}
              <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] p-0.5 font-semibold">
                <button
                  onClick={() => setDisplayMode('fx')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition ${
                    displayMode === 'fx' ? 'bg-[#111827] text-white' : 'text-[#4B5563]'
                  }`}
                >
                  <Globe2 className="h-3 w-3" /> Market FX
                </button>
                <button
                  onClick={() => setDisplayMode('work_hours')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 transition ${
                    displayMode === 'work_hours' ? 'bg-[#0F766E] text-white' : 'text-[#4B5563]'
                  }`}
                >
                  <Clock className="h-3 w-3" /> Work-Time
                </button>
                <button
                  onClick={() => setDisplayMode('local')}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition ${
                    displayMode === 'local' ? 'bg-[#111827] text-white' : 'text-[#4B5563]'
                  }`}
                >
                  Local
                </button>
              </div>

              {/* Currency Selector (active in FX mode) */}
              {displayMode === 'fx' && (
                <select
                  value={displayCurrency}
                  onChange={(e) => setDisplayCurrency(e.target.value as CurrencyCode)}
                  className="font-mono-num rounded-lg border border-[#D1D5DB] bg-[#FAF9F6] px-2 py-1 font-semibold text-[#111827] focus:border-[#0F766E] focus:outline-none"
                >
                  {CURRENCIES.map((cur) => (
                    <option key={cur} value={cur}>
                      {cur}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Policy & Lifestyle Regime Switches */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setAlcoholMode((m) => (m === 'local' ? 'pub' : 'local'))}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1 font-medium text-[#374151] transition hover:border-[#0F766E]"
                title="Switch on-trade beer between local resident venues (Shanghai ¥14 / Singapore kopitiam S$6) and Western pubs (¥58 / S$19.78)"
              >
                Alcohol Tier:{' '}
                <strong className="text-[#0F766E]">
                  {alcoholMode === 'local' ? 'Local Venue' : 'Western Pub'}
                </strong>
              </button>

              <button
                onClick={() => setCarMode((m) => (m === 'urban_otr' ? 'ex_plate' : 'urban_otr'))}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 py-1 font-medium text-[#374151] transition hover:border-[#0F766E]"
                title="Toggle Shanghai & Shenzhen Corolla between legal urban ICE OTR (+¥93.8k Hu-pai / +¥12.9k Yue-B auction) and ex-plate dealer OTR (BEVs get free green plate)"
              >
                CN Car Plate:{' '}
                <strong className="text-[#0F766E]">
                  {carMode === 'urban_otr' ? 'Incl. Auction' : 'Ex-Plate / BEV'}
                </strong>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {activeTab === 'explorer' && (
          <QuadrantExplorer
            settings={settings}
            computedCats={computedCats}
            ratios={ratios}
            budgets={budgets}
            onSelectCity={handleOpenCity}
          />
        )}
        {activeTab === 'fingerprint' && (
          <CityFingerprintView
            selectedCity={selectedCity}
            onSelectCity={setSelectedCity}
            settings={settings}
            computedCats={computedCats}
            ratios={ratios}
          />
        )}
        {activeTab === 'compare' && (
          <CityComparatorView settings={settings} computedCats={computedCats} />
        )}
        {activeTab === 'budget' && (
          <BudgetPersonaView
            settings={settings}
            computedCats={computedCats}
            budgets={budgets}
            onSelectCity={handleOpenCity}
          />
        )}
        {activeTab === 'raw' && <RawDataAuditView settings={settings} />}
      </main>

      {/* Footer Provenance */}
      <footer className="mt-10 border-t border-[#E6E3DC] bg-white py-6 text-xs text-[#6B7280]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 sm:flex-row sm:px-6">
          <div>
            <strong>PricePrism v3.0</strong> · {CITIES.length} Audited Cities · 44 Standardized SPD Anchors · 18
            Consistency-Verified Categories (Hybrid Cash Basket + Multilateral CPD Engine).
          </div>
          <div>
            All prices normalized to <strong>All-In Out-of-Door</strong> (taxes, mandatory fees &amp; customary tips).
            FX Vintage: Dec 10, 2026.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
