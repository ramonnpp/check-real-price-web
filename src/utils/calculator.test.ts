import {
  calculateOption,
  hasCrossCategoryUnits,
  normalizeQuantity,
  rankOptions,
  safeNumber,
  unitCategory,
  unitPriceLabelFor,
} from './calculator';
import type { ProductOption } from '../types';

let failures = 0;

function check(desc: string, actual: unknown, expected: unknown, tolerance = 0.0001): void {
  const pass =
    typeof actual === 'number' && typeof expected === 'number'
      ? Math.abs((actual as number) - (expected as number)) <= tolerance
      : actual === expected;
  if (!pass) {
    failures++;
    console.error(`FAIL: ${desc} — expected ${expected}, got ${actual}`);
  } else {
    console.log(`ok: ${desc}`);
  }
}

function opt(partial: Partial<ProductOption>): ProductOption {
  return {
    id: 'x',
    label: 'Opsi A',
    name: '',
    basePrice: 0,
    quantityValue: 0,
    quantityUnit: 'g',
    shippingFee: 0,
    directDiscount: 0,
    cashbackCoins: 0,
    traps: [],
    ...partial,
  };
}

// --- safeNumber ---
check('safeNumber empty string', safeNumber(''), 0);
check('safeNumber NaN', safeNumber(NaN), 0);
check('safeNumber negative', safeNumber(-5), 0);
check('safeNumber valid', safeNumber('12000'), 12000);
check('safeNumber Infinity', safeNumber(Infinity), 0);

// --- conversions ---
check('kg->g', normalizeQuantity(1.5, 'kg'), 1500);
check('l->ml', normalizeQuantity(0.5, 'l'), 500);
check('g stays', normalizeQuantity(250, 'g'), 250);
check('pcs stays', normalizeQuantity(3, 'pcs'), 3);
check('unitCategory kg', unitCategory('kg'), 'weight');
check('unitCategory l', unitCategory('l'), 'volume');
check('unitCategory pcs', unitCategory('pcs'), 'count');
check('label kg', unitPriceLabelFor('kg'), '100g');
check('label l', unitPriceLabelFor('l'), '100ml');
check('label pcs', unitPriceLabelFor('pcs'), '1 pcs');

// --- bundle vs refill (PRD example scale) ---
const bundle = opt({
  id: 'a',
  basePrice: 85000,
  shippingFee: 12000,
  directDiscount: 10000,
  cashbackCoins: 5000,
  quantityValue: 200,
  quantityUnit: 'ml',
});
const bundleResult = calculateOption(bundle);
check('bundle realCashPrice', bundleResult.realCashPrice, 87000); // 85000+12000-10000
check('bundle effectivePrice', bundleResult.effectivePrice, 82000); // 87000-5000
check('bundle unitPrice per 100ml', bundleResult.unitPrice, 43500); // 87000/2
check('bundle no needsQuantity', bundleResult.needsQuantity, false);

const refill = opt({
  id: 'b',
  label: 'Opsi B',
  basePrice: 45000,
  shippingFee: 15000,
  quantityValue: 100,
  quantityUnit: 'ml',
});
const refillResult = calculateOption(refill);
check('refill realCashPrice', refillResult.realCashPrice, 60000);
check('refill unitPrice per 100ml', refillResult.unitPrice, 60000);

const ranked = rankOptions([bundle, refill]);
check('winner is bundle', ranked[0].option.id, 'a');
check('winner rank 1', ranked[0].rank, 1);
check('refill +37.93% vs winner', ranked[1].percentVsWinner, 37.931, 0.01);

// --- kg vs g same category, no NaN ---
const kgOption = opt({ basePrice: 30000, quantityValue: 1, quantityUnit: 'kg' });
const gOption = opt({ id: 'b', label: 'Opsi B', basePrice: 4000, quantityValue: 100, quantityUnit: 'g' });
const kgResult = calculateOption(kgOption);
check('kg unitPrice per 100g', kgResult.unitPrice, 3000); // 30000/10
check('g unitPrice per 100g', calculateOption(gOption).unitPrice, 4000);
check('kg vs g same category', hasCrossCategoryUnits([kgOption, gOption]), false);

