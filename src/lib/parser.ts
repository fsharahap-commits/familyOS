import { category, type CategoryKey } from './categories';
import { MONTH_LONG, toISO } from './format';

export type Parsed =
  | { kind: 'tx'; title: string; amount: number; category: CategoryKey; account: string }
  | { kind: 'rem'; title: string; date: string | null; dueLabel: string };

const KEYWORDS: [CategoryKey, RegExp][] = [
  ['tagihan', /(listrik|pln|pdam|air|internet|wifi|pulsa|token|bpjs)/],
  ['pendidikan', /(spp|sekolah|buku|les|kursus|seragam)/],
  ['transport', /(bensin|pertalite|pertamax|parkir|tol|grab|gojek|ojek|servis|bengkel)/],
  ['kesehatan', /(obat|dokter|apotek|klinik|vitamin)/],
  ['hiburan', /(nonton|bioskop|liburan|wisata|jalan|streaming)/],
  ['makan', /(makan|resto|belanja|sayur|beras|kopi|jajan|supermarket|minimarket|galon|gas)/]
];
const ACCOUNTS: Record<string, string> = {
  bca: 'BCA', mandiri: 'Mandiri', bri: 'BRI', bni: 'BNI', gopay: 'GoPay', ovo: 'OVO', dana: 'DANA',
  shopeepay: 'ShopeePay', tunai: 'Tunai', cash: 'Tunai', 'kartu kredit': 'Kartu kredit'
};
const MONTHS: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, jun: 5, jul: 6, agu: 7, agt: 7, sep: 8, okt: 9, nov: 10, des: 11 };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * Pencatat cepat berbasis aturan (offline). Contoh:
 * "bayar listrik 450rb pakai BCA" → transaksi; "Ingatkan bayar PBB 15 Des" → reminder.
 */
export function parseQuick(text: string, today = new Date()): Parsed | null {
  const raw = text.trim();
  const t = raw.toLowerCase();
  if (!raw) return null;

  if (/(ingatkan|reminder|pengingat)/.test(t)) {
    let title = raw.replace(/^(tolong\s+)?(ingatkan|reminder|pengingat)\s*(saya\s+|aku\s+|kami\s+)?(untuk\s+)?/i, '').trim();
    const dm = t.match(/(\d{1,2})\s*(jan|feb|mar|apr|mei|jun|jul|agu|agt|sep|okt|nov|des)[a-z]*/);
    let date: string | null = null;
    let dueLabel = 'Tanggal belum ditentukan';
    if (dm) {
      title = title.replace(new RegExp('\\s*(tgl\\s*|tanggal\\s*)?' + dm[0] + '.*$', 'i'), '').trim();
      const month = MONTHS[dm[2]];
      const year = month < today.getMonth() ? today.getFullYear() + 1 : today.getFullYear();
      const d = new Date(year, month, Number(dm[1]));
      date = toISO(d);
      dueLabel = `${d.getDate()} ${MONTH_LONG[month]}`;
    }
    return { kind: 'rem', title: cap(title) || 'Reminder baru', date, dueLabel };
  }

  const t2 = t.replace(/(\d)\.(\d{3})/g, '$1$2').replace(/(\d)\.(\d{3})/g, '$1$2');
  const m = t2.match(/(\d+(?:,\d+)?)\s*(jt|juta|rb|ribu|k)?\b/);
  if (!m || m.index === undefined) return null;
  let amount = parseFloat(m[1].replace(',', '.'));
  if (m[2] === 'jt' || m[2] === 'juta') amount *= 1e6;
  else if (m[2]) amount *= 1e3;
  if (!amount || amount <= 0) return null;
  let cat: CategoryKey = 'lain';
  for (const [k, re] of KEYWORDS) if (re.test(t)) { cat = k; break; }
  const am = t.match(/(bca|mandiri|bri|bni|gopay|ovo|dana|shopeepay|tunai|cash|kartu kredit)/);
  let title = t2.slice(0, m.index).replace(/^(bayar|beli|catat|tadi|habis)\s+/, '').trim();
  if (!title) title = category(cat).name;
  return { kind: 'tx', title: cap(title), amount: Math.round(amount), category: cat, account: am ? ACCOUNTS[am[1]] : 'Tunai' };
}
