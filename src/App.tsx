import { useCallback, useEffect, useMemo, useState } from 'react';
import Navbar, { type Lang, type Theme } from './components/Navbar';
import PromoScanner from './components/PromoScanner';
import OptionCard from './components/OptionCard';
import Leaderboard from './components/Leaderboard';
import TrapAlerts from './components/TrapAlerts';
import ChipTabs from './components/ChipTabs';
import StickyBottomBar from './components/StickyBottomBar';
import AddOptionButton from './components/AddOptionButton';
import HistoryDrawer, { type HistoryEntry } from './components/HistoryDrawer';
import { makeOption } from './components/OptionCard';
import { exampleOptions } from './data/exampleOptions';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useIsDesktop } from './hooks/useIsDesktop';
import { auditPromoText } from './services/auditService';
import { hasCrossCategoryUnits, rankOptions } from './utils/calculator';
import { buildSummaryText } from './utils/summary';
import type { ProductOption } from './types';

const MAX_OPTIONS = 5;

export default function App() {
  const [lang, setLang] = useLocalStorage<Lang>('crp-lang', 'id');
  const [theme, setTheme] = useLocalStorage<Theme>('crp-theme', 'light');
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>('crp-history', []);
  const [options, setOptions] = useState<ProductOption[]>(() => [makeOption(0), makeOption(1)]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [auditNote, setAuditNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const isDesktop = useIsDesktop();
  const entries = useMemo(() => rankOptions(options), [options]);
  const crossCategory = useMemo(() => hasCrossCategoryUnits(options), [options]);
  const allTraps = useMemo(
    () => options.flatMap((o) => o.traps),
    [options],
  );

  const patchOption = useCallback((id: string, patch: Partial<ProductOption>) => {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  const addOption = useCallback(() => {
    setOptions((prev) => {
      if (prev.length >= MAX_OPTIONS) return prev;
      const next = [...prev, makeOption(prev.length)];
      setActiveTab(next[next.length - 1].id);
      return next;
    });
  }, []);

  const deleteOption = useCallback((id: string) => {
    setOptions((prev) => prev.filter((o) => o.id !== id));
    setActiveTab(null);
  }, []);

  const tryExample = useCallback(() => {
    const next = exampleOptions.map((spec, i) => ({ ...makeOption(i), ...spec, label: `Opsi ${['A', 'B'][i]}`, traps: spec.traps }));
    setOptions(next);
    setAuditNote('Contoh dimuat: bundle vs refill dengan jebakan ongkir & koin.');
    setActiveTab(null);
  }, []);

  const reset = useCallback(() => {
    setOptions([makeOption(0), makeOption(1)]);
    setActiveTab(null);
    setAuditNote(null);
  }, []);

  // Simpan riwayat otomatis (debounce ringan via timeout)
  useEffect(() => {
    const hasData = options.some((o) => o.basePrice > 0);
    if (!hasData) return;
    const t = setTimeout(() => {
      setHistory((prev) =>
        [{ id: crypto.randomUUID(), savedAt: Date.now(), options }, ...prev].slice(0, 10),
      );
    }, 3000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  const handleAudit = useCallback(async (text: string) => {
    try {
      const result = await auditPromoText(text);
      setAuditNote(result.verdict_note);
      const withTraps = options.map((o, i) =>
        i === 0
          ? {
              ...o,
              name: o.name || result.itemName,
              traps: result.trap_alerts,
            }
          : o,
      );
      setOptions(withTraps);
    } catch {
      setAuditNote('Gagal membedah promo. Kalkulator manual tetap bisa dipakai.');
    }
  }, [options]);

  const copySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText(entries));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard ditolak — abaikan
    }
  }, [entries]);

  return (
    <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
      <Navbar
        lang={lang}
        theme={theme}
        onToggleLang={() => setLang(lang === 'id' ? 'en' : 'id')}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onTryExample={tryExample}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-4">
        {/* Mobile: chip tabs */}
        <div className="lg:hidden">
          <ChipTabs
            options={options}
            entries={entries}
            activeId={activeTab ?? options[0]?.id ?? ''}
            onSelect={(id) => setActiveTab(id)}
            onAdd={addOption}
            canAdd={options.length < MAX_OPTIONS}
          />
        </div>

        <PromoScanner onAudit={handleAudit} auditNote={auditNote} />

        {crossCategory && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            ⚠️ Perbandingan satuan berbeda kategori (mis. berat vs volume) tidak sepenuhnya adil.
          </div>
        )}

        {/* Desktop: semua kartu berdampingan | Mobile: kartu aktif saja */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(isDesktop ? options : options.filter((o) => o.id === (activeTab ?? options[0]?.id)))
            .map((o) => {
              const idx = options.indexOf(o);
              const entry = entries.find((e) => e.option.id === o.id);
              return (
                <OptionCard
                  key={o.id}
                  option={o}
                  index={idx}
                  isWinner={entry?.rank === 1}
                  rank={entry?.rank ?? null}
                  unitPriceLabel={entry?.result.unitPriceLabel ?? ''}
                  canDelete={options.length > 2}
                  onChange={(patch) => patchOption(o.id, patch)}
                  onDelete={() => deleteOption(o.id)}
                />
              );
            })}
          {isDesktop && options.length < MAX_OPTIONS && (
            <AddOptionButton onAdd={addOption} canAdd />
          )}
        </div>

        {/* Desktop: leaderboard + traps berdampingan | Mobile: tersembunyi (via bottom bar) */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div id="leaderboard">
            <Leaderboard entries={entries} />
          </div>
          <TrapAlerts traps={allTraps} />
        </div>

        <div className="flex justify-center gap-3 pb-4">
          <button
            type="button"
            onClick={reset}
            className="h-11 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-600 dark:border-slate-600 dark:text-slate-300"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={copySummary}
            className="h-11 rounded-xl bg-accent px-5 text-sm font-bold text-white hover:brightness-110"
          >
            {copied ? 'Tersalin ✓' : 'Salin Ringkasan'}
          </button>
        </div>
      </main>

      {/* Mobile sticky bottom bar */}
      <div className="lg:hidden">
        <StickyBottomBar
          entries={entries}
          onCopy={copySummary}
          onShowOrder={() => {
            // Mobile: scroll ke leaderboard
            document.getElementById('leaderboard')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </div>

      <HistoryDrawer
        open={historyOpen}
        history={history}
        onClose={() => setHistoryOpen(false)}
        onLoad={(h) => {
          setOptions(h.options);
          setHistoryOpen(false);
          setActiveTab(null);
        }}
        onDelete={(id) => setHistory(history.filter((h) => h.id !== id))}
      />
    </div>
  );
}
