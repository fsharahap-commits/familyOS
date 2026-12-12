'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Empty } from '@/components/ui';
import { useFamily } from '@/lib/family';
import { calcKpr, dsr, type KprScheme } from '@/lib/kpr';
import { rp } from '@/lib/format';

const num = (s: string) => Number(s.replace(/[^\d,.]/g, '').replace(/\./g, '').replace(',', '.')) || 0;

export default function KprPage() {
  const { isParent } = useFamily();
  const [scheme, setScheme] = useState<KprScheme>('fixed-floating');
  const [harga, setHarga] = useState('1000000000');
  const [dp, setDp] = useState('20');
  const [tenor, setTenor] = useState('20');
  const [r1, setR1] = useState('5,5');
  const [fix, setFix] = useState('3');
  const [r2, setR2] = useState('11');
  const [income, setIncome] = useState('25000000');

  const plafon = num(harga) * (1 - num(dp) / 100);
  const res = useMemo(() => calcKpr({ scheme, plafon, tenorYears: num(tenor) || 1, rate1: num(r1), fixYears: Math.min(num(fix), num(tenor)), rate2: num(r2) }), [scheme, plafon, tenor, r1, fix, r2]);
  const d = dsr(res.max, num(income));

  if (!isParent) return <main className="page"><h1 className="h1">Kalkulator KPR</h1><Empty title="Khusus orang tua" text="Fitur ini hanya untuk akun orang tua." /></main>;

  const F = ({ label, value, set, suffix, money }: { label: string; value: string; set: (v: string) => void; suffix?: string; money?: boolean }) => (
    <label className="field grow"><span className="label">{label}</span>
      <div style={{ position: 'relative' }}>
        <input className="input" inputMode="decimal" value={money ? Number(value || 0).toLocaleString('id-ID') : value} onChange={(e) => set(money ? e.target.value.replace(/\D/g, '') : e.target.value)} style={{ paddingRight: suffix ? 46 : undefined }} />
        {suffix && <span className="muted label" style={{ position: 'absolute', right: 14, top: 15 }}>{suffix}</span>}
      </div>
    </label>
  );

  const color = d.level === 'aman' ? 'var(--ok-text)' : d.level === 'waspada' ? 'var(--sun-text)' : 'var(--danger-text)';
  const bg = d.level === 'aman' ? 'var(--ok-soft)' : d.level === 'waspada' ? 'var(--sun-soft)' : 'var(--danger-soft)';

  return (
    <main className="page">
      <header className="enter"><Link href="/lainnya" className="link">‹ Lainnya</Link><h1 className="h1">Kalkulator KPR</h1></header>

      <div className="seg enter">{([['fixed-floating', 'Fixed→Floating'], ['fixed', 'Fixed penuh'], ['flat', 'Flat']] as const).map(([k, l]) => <button key={k} aria-pressed={scheme === k} onClick={() => setScheme(k)}>{l}</button>)}</div>

      <section className="card col enter" style={{ gap: 12 }}>
        {F({ label: 'Harga rumah', value: harga, set: setHarga, money: true })}
        <div className="row">{F({ label: 'Uang muka', value: dp, set: setDp, suffix: '%' })}{F({ label: 'Tenor', value: tenor, set: setTenor, suffix: 'thn' })}</div>
        <div className="row">
          {F({ label: scheme === 'fixed-floating' ? 'Bunga fixed' : 'Bunga', value: r1, set: setR1, suffix: '%' })}
          {scheme === 'fixed-floating' && F({ label: 'Masa fixed', value: fix, set: setFix, suffix: 'thn' })}
        </div>
        {scheme === 'fixed-floating' && F({ label: 'Asumsi bunga floating', value: r2, set: setR2, suffix: '%' })}
        {F({ label: 'Penghasilan gabungan / bulan', value: income, set: setIncome, money: true })}
      </section>

      <section className="hero enter">
        <span className="blob" style={{ width: 160, height: 160, right: -40, top: -50, background: 'var(--mint)', opacity: 0.16 }} />
        <span className="overline muted">CICILAN {scheme === 'fixed-floating' ? `${res.fixYears} TAHUN PERTAMA` : 'PER BULAN'}</span>
        <span className="display">{rp(res.a1)}</span>
        {scheme === 'fixed-floating' && res.floatYears > 0 && <span className="muted">Lalu ± {rp(res.a2)} / bulan selama {res.floatYears} tahun (floating {r2}%)</span>}
        <span className="row" style={{ gap: 8 }}>
          <span className="stat"><span className="caption muted">Pinjaman</span><br /><b>{rp(plafon)}</b></span>
          <span className="stat"><span className="caption muted">Total bunga</span><br /><b>{rp(res.interest)}</b></span>
        </span>
      </section>

      <section className="card row enter" style={{ background: bg, borderColor: 'transparent' }}>
        <div className="grow">
          <p className="overline" style={{ color }}>RASIO CICILAN (DSR) · {d.level.toUpperCase()}</p>
          <p className="b" style={{ fontSize: 22, color }}>{d.value.toFixed(1)}%</p>
          <p className="caption muted">Dihitung dari cicilan tertinggi. Bank umumnya mensyaratkan maksimal 30–40% dari penghasilan.</p>
        </div>
      </section>
      <p className="caption muted">Simulasi saja. Bunga floating aktual mengikuti bank dan bisa berbeda.</p>
    </main>
  );
}
