import type { LeaderboardEntry, ProductOption } from '../types';
import { calculateOption, rankOptions } from './calculator';

/** Ringkasan teks siap kirim WhatsApp (PRD §3.5 Copy Summary). */
export function buildSummaryText(entries: LeaderboardEntry[]): string {
  const ranked = rankOptions(entries.map((e) => e.option));
  const lines: string[] = ['📊 *Check Real Price*', ''];

  ranked.forEach((e) => {
    if (e.rank === null) {
      lines.push(`• ${label(e.option)} — isi berat/jumlah dulu`);
      return;
    }
    const medal = e.rank === 1 ? '🏆' : `${e.rank}.`;
    const pct =
      e.rank > 1 && e.percentVsWinner !== null
        ? ` (+${e.percentVsWinner.toFixed(1)}%)`
        : '';
    lines.push(
      `${medal} ${label(e.option)}: Rp ${e.result.realCashPrice.toLocaleString('id-ID')} → ${formatUnit(e)}${pct}`,
    );
  });

  lines.push('');
  lines.push('*Real Cash Price* = harga + ongkir − diskon tunai.');
  lines.push('Koin/cashback TIDAK dihitung sebagai potongan tunai.');
  lines.push('Dibuat dengan checkrealprice.web.app');
  return lines.join('\n');
}

function label(o: ProductOption): string {
  return o.name ? `${o.label} (${o.name})` : o.label;
}

function formatUnit(e: { result: ReturnType<typeof calculateOption> }): string {
  if (e.result.needsQuantity) return '—';
  return `Rp ${e.result.unitPrice.toLocaleString('id-ID', { maximumFractionDigits: 2 })}/${e.result.unitPriceLabel}`;
}
