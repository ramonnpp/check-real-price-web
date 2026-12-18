import { Trash2, X } from 'lucide-react';
import type { ProductOption } from '../types';

export interface HistoryEntry {
  id: string;
  savedAt: number;
  options: ProductOption[];
}

interface Props {
  open: boolean;
  history: HistoryEntry[];
  onClose: () => void;
  onLoad: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HistoryDrawer({ open, history, onClose, onLoad, onDelete }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Tutup history"
        className="flex-1 bg-black/50"
        onClick={onClose}
      />
      <aside className="flex w-full max-w-sm flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            History ({history.length}/10)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Belum ada riwayat. Perbandingan tersimpan otomatis saat kamu mengubah opsi.
            </p>
          ) : (
            <ul className="space-y-3">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatTime(h.savedAt)} — {h.options.length} opsi
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {h.options
                      .map((o) => o.name || o.label)
                      .join(' vs ')}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onLoad(h)}
                      className="h-9 rounded-lg bg-primary px-3 text-xs font-bold text-white"
                    >
                      Muat
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(h.id)}
                      className="flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