// --- cross category detection ---
check('g vs ml cross', hasCrossCategoryUnits([kgOption, refill]), true);
check('g vs pcs cross', hasCrossCategoryUnits([kgOption, opt({ id: 'c', quantityValue: 2, quantityUnit: 'pcs' })]), true);
check('missing quantity ignored in cross check', hasCrossCategoryUnits([kgOption, opt({ id: 'd', quantityValue: 0, quantityUnit: 'pcs' })]), false);

// --- edge cases: zero quantity, negative clamp, empty inputs ---
const noQty = opt({ basePrice: 50000, quantityValue: 0 });
const noQtyResult = calculateOption(noQty);
check('zero quantity needsQuantity', noQtyResult.needsQuantity, true);
check('zero quantity unitPrice 0', noQtyResult.unitPrice, 0);
check('zero quantity realCashPrice still computed', noQtyResult.realCashPrice, 50000);

const negative = opt({ basePrice: -100, shippingFee: -5, directDiscount: -10, cashbackCoins: -3, quantityValue: -2 });
const negResult = calculateOption(negative);
check('all negative -> realCashPrice 0', negResult.realCashPrice, 0);
check('all negative -> no NaN', Number.isNaN(negResult.unitPrice), false);
check('all negative -> needsQuantity', negResult.needsQuantity, true);

const discountTooBig = opt({ basePrice: 10000, directDiscount: 50000, quantityValue: 1, quantityUnit: 'pcs' });
check('discount clamp at 0', calculateOption(discountTooBig).realCashPrice, 0);

const emptyOption = opt({});
const emptyResult = calculateOption(emptyOption);
check('empty option no NaN', Number.isNaN(emptyResult.realCashPrice), false);

const rankedEmpty = rankOptions([emptyOption]);
check('empty-only ranking: rank null', rankedEmpty[0].rank, null);
check('empty-only ranking: percentVsWinner null', rankedEmpty[0].percentVsWinner, null);

const rankedMixed = rankOptions([noQty, bundle, refill]);
check('mixed: valid first', rankedMixed[0].option.id, 'a');
check('mixed: invalid last', rankedMixed[2].option.id, 'x');

// --- tie handling ---
const tie1 = opt({ id: 't1', basePrice: 10000, quantityValue: 100, quantityUnit: 'g' });
const tie2 = opt({ id: 't2', label: 'Opsi B', basePrice: 10000, quantityValue: 100, quantityUnit: 'g' });
const rankedTie = rankOptions([tie1, tie2]);
check('tie: both price 0 diff', rankedTie[1].percentVsWinner, 0);
check('tie: ranks 1 and 2', `${rankedTie[0].rank}/${rankedTie[1].rank}`, '1/2');

// --- 5 options ordering ---
const five = [
  opt({ id: 'o1', basePrice: 50000, quantityValue: 500, quantityUnit: 'g' }), // 100/g unit: 10000
  opt({ id: 'o2', label: 'B', basePrice: 20000, quantityValue: 100, quantityUnit: 'g' }), // 20000
  opt({ id: 'o3', label: 'C', basePrice: 30000, quantityValue: 1, quantityUnit: 'kg' }), // 3000
  opt({ id: 'o4', label: 'D', basePrice: 10000, quantityValue: 10, quantityUnit: 'pcs' }), // 1000/pcs
  opt({ id: 'o5', label: 'E', basePrice: 5000, quantityValue: 0, quantityUnit: 'g' }), // invalid
];
const rankedFive = rankOptions(five);
check('five: winner o4', rankedFive[0].option.id, 'o4');
check('five: second o3', rankedFive[1].option.id, 'o3');
check('five: third o1', rankedFive[2].option.id, 'o1');
check('five: fourth o2', rankedFive[3].option.id, 'o2');
check('five: invalid last', rankedFive[4].option.id, 'o5');
check('five: ranks correct', rankedFive.map((r) => String(r.rank)).join(','), '1,2,3,4,null');

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} TEST(S) FAILED`);
if (typeof process !== 'undefined' && failures > 0) process.exit(1);
