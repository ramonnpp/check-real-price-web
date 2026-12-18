import type { LeaderboardEntry } from '../types';

interface Props {
  entry: LeaderboardEntry;
  maxPrice: number;
}

export default function LeaderboardItem({ entry, maxPrice }: Props) {
  const { option, result, rank, percentVsWinner } = entry;
  const isWinner = rank === 1;
  const barWidth = Math.max(8, (result.realCashPrice / maxPrice) * 100);

  return (
    <li>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {isWinner && '🏆 '}
          {option.label}
          {option.name ? ` — ${option.name}` : ''}
        </span>
        <span className="shrink-0 font-bold text-primary dark:text-blue-300">
          Rp {result.realCashPrice.toLocaleString('id-ID')}
        </span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-full rounded-full ${
            isWinner ? 'bg-primary' : 'bg-slate-400 dark:bg-slate-500'
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <div className="mt-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {result.needsQuantity
            ? 'Isi berat/jumlah'
            : `${result.unitPrice.toLocaleString('id-ID', { maximumFractionDigits: 2 })} / ${result.unitPriceLabel}`}
        </span>
        {rank !== null && rank > 1 && percentVsWinner !== null && (
          <span className="font-medium text-accent">
            +{percentVsWinner.toFixed(1)}% lebih mahal
          </span>
        )}
      </div>
    </li>
  );
}
