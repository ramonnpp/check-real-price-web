export type UnitType = 'g' | 'kg' | 'ml' | 'l' | 'pcs';

export type QuantityCategory = 'weight' | 'volume' | 'count';

export interface PromoTrap {
  severity: 'high' | 'medium' | 'low';
  type: 'min_spend_trap' | 'cashback_illusion' | 'fake_discount' | 'unit_trick' | 'other';
  title: string;
  explanation: string;
}

export interface ProductOption {
  id: string;
  label: string; // "Option A", "Option B", dst.
  name: string;
  basePrice: number;
  quantityValue: number;
  quantityUnit: UnitType;
  shippingFee: number;
  directDiscount: number;
  cashbackCoins: number;
  traps: PromoTrap[];
}

export interface CalculationResult {
  /** Real Cash Price = basePrice + shippingFee - directDiscount */
  realCashPrice: number;
  /** Effective Price = realCashPrice - cashbackCoins (informational only) */
  effectivePrice: number;
  /** Normalized quantity in base unit (g / ml / pcs) */
  normalizedQuantity: number;
  /** Unit price per display unit: 100g / 100ml / 1 pcs */
  unitPrice: number;
  /** Display unit label, e.g. "100g", "100ml", "1 pcs" */
  unitPriceLabel: string;
  /** True when quantityValue <= 0 — unit price cannot be computed */
  needsQuantity: boolean;
}

export interface LeaderboardEntry {
  option: ProductOption;
  result: CalculationResult;
  /** 1-based rank; only valid options are ranked */
  rank: number | null;
  /** Percentage more expensive vs rank #1, e.g. 7.1 means "+7.1%" */
  percentVsWinner: number | null;
}

/** Map each unit to its base unit and conversion factor. */
export const UNIT_CONVERSION: Record<UnitType, { base: 'g' | 'ml' | 'pcs'; factor: number }> = {
  g: { base: 'g', factor: 1 },
  kg: { base: 'g', factor: 1000 },
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
  pcs: { base: 'pcs', factor: 1 },
};

/** Category of a unit — cross-category comparison (e.g. g vs ml) is not fair. */
export function unitCategory(unit: UnitType): QuantityCategory {
  const base = UNIT_CONVERSION[unit].base;
  if (base === 'g') return 'weight';
  if (base === 'ml') return 'volume';
  return 'count';
}

/** Normalize a quantity to its base unit (g / ml / pcs). */
export function normalizeQuantity(value: number, unit: UnitType): number {
  const { factor } = UNIT_CONVERSION[unit];
  return value * factor;
}

/** Display unit for unit price: 100g / 100ml / 1 pcs. */
export function unitPriceLabelFor(unit: UnitType): string {
  const base = UNIT_CONVERSION[unit].base;
  if (base === 'pcs') return '1 pcs';
  return `100${base}`;
}

/**
 * Sanitize raw numeric input: empty / NaN / negative become 0 (PRD §6 — no NaN).
 */
export function safeNumber(value: number | string | null | undefined): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

/**
 * Core calculation for one option.
 * Real Cash Price = basePrice + shippingFee - directDiscount (never negative)
 * Effective Price = Real Cash Price - cashbackCoins (informational only, never negative)
 * Unit Price per 100g / 100ml / 1 pcs.
 */
export function calculateOption(option: ProductOption): CalculationResult {
  const basePrice = safeNumber(option.basePrice);
  const shippingFee = safeNumber(option.shippingFee);
  const directDiscount = safeNumber(option.directDiscount);
  const cashbackCoins = safeNumber(option.cashbackCoins);
  const quantityValue = safeNumber(option.quantityValue);

  const realCashPrice = Math.max(0, basePrice + shippingFee - directDiscount);
  const effectivePrice = Math.max(0, realCashPrice - cashbackCoins);

  const needsQuantity = quantityValue <= 0;
  const normalizedQuantity = needsQuantity ? 0 : normalizeQuantity(quantityValue, option.quantityUnit);

  if (needsQuantity) {
    return {
      realCashPrice,
      effectivePrice,
      normalizedQuantity: 0,
      unitPrice: 0,
      unitPriceLabel: unitPriceLabelFor(option.quantityUnit),
      needsQuantity,
    };
  }

  const { base } = UNIT_CONVERSION[option.quantityUnit];
  const divisor = base === 'pcs' ? normalizedQuantity : normalizedQuantity / 100;
  const unitPrice = realCashPrice / divisor;

  return {
    realCashPrice,
    effectivePrice,
    normalizedQuantity,
    unitPrice,
    unitPriceLabel: unitPriceLabelFor(option.quantityUnit),
    needsQuantity,
  };
}

/**
 * Rank valid options by unit price (cheapest = #1) and compute
 * percentage difference vs the winner. Options that need a quantity
 * get rank null and are listed last, in original order.
 */
export function rankOptions(options: ProductOption[]): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = options.map((option) => ({
    option,
    result: calculateOption(option),
    rank: null,
    percentVsWinner: null,
  }));

  const valid = entries.filter((e) => !e.result.needsQuantity && e.result.realCashPrice > 0);
  valid.sort((a, b) => a.result.unitPrice - b.result.unitPrice);

  if (valid.length > 0) {
    const winnerUnitPrice = valid[0].result.unitPrice;
    valid.forEach((entry, i) => {
      entry.rank = i + 1;
      entry.percentVsWinner =
        i === 0 || winnerUnitPrice <= 0
          ? 0
          : ((entry.result.unitPrice - winnerUnitPrice) / winnerUnitPrice) * 100;
    });
  }

  // Invalid options go last, keeping their original relative order.
  const invalid = entries.filter((e) => e.rank === null);
  return [...valid, ...invalid];
}

/**
 * Detect cross-category unit comparison (e.g. g vs ml, g vs pcs).
 * Returns true when at least two options with quantity have different categories.
 */
export function hasCrossCategoryUnits(options: ProductOption[]): boolean {
  const categories = new Set<QuantityCategory>();
  for (const opt of options) {
    if (safeNumber(opt.quantityValue) > 0) {
      categories.add(unitCategory(opt.quantityUnit));
      if (categories.size > 1) return true;
    }
  }
  return false;
}
