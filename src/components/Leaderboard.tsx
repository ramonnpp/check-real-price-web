import { Trophy } from 'lucide-react';
import type { LeaderboardEntry } from '../types';
import LeaderboardItem from './LeaderboardItem';

export default function Leaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  if (entries.length === 0) return null;

  const maxPrice = Math.max(...entries.map((e) => e.result.realCashPrice), 1);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
        <Trophy className="h-5 w-5 text-accent" />
        Real Price Leaderboard
      </h2>
      <ul className="space-y-4">
        {entries.map((entry) => (
          <LeaderboardItem key={entry.option.id} entry={entry} maxPrice={maxPrice} />
        ))}
      </ul>
    </section>
  );
}
