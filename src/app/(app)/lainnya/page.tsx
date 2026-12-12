'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon, type IconName } from '@/components/Icon';
import { Avatar } from '@/components/ui';
import { useFamily } from '@/lib/family';
import { supabase } from '@/lib/supabase';

const SOON: { label: string; icon: IconName }[] = [
  { label: 'Utang piutang', icon: 'piggy' }, { label: 'Aset & investasi', icon: 'gold' }, { label: 'Rumah & kendaraan', icon: 'wrench' },
  { label: 'Berdua', icon: 'heart' }, { label: 'Asisten AI', icon: 'ai' }, { label: 'Jurnal', icon: 'book' }, { label: 'Dokumen', icon: 'folder' }
];

export default function LainnyaPage() {
  const { me, isParent, household, members, showToast } = useFamily();
  const [theme, setTheme] = useState('auto');
  useEffect(() => { try { setTheme(localStorage.getItem('fos-theme') || 'auto'); } catch {} }, []);

  function applyTheme(t: string) {
    setTheme(t);
    try { localStorage.setItem('fos-theme', t); } catch {}
    const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }

  async function copy(code: string, who: string) {
    const text = `Gabung ke rumah "${household?.name}" di Family OS (${location.origin}). Kode ${who}: ${code}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); showToast('Undangan disalin'); }
    } catch {}
  }

  return (
    <main className="page">
      <header className="enter"><p className="caption muted">{household?.name}</p><h1 className="h1">Lainnya</h1></header>

      <section className="card row enter">
        <Avatar name={me?.display_name ?? '?'} index={members.findIndex((m) => m.id === me?.id)} size={52} />
        <div className="grow"><p className="b" style={{ fontSize: 17 }}>{me?.display_name}</p><p className="caption muted">{isParent ? 'Orang tua · akses penuh' : 'Anak · tanpa keuangan'}</p></div>
      </section>

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">Anggota ({members.length})</h2>
        <div className="card flush">
          {members.map((m, i) => (
            <div key={m.id} className="group-row"><Avatar name={m.display_name} index={i} size={36} /><span className="grow b">{m.display_name}</span><span className="pill" style={{ background: m.role === 'parent' ? 'var(--primary-soft)' : 'var(--sun-soft)', color: m.role === 'parent' ? 'var(--primary-text)' : 'var(--sun-text)' }}>{m.role === 'parent' ? 'Orang tua' : 'Anak'}</span></div>
          ))}
        </div>
        {isParent && household && (
          <div className="row">
            {[{ who: 'orang tua', code: household.invite_parent, icon: 'people' as IconName }, { who: 'anak', code: household.invite_child, icon: 'school' as IconName }].map((c) => (
              <button key={c.who} className="card grow press col" style={{ gap: 6, alignItems: 'flex-start', textAlign: 'left' }} onClick={() => copy(c.code, c.who)}>
                <Icon name={c.icon} size={36} />
                <span className="caption muted">Kode {c.who}</span>
                <span className="b" style={{ fontSize: 20, letterSpacing: '.18em' }}>{c.code}</span>
                <span className="caption" style={{ color: 'var(--primary-text)', fontWeight: 800 }}>Bagikan</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {isParent && (
        <section className="col enter" style={{ gap: 10 }}>
          <h2 className="h2">Alat keuangan</h2>
          <Link href="/kpr" className="card row press" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Icon name="kpr" size={44} /><div className="grow"><p className="b">Kalkulator KPR</p><p className="caption muted">Fixed-floating, cicilan, DSR</p></div><span className="muted">›</span>
          </Link>
        </section>
      )}

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">Tampilan</h2>
        <div className="seg">{[['auto', 'Otomatis'], ['light', 'Terang'], ['dark', 'Gelap']].map(([k, l]) => <button key={k} aria-pressed={theme === k} onClick={() => applyTheme(k)}>{l}</button>)}</div>
      </section>

      <section className="card col enter" style={{ gap: 8 }}>
        <div className="row"><Icon name="finger" size={40} /><p className="b grow">Pasang di layar HP</p></div>
        <p className="caption muted"><b>Android (Chrome):</b> menu ⋮ → “Tambahkan ke layar utama”.<br /><b>iPhone (Safari):</b> tombol Bagikan → “Tambah ke Layar Utama”. Aplikasi akan terbuka layar penuh seperti app biasa.</p>
      </section>

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">Segera hadir</h2>
        <div className="row wrap" style={{ gap: 10 }}>
          {SOON.map((s) => <div key={s.label} className="card col" style={{ width: 'calc(50% - 5px)', gap: 8, padding: 14 }}><Icon name={s.icon} size={40} /><span className="label">{s.label}</span></div>)}
        </div>
      </section>

      <button className="btn secondary block" style={{ color: 'var(--danger-text)' }} onClick={() => supabase().auth.signOut()}>Keluar</button>
    </main>
  );
}
