'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { supabase } from '@/lib/supabase';
import { useFamily } from '@/lib/family';

export default function LoginPage() {
  const router = useRouter();
  const { status } = useFamily();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (status === 'ready') router.replace('/');
    if (status === 'noHousehold') router.replace('/onboarding');
  }, [status, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (password.length < 6) { setMsg({ ok: false, text: 'Kata sandi minimal 6 karakter.' }); return; }
    setBusy(true);
    const sb = supabase();
    if (mode === 'in') {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (error) setMsg({ ok: false, text: error.message === 'Invalid login credentials' ? 'Email atau kata sandi salah.' : error.message });
    } else {
      const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
      if (error) setMsg({ ok: false, text: error.message });
      else if (!data.session) setMsg({ ok: true, text: 'Akun dibuat. Cek email Anda dan klik tautan konfirmasi, lalu masuk di sini.' });
    }
    setBusy(false);
  }

  if (status === 'unconfigured') {
    return (
      <main className="auth">
        <h1 className="h1">Belum tersambung ke database</h1>
        <p className="muted">Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di Environment Variables Vercel (atau file .env.local), lalu deploy ulang.</p>
      </main>
    );
  }

  return (
    <main className="auth enter">
      <div className="col" style={{ gap: 14, alignItems: 'flex-start' }}>
        <Icon name="home" size={64} />
        <h1 className="h1">{mode === 'in' ? 'Selamat datang kembali' : 'Buat akun Family OS'}</h1>
        <p className="muted">Satu tempat untuk budget, tagihan, agenda, dan tantangan keluarga.</p>
      </div>
      <div className="seg" role="group" aria-label="Pilih mode">
        <button aria-pressed={mode === 'in'} onClick={() => { setMode('in'); setMsg(null); }}>Masuk</button>
        <button aria-pressed={mode === 'up'} onClick={() => { setMode('up'); setMsg(null); }}>Daftar</button>
      </div>
      <form onSubmit={submit} className="col" style={{ gap: 12 }}>
        <label className="field"><span className="label">Email</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
        </label>
        <label className="field"><span className="label">Kata sandi</span>
          <input className="input" type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" />
        </label>
        {msg && <p className={msg.ok ? 'label' : 'error-text'} style={msg.ok ? { color: 'var(--ok-text)' } : undefined} role="status">{msg.text}</p>}
        <button className="btn primary block" disabled={busy || status === 'loading'}>{busy ? 'Memproses…' : mode === 'in' ? 'Masuk' : 'Daftar'}</button>
      </form>
    </main>
  );
}
