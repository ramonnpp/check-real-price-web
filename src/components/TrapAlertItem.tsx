import type { PromoTrap } from '../types';

const severityStyles: Record<PromoTrap['severity'], string> = {
  high: 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300',
  medium:
    'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
  low: 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300',
};

const severityLabel: Record<PromoTrap['severity'], string> = {
  high: 'HIGH',
  medium: 'MEDIUM',
  low: 'LOW',
};

export default function TrapAlertItem({ trap }: { trap: PromoTrap }) {
  return (
    <div className={`rounded-xl border p-3 ${severityStyles[trap.severity]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{trap.title}</span>
        <span className="shrink-0 rounded-full bg-white/60 px-2 py-0.5 text-[10px] font-bold dark:bg-black/30">
          {severityLabel[trap.severity]}
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed opacity-90">{trap.explanation}</p>
    </div>
  );
}
