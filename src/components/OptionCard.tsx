import { useMemo } from 'react';
import type { ProductOption, UnitType } from '../types';
import { calculateOption, safeNumber } from '../utils/calculator';

export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function makeOption(index: number): ProductOption {
  return {
    id: crypto.randomUUID(),
    label: `Opsi ${LETTERS[index]}`,
    name: '',
    basePrice: 0,
    quantityValue: 0,
    quantityUnit: 'g',
    shippingFee: 0,
    directDiscount: 0,
    cashbackCoins: 0,
    traps: [],
  };
}

interface OptionCardProps {
  option: ProductOption;
  index: number;
  isWinner: boolean;
  rank: number | null;
  unitPriceLabel: string;
  canDelete: boolean;
  onChange: (patch: Partial<ProductOption>) => void;
  onDelete: () => void;
}

const UNITS: UnitType[] = ['g', 'kg', 'ml', 'l', 'pcs'];

const inputClass =
  'h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base ' +
  'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 ' +
  'dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

const labelClass = 'mb-1 block text-sm font-medium text-slate-600 dark:text-slate-300';

function NumberField({
  label,
  value,
  onChange,
  badge,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  badge?: string;
}) {
  return (
    <div>
      <label className={labelClass}>
        {label}
        {badge && (
          <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
            {badge}
          </span>
        )}
      </label>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        className={inputClass}
        value={value === 0 ? '' : value}
        placeholder="0"
        onChange={(e) => onChange(safeNumber(e.target.value))}
      />
    </div>
  );
}

export default function OptionCard({
  option,
  index,
  isWinner,
  rank,
  canDelete,
  onChange,
  onDelete,
}: OptionCardProps) {
  const result = useMemo(() => calculateOption(option), [option]);
  const letter = LETTERS[index];

  return (
    <div
      className={`rounded-2xl border-2 bg-white p-4 shadow-sm dark:bg-slate-900 ${
        isWinner
          ? 'border-primary ring-2 ring-primary/30'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${
              isWinner ? 'bg-primary' : 'bg-slate-400 dark:bg-slate-600'
            }`}
          >
            {letter}
          </span>
          {isWinner && rank === 1 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary dark:bg-primary/30 dark:text-blue-300">
              🏆 #1
            </span>
          )}
        </div>
        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="rounded-lg px-2 py-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
            aria-label={`Hapus Opsi ${letter}`}
          >
            Hapus
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div>
          <label className={labelClass}>Nama (opsional)</label>
          <input
            type="text"
            className={inputClass}
            value={option.name}
            placeholder="cth. Sabun Bundle 2"
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </div>

        <NumberField
          label="Harga Awal (Rp)"
          value={option.basePrice}
          onChange={(v) => onChange({ basePrice: v })}
        />

        <div>
          <label className={labelClass}>Jumlah</label>
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              className={inputClass}
              value={option.quantityValue === 0 ? '' : option.quantityValue}
              placeholder="0"
              onChange={(e) => onChange({ quantityValue: safeNumber(e.target.value) })}
            />
            <select
              className={`${inputClass} w-28`}
              value={option.quantityUnit}
              onChange={(e) => onChange({ quantityUnit: e.target.value as UnitType })}
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <NumberField
          label="Ongkir (Rp)"
          value={option.shippingFee}
          onChange={(v) => onChange({ shippingFee: v })}
        />

        <NumberField
          label="Diskon / Voucher (Rp)"
          value={option.directDiscount}
          onChange={(v) => onChange({ directDiscount: v })}
        />

        <NumberField
          label="Cashback Koin (Rp)"
          badge="Coins ≠ Cash"
          value={option.cashbackCoins}
          onChange={(v) => onChange({ cashbackCoins: v })}
        />
      </div>

      {/* Hasil kalkulasi */}
      <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
        <div className="flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">Real Cash Price</span>
          <span className="font-bold text-primary dark:text-blue-300">
            Rp {result.realCashPrice.toLocaleString('id-ID')}
          </span>
        </div>
        <div className="mt-1 flex justify-between">
          <span className="text-slate-500 dark:text-slate-400">
            Unit Price / {result.unitPriceLabel}
          </span>
          <span className="font-semibold">
            {result.needsQuantity
              ? 'Isi berat/jumlah'
              : `Rp ${result.unitPrice.toLocaleString('id-ID', { maximumFractionDigits: 2 })}`}
          </span>
        </div>
      </div>
    </div>
  );
}
