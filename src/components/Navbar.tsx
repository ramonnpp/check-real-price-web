import { History, Moon, Sparkles, Sun } from 'lucide-react';

export type Lang = 'id' | 'en';
export type Theme = 'light' | 'dark';

interface Props {
  lang: Lang;
  theme: Theme;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onTryExample: () => void;
  onOpenHistory: () => void;
}

const btn =
  'flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium ' +
  'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800';

export default function Navbar({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onTryExample,
  onOpenHistory,
}: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-black text-white">
            RP
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
            checkrealprice
          </span>
        </div>

        <nav className="flex items-center gap-1">
          <button type="button" className={btn} onClick={onTryExample}>
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">{lang === 'id' ? 'Coba Contoh' : 'Try Example'}</span>
          </button>
          <button type="button" className={btn} onClick={onOpenHistory}>
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </button>

          {/* Lang toggle */}
          <div className="ml-1 flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
            {(['id', 'en'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => l !== lang && onToggleLang()}
                className={`h-8 px-2.5 text-xs font-bold uppercase ${
                  lang === l
                    ? 'bg-primary text-white'
                    : 'bg-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            className={`${btn} ml-1 h-8 px-2`}
            onClick={onToggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
