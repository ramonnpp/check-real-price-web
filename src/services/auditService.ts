import type { PromoTrap, UnitType } from '../types';

export interface AuditResult {
  itemName: string;
  extracted: {
    base_price: number;
    shipping_fee: number;
    direct_discount: number;
    cashback_coins: number;
    quantity_value: number;
    quantity_unit: UnitType;
  };
  trap_alerts: PromoTrap[];
  verdict_note: string;
}

/**
 * Sprint 1: mock audit — regex sederhana untuk angka Rupiah & kuantitas.
 * Sprint 4 mengganti dengan AI API via serverless bridge.
 */
export async function auditPromoText(text: string): Promise<AuditResult> {
  // Simulasi latency API
  await new Promise((r) => setTimeout(r, 600));

  const rupiah = [...text.matchAll(/rp\s*([\d.,]+)/gi)]
    .map((m) => Number(m[1].replace(/[.,]/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);

  const qtyMatch = text.match(/(\d+(?:[.,]\d+)?)\s*(kg|gr?|g|ml|l|pcs|btg|lembar)/i);
  const unitRaw = qtyMatch?.[2]?.toLowerCase() ?? 'pcs';
  const unitMap: Record<string, UnitType> = {
    kg: 'kg',
    g: 'g',
    gr: 'g',
    ml: 'ml',
    l: 'l',
    pcs: 'pcs',
  };
  const quantityUnit = unitMap[unitRaw] ?? 'pcs';
  const quantity_value = qtyMatch ? Number(qtyMatch[1].replace(',', '.')) : 0;

  const hasCashback = /cashback|koin|coin/i.test(text);
  const hasMinSpend = /min(imal)?\.?\s*(belanja|rp)/i.test(text);
  const hasStrikethrough = /coret|diskon\s*\d+%|discount/i.test(text);

  const traps: PromoTrap[] = [];
  if (hasMinSpend) {
    traps.push({
      severity: 'high',
      type: 'min_spend_trap',
      title: 'Syarat Minimum Belanja',
      explanation: 'Terdeteksi syarat minimum belanja untuk promo (mis. gratis ongkir). Cek apakah total belanjamu mencapainya.',
    });
  }
  if (hasCashback) {
    traps.push({
      severity: 'medium',
      type: 'cashback_illusion',
      title: 'Cashback Bukan Potongan Tunai',
      explanation: 'Cashback/koin hanya berguna untuk belanja berikutnya — masukkan di kolom terpisah, bukan diskon.',
    });
  }
  if (hasStrikethrough) {
    traps.push({
      severity: 'low',
      type: 'fake_discount',
      title: 'Diskon Perlu Diverifikasi',
      explanation: 'Harga sebelum diskon bisa jadi tidak pernah benar-benar terjual. Fokus pada harga per satuan.',
    });
  }

  return {
    itemName: text.trim().split('\n')[0]?.slice(0, 60) ?? 'Promo',
    extracted: {
      base_price: rupiah[0] ?? 0,
      shipping_fee: rupiah[1] ?? 0,
      direct_discount: rupiah[2] ?? 0,
      cashback_coins: hasCashback ? (rupiah[3] ?? 0) : 0,
      quantity_value,
      quantity_unit: quantity_value > 0 ? quantityUnit : 'pcs',
    },
    trap_alerts: traps,
    verdict_note:
      traps.length > 0
        ? 'Ada potensi jebakan promo. Periksa alert di bawah sebelum checkout.'
        : 'Tidak ada pola jebakan jelas terdeteksi. Tetap cek harga per satuan.',
  };
}
