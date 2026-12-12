'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Icon, type IconName } from '@/components/Icon';
import { AddSheet } from '@/components/AddSheet';
import { useFamily } from '@/lib/family';

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: '/', label: 'Beranda', icon: 'home' },
  { href: '/kalender', label: 'Kalender', icon: 'calendar' },
  { href: '/budget', label: 'Budget', icon: 'wallet' },
  { href: '/lainnya', label: 'Lainnya', icon: 'grid' }
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { status, error, openSheet, toast, hideToast, reload } = useFamily();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (status === 'signedOut' || status === 'unconfigured') router.replace('/login');
    if (status === 'noHousehold') router.replace('/onboarding');
  }, [status, router]);

  if (status === 'error') {
    return (
      <main className="auth">
        <h1 className="h1">Gagal memuat data</h1>
        <p className="muted">{error}</p>
        <p className="caption muted">Pastikan file supabase/schema.sql sudah dijalankan di SQL Editor Supabase.</p>
        <button className="btn primary" onClick={() => reload()}>Coba lagi</button>
      </main>
    );
  }
  if (status !== 'ready') {
    return <main className="auth" aria-busy="true"><div className="row" style={{ justifyContent: 'center' }}><Icon name="home" size={56} /></div><p className="muted" style={{ textAlign: 'center' }}>Memuat rumah Anda…</p></main>;
  }

  const left = NAV.slice(0, 2), right = NAV.slice(2);
  const link = (n: (typeof NAV)[number]) => {
    const active = n.href === '/' ? path === '/' : path.startsWith(n.href);
    return (
      <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined} className="press">
        <Icon name={n.icon} size={26} tile={false} mono={!active} />
        {n.label}
      </Link>
    );
  };

  return (
    <div className="app">
      {children}
      <nav className="nav" aria-label="Navigasi utama">
        {left.map(link)}
        <button className="fab press" aria-label="Tambah cepat" onClick={() => openSheet({ kind: 'add' })}>
          <svg width={26} height={26} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" /></svg>
        </button>
        {right.map(link)}
      </nav>
      <AddSheet />
      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <span className="grow label" style={{ color: '#fff' }}>{toast.text}</span>
          {toast.undo && <button className="btn small" style={{ background: 'rgba(255,255,255,.14)', color: 'var(--mint)' }} onClick={async () => { const u = toast.undo; hideToast(); await u?.(); }}>Urungkan</button>}
        </div>
      )}
    </div>
  );
}
