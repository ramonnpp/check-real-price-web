import { useState } from 'react';
import { ChevronDown, ChevronUp, ScanSearch } from 'lucide-react';

interface Props {
  onAudit: (text: string) => void;
  auditNote: string | null;
}

export default function PromoScanner({ onAudit, auditNote }: Props) {
  const [open, setOpen] = useState(true);
  const [text, setText] = useState('');

  const handleAudit = () => {
    if (text.trim()) onAudit(text);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {/* Header — selalu klikable (collapse di mobile) */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 p-4 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <ScanSearch className="h-5 w-5 text-accent" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Promo Scanner</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tempel teks promo marketplace, AI bedah jebakannya.
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-5 w-5 text-slate-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-200 p-4 dark:border-slate-700">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="cth: Bundling 2 pcs sabun 100ml Rp85.000, gratis ongkir min. Rp100.000, cashback koin 5.000..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            {auditNote ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{auditNote}</p>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={handleAudit}
              className="h-11 rounded-xl bg-accent px-5 text-sm font-bold text-white hover:brightness-110"
            >
              Bedah Promo
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
