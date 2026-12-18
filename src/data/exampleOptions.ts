import type { PromoTrap } from '../types';

export interface ExampleOptionSpec {
  name: string;
  basePrice: number;
  quantityValue: number;
  quantityUnit: 'g' | 'kg' | 'ml' | 'l' | 'pcs';
  shippingFee: number;
  directDiscount: number;
  cashbackCoins: number;
  traps: PromoTrap[];
}

export const exampleOptions: ExampleOptionSpec[] = [
  {
    name: 'Bundle 2 pcs',
    basePrice: 85000,
    quantityValue: 200,
    quantityUnit: 'ml',
    shippingFee: 12000,
    directDiscount: 10000,
    cashbackCoins: 5000,
    traps: [
      {
        severity: 'high',
        type: 'min_spend_trap',
        title: 'Syarat Gratis Ongkir Menjebak',
        explanation: 'Gratis ongkir baru aktif di belanja Rp100.000 — total belanjamu Rp87.000, jadi ongkir tetap kena.',
      },
      {
        severity: 'medium',
        type: 'cashback_illusion',
        title: 'Cashback Koin Bukan Potongan Tunai',
        explanation: 'Cashback 5.000 berupa koin, hanya bisa dipakai belanja lagi — bukan uang kembali.',
      },
    ],
  },
  {
    name: 'Refill 100ml',
    basePrice: 45000,
    quantityValue: 100,
    quantityUnit: 'ml',
    shippingFee: 15000,
    directDiscount: 0,
    cashbackCoins: 0,
    traps: [
      {
        severity: 'low',
        type: 'fake_discount',
        title: 'Harga Coret Meragukan',
        explanation: 'Harga sebelum diskon tidak jelas pernah terjual di harga tersebut. Bandingkan per 100ml, bukan per pack.',
      },
    ],
  },
];
