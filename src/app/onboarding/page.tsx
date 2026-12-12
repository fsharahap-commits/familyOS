'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { supabase } from '@/lib/supabase';
import { useFamily } from '@/lib/family';

export default function OnboardingPage() {
  const router = useRouter();
  const { status, reload } = useFamily();
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [family, setFamily] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'signedOut') router.replace('/login');
    if (status === 'ready') router.replace('/');
  }, [status, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) { setErr('Isi nama panggilan Anda.'); return; }
    setBusy(true);
    const sb = supabase();
    const { error } = mode === 'create'
      ? await sb.rpc('create_household', { p_name: family.trim() || `Keluarga ${name.trim()}`, p_display_name: name.trim() })
      : await sb.rpc('join_household', { p_code: code.trim().toUpperCase(), p_display_name: name.trim() });
    setBusy(false);
    if (error) { setErr(/invalid|tidak|not found/i.test(error.message) ? 'Kode undangan tidak ditemukan. Periksa lagi 6 karakternya.' : error.message); return; }
    await reload();
    router.replace('/');
  }

  return (
    <main className="auth enter">
      <div className="col" style={{ gap: 14, alignItems: 'flex-start' }}>
        <Icon name="people" size={64} />
        <h1 className="h1">Siapkan rumah Anda</h1>
        <p className="muted">Buat rumah baru, atau gabung ke rumah pasangan/orang tua dengan kode undangan.</p>
      </div>
      <div className="seg" role="group" aria-label="Pilih cara">
        <button aria-pressed={mode === 'create'} onClick={() => setMode('create')}>Buat rumah baru</button>
        <button aria-pressed={mode === 'join'} onClick={() => setMode('join')}>Punya kode</button>
      </div>
      <form onSubmit={submit} className="col" style={{ gap: 12 }}>
        <label className="field"><span className="label">Nama panggilan Anda</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Ayah, Bunda, Rafael" />
        </label>
        {mode === 'create' ? (
          <label className="field"><span className="label">Nama rumah (opsional)</span>
            <input className="input" value={family} onChange={(e) => setFamily(e.target.value)} placeholder="mis. Keluarga Harahap" />
          </label>
        ) : (
          <label className="field"><span className="label">Kode undangan</span>
            <input className="input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="6 karakter" style={{ letterSpacing: '.2em', fontWeight: 800 }} />
            <span className="caption muted">Kode orang tua memberi akses penuh; kode anak menyembunyikan keuangan.</span>
          </label>
        )}
        {err && <p className="error-text" role="alert">{err}</p>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Menyiapkan…' : mode === 'create' ? 'Buat rumah' : 'Gabung'}</button>
        <button type="button" className="btn secondary block" onClick={() => supabase().auth.signOut()}>Keluar akun</button>
      </form>
    </main>
  );
}
