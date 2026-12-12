export type KprScheme = 'fixed-floating' | 'fixed' | 'flat';
export interface KprInput { scheme: KprScheme; plafon: number; tenorYears: number; rate1: number; fixYears: number; rate2: number }

/** Angsuran anuitas: P × r / (1 − (1 + r)^−n) */
export const annuity = (p: number, ratePerYear: number, months: number) => {
  const r = ratePerYear / 1200;
  if (months <= 0) return 0;
  return r === 0 ? p / months : (p * r) / (1 - Math.pow(1 + r, -months));
};

const balanceAfter = (p: number, ratePerYear: number, a: number, m: number) => {
  const r = ratePerYear / 1200;
  if (r === 0) return p - a * m;
  const g = Math.pow(1 + r, m);
  return p * g - (a * (g - 1)) / r;
};

export const calcKpr = (k: KprInput) => {
  const P = Math.max(0, k.plafon || 0);
  const tenor = Math.max(2, Math.round(k.tenorYears || 2));
  const n = tenor * 12;
  if (k.scheme === 'flat') {
    const a = (P + P * (k.rate1 / 100) * tenor) / n;
    return { a1: a, a2: 0, total: a * n, interest: a * n - P, floating: false, max: a, fixYears: tenor, floatYears: 0 };
  }
  if (k.scheme === 'fixed') {
    const a = annuity(P, k.rate1, n);
    return { a1: a, a2: 0, total: a * n, interest: a * n - P, floating: false, max: a, fixYears: tenor, floatYears: 0 };
  }
  const fy = Math.min(Math.max(1, Math.round(k.fixYears || 1)), tenor - 1);
  const m = fy * 12;
  const a1 = annuity(P, k.rate1, n);
  const a2 = annuity(balanceAfter(P, k.rate1, a1, m), k.rate2, n - m);
  const total = a1 * m + a2 * (n - m);
  return { a1, a2, total, interest: total - P, floating: true, max: Math.max(a1, a2), fixYears: fy, floatYears: tenor - fy };
};

export const dsr = (installment: number, income: number) => {
  const value = income > 0 ? (installment / income) * 100 : 0;
  return { value, level: value <= 30 ? 'aman' : value <= 40 ? 'waspada' : 'berisiko' } as const;
};
