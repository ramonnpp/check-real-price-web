import { Plus } from 'lucide-react';
import type { LeaderboardEntry } from '../types';
import type { ProductOption } from '../types';

interface Props {
  options: ProductOption[];
  entries: LeaderboardEntry[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  canAdd: boolean;
}

export default function ChipTabs({
  options,
  entries,
  activeId,
  onSelect,
  onAdd,
  canAdd,
}: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((opt) => {
        const entry = entries.find((e) => e.option.id === opt.id);
        const isWinner = entry?.rank === 1;
        const active = opt.id === activeId;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${
              active
                ? 'bg-primary text-white'
                : 'bg-white text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            } ${isWinner && !active ? 'border-2 border-primary text-primary dark:text-blue-300' : 'border border-slate-300 dark:border-slate-600'}`}
          >
            {isWinner && '🏆 '}
            {opt.label}
          </button>
        );
      })}
      {canAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="flex h-10 shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-slate-300 px-4 text-sm font-semibold text-slate-500 dark:border-slate-600 dark:text-slate-400"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </button>
      )}
    </div>
  );
}
