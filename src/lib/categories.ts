import type { IconName } from '@/components/Icon';

export type CategoryKey = 'makan' | 'tagihan' | 'pendidikan' | 'transport' | 'kesehatan' | 'hiburan' | 'lain';

export const CATEGORIES: { key: CategoryKey; name: string; icon: IconName; defaultLimit: number }[] = [
  { key: 'makan', name: 'Makan & Dapur', icon: 'cart', defaultLimit: 4_000_000 },
  { key: 'tagihan', name: 'Tagihan', icon: 'bolt', defaultLimit: 2_500_000 },
  { key: 'pendidikan', name: 'Pendidikan', icon: 'school', defaultLimit: 3_000_000 },
  { key: 'transport', name: 'Transportasi', icon: 'fuel', defaultLimit: 1_500_000 },
  { key: 'kesehatan', name: 'Kesehatan', icon: 'pill', defaultLimit: 750_000 },
  { key: 'hiburan', name: 'Hiburan', icon: 'clapper', defaultLimit: 1_000_000 },
  { key: 'lain', name: 'Rumah & Lainnya', icon: 'wrench', defaultLimit: 750_000 }
];

export const category = (key: string) => CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];

/** Ikon untuk item jadwal berdasarkan judul/kategori */
export const scheduleIcon = (title: string, kind: string, cat?: string | null): IconName => {
  const t = title.toLowerCase();
  if (/listrik|pln|token/.test(t)) return 'bolt';
  if (/internet|wifi/.test(t)) return 'wifi';
  if (/air|pdam|toren/.test(t)) return 'drop';
  if (/spp|sekolah|les|ujian|rapor|tugas|prakarya/.test(t)) return 'school';
  if (/motor/.test(t)) return 'motor';
  if (/mobil|stnk|pajak kendaraan/.test(t)) return 'car';
  if (/ac\b|cuci ac/.test(t)) return 'snow';
  if (/ulang tahun|ultah/.test(t)) return 'gift';
  if (/lomba|mewarnai/.test(t)) return 'palette';
  if (/date|kencan|berdua/.test(t)) return 'heart';
  if (/kantor|rapat|meeting/.test(t)) return 'briefcase';
  if (/kpr|cicilan|angsuran/.test(t)) return 'kpr';
  if (kind === 'bill') return cat ? category(cat).icon : 'receipt';
  if (kind === 'maint') return 'wrench';
  return 'calendar';
};
