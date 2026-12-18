import { ShieldAlert } from 'lucide-react';
import type { PromoTrap } from '../types';
import TrapAlertItem from './TrapAlertItem';

export default function TrapAlerts({ traps }: { traps: PromoTrap[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
        <ShieldAlert className="h-5 w-5 text-accent" />
        Trap Alerts
      </h2>

      {traps.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Belum ada jebakan terdeteksi. Gunakan Promo Scanner untuk membedah teks promo.
        </p>
      ) : (
        <div className="space-y-3">
          {traps.map((trap, i) => (
            <TrapAlertItem key={`${trap.type}-${i}`} trap={trap} />
          ))}
        </div>
      )}
    </section>
  );
}
