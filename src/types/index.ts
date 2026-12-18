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
