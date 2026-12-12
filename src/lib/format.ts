export const rp = (n: number): string => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');

export const rpShort = (n: number): string => {
  const v = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (v >= 1e9) return sign + 'Rp ' + (v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
  if (v >= 1e6) return sign + 'Rp ' + (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (v >= 1e3) return sign + 'Rp ' + Math.round(v / 1e3).toLocaleString('id-ID') + ' rb';
  return sign + rp(v);
};

export const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const DAY_LONG = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTH_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number): Date => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const todayISO = () => toISO(new Date());
export const monthStartISO = (d = new Date()) => toISO(new Date(d.getFullYear(), d.getMonth(), 1));
export const daysLeftInMonth = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate();
export const longDate = (d: Date) => `${DAY_LONG[d.getDay()]}, ${d.getDate()} ${MONTH_LONG[d.getMonth()]}`;

export const relativeDay = (iso: string, today = new Date()): string => {
  const diff = Math.round((fromISO(iso).getTime() - fromISO(toISO(today)).getTime()) / 86400000);
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  if (diff === -1) return 'Kemarin';
  if (diff > 1 && diff <= 6) return `${diff} hari lagi`;
  if (diff < -1) return `Terlambat ${-diff} hari`;
  const d = fromISO(iso);
  return `${DAY_SHORT[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
};

export const greeting = (d = new Date()) => {
  const h = d.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
};
