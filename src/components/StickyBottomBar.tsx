import { Copy, ListOrdered } from 'lucide-react';
import type { LeaderboardEntry } from '../types';

interface Props {
  entries: LeaderboardEntry[];
  onCopy: () => void;
  onShowOrder: () => void;
}

export default function StickyBottomBar({ entries, onCopy, onShowOrder }: Props) {
  const winner = entries.find((e) => e.rank === 1);
  const runnerUp = entries.find((e) => e.rank === 2);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-primary px-4 py-2.5 text-white shadow-lg">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          {winner ? (
            <>
              <p className="truncate text-sm font-bold">
                🏆 {winner.option.name || winner.option.label}:{' '}
                Rp {winner.result.realCashPrice.toLocaleString('id-ID')}
              </p>
              <p className="truncate text-xs text-blue-200">
                {runnerUp
                  ? `Hemat ${runnerUp.percentVsWinner?.toFixed(1)}% vs ${runnerUp.option.label}`
                  : 'Termurah per satuan'}
              </p>
            </>
          ) : (
            <p className="text-sm">Isi harga & jumlah untuk mulai</p>
          )}
        </div>

        <button
          type="button"
          onClick={onShowOrder}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-bold"
        >
          <ListOrdered className="h-4 w-4" />
          Urutan
        </button>
        <button
          type="button"
          onClick={onCopy}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-accent px-3 text-xs font-bold text-white"
        >
          <Copy className="h-4 w-4" />
          Salin
        </button>
      </div>
    </div>
  );
}
