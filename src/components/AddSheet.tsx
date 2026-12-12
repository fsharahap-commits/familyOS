'use client';

import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { Sheet } from './ui';
import { useFamily } from '@/lib/family';
import { CATEGORIES, type CategoryKey, scheduleIcon } from '@/lib/categories';
import { parseQuick } from '@/lib/parser';
import { addDays, longDate, fromISO, relativeDay, rp, toISO, todayISO } from '@/lib/format';

const ACCOUNTS = ['Tunai', 'Transfer', 'QRIS', 'Kartu'];
const digits = (s: string) => Number(s.replace(/\D/g, '')) || 0;

export function AddSheet() {
  const { sheet, openSheet, isParent, addTx, addItem, members, items, completeItem, deleteItem } = useFamily();
  const open = sheet !== null;
  const close = () => openSheet(null);

  if (sheet?.kind === 'item') {
    const it = items.find((x) => x.id === sheet.id);
    if (!it) return null;
    const owner = members.find((m) => m.id === it.owner)?.display_name ?? 'Keluarga';
    return (
      <Sheet open onClose={close} title="Detail agenda">
        <div className="row">
          <Icon name={scheduleIcon(it.title, it.kind, it.category)} size={52} />
          <div className="grow">
            <p className="b" style={{ fontSize: 17 }}>{it.title}</p>
            <p className="caption muted">{longDate(fromISO(it.due_on))}{it.time_label ? ` · ${it.time_label}` : ''} · {relativeDay(it.due_on)}</p>
          </div>
        </div>
        <div className="card flush">
          <div className="group-row"><span className="grow muted">Untuk</span><span className="b">{owner}</span></div>
          {it.amount ? <div className="group-row"><span className="grow muted">Nominal</span><span className="b">{rp(it.amount)}</span></div> : null}
          {it.parents_only && <div className="group-row"><span className="grow muted">Visibilitas</span><span className="b">Hanya orang tua</span></div>}
          <div className="group-row"><span className="grow muted">Status</span><span className="b">{it.done_at ? 'Selesai' : 'Belum'}</span></div>
        </div>
        {!it.done_at && (
          <button className="btn primary block" onClick={() => { completeItem(it.id); close(); }}>
            {it.kind === 'bill' && it.amount ? `Tandai lunas · catat ${rp(it.amount)}` : 'Tandai selesai'}
          </button>
        )}
        {isParent && <button className="btn secondary block" style={{ color: 'var(--danger-text)' }} onClick={() => deleteItem(it.id)}>Hapus agenda</button>}
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onClose={close} title="Tambah cepat">
      {open && <AddBody initial={sheet?.kind === 'tx' && isParent ? 'tx' : sheet?.kind === 'rem' ? 'rem' : 'quick'} isParent={isParent} onTx={addTx} onRem={addItem} />}
    </Sheet>
  );
}

function AddBody({ initial, isParent, onTx, onRem }: {
  initial: 'quick' | 'tx' | 'rem';
  isParent: boolean;
  onTx: ReturnType<typeof useFamily>['addTx'];
  onRem: ReturnType<typeof useFamily>['addItem'];
}) {
  const { members } = useFamily();
  const [tab, setTab] = useState(initial);
  const [text, setText] = useState('');
  const parsed = useMemo(() => (text.trim() ? parseQuick(text) : null), [text]);

  // Form transaksi
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState<CategoryKey>('makan');
  const [acc, setAcc] = useState('Tunai');
  const [err, setErr] = useState<string | null>(null);

  // Form reminder
  const [rTitle, setRTitle] = useState('');
  const [rDate, setRDate] = useState(toISO(addDays(new Date(), 1)));
  const [rTime, setRTime] = useState('');
  const [rOwner, setROwner] = useState('keluarga');
  const [rAmount, setRAmount] = useState('');
  const [rParents, setRParents] = useState(false);

  const tabs: { k: typeof tab; label: string }[] = [{ k: 'quick', label: 'Ketik cepat' }, ...(isParent ? [{ k: 'tx' as const, label: 'Transaksi' }] : []), { k: 'rem', label: 'Reminder' }];

  function saveQuick() {
    if (!parsed) return;
    if (parsed.kind === 'tx') {
      if (!isParent) { setErr('Pencatatan keuangan hanya untuk orang tua. Coba tulis reminder, mis. "les piano kamis".'); return; }
      onTx({ title: parsed.title, category: parsed.category as CategoryKey, amount: parsed.amount, account: parsed.account });
    } else {
      onRem({ title: parsed.title, due_on: parsed.date ?? todayISO() });
    }
  }

  return (
    <>
      <div className="seg" role="tablist">
        {tabs.map((t) => <button key={t.k} role="tab" aria-pressed={tab === t.k} onClick={() => { setTab(t.k); setErr(null); }}>{t.label}</button>)}
      </div>

      {tab === 'quick' && (
        <div className="col" style={{ gap: 12 }}>
          <input className="input" autoFocus value={text} onChange={(e) => { setText(e.target.value); setErr(null); }} placeholder={isParent ? 'mis. "bakso 35rb" atau "bayar PLN tgl 20"' : 'mis. "les piano kamis"'} onKeyDown={(e) => e.key === 'Enter' && saveQuick()} />
          {parsed ? (
            <div className="card row" style={{ background: 'var(--primary-soft)', borderColor: 'transparent' }}>
              <Icon name={parsed.kind === 'tx' ? (CATEGORIES.find((c) => c.key === parsed.category)?.icon ?? 'wallet') : scheduleIcon(parsed.title, 'event')} size={44} />
              <div className="grow">
                <p className="overline" style={{ color: 'var(--primary-text)' }}>{parsed.kind === 'tx' ? 'PENGELUARAN' : 'REMINDER'}</p>
                <p className="b">{parsed.title}</p>
                <p className="caption muted">{parsed.kind === 'tx' ? `${rp(parsed.amount)} · ${CATEGORIES.find((c) => c.key === parsed.category)?.name} · ${parsed.account}` : (parsed.date ? `${longDate(fromISO(parsed.date))} · ${parsed.dueLabel}` : 'Tanpa tanggal · disimpan untuk hari ini')}</p>
              </div>
            </div>
          ) : (
            <p className="caption muted">Tulis seperti chat biasa. Nominal (35rb, 1,2jt) jadi pengeluaran; hari/tanggal (besok, kamis, tgl 20) jadi reminder.</p>
          )}
          {err && <p className="error-text">{err}</p>}
          <button className="btn primary block" disabled={!parsed} onClick={saveQuick}>Simpan</button>
        </div>
      )}

      {tab === 'tx' && isParent && (
        <div className="col" style={{ gap: 12 }}>
          <input className="input big" inputMode="numeric" autoFocus value={amount ? Number(digits(amount)).toLocaleString('id-ID') : ''} onChange={(e) => setAmount(e.target.value)} placeholder="Rp 0" aria-label="Nominal" />
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untuk apa? mis. Belanja sayur" aria-label="Keterangan" />
          <div className="hscroll">
            {CATEGORIES.map((c) => <button key={c.key} className="chip" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}><Icon name={c.icon} size={20} tile={false} />{c.name}</button>)}
          </div>
          <div className="seg">{ACCOUNTS.map((a) => <button key={a} aria-pressed={acc === a} onClick={() => setAcc(a)}>{a}</button>)}</div>
          {err && <p className="error-text">{err}</p>}
          <button className="btn primary block" onClick={() => {
            const n = digits(amount);
            if (!n) { setErr('Isi nominalnya dulu.'); return; }
            onTx({ title: title.trim() || CATEGORIES.find((c) => c.key === cat)!.name, category: cat, amount: n, account: acc });
          }}>Simpan pengeluaran</button>
        </div>
      )}

      {tab === 'rem' && (
        <div className="col" style={{ gap: 12 }}>
          <input className="input" autoFocus value={rTitle} onChange={(e) => setRTitle(e.target.value)} placeholder="mis. Bayar BPJS, Servis motor, Rapat sekolah" aria-label="Judul" />
          <div className="row">
            <label className="field grow"><span className="label">Tanggal</span><input className="input" type="date" value={rDate} min={todayISO()} onChange={(e) => setRDate(e.target.value)} /></label>
            <label className="field" style={{ width: 120 }}><span className="label">Jam</span><input className="input" type="time" value={rTime} onChange={(e) => setRTime(e.target.value)} /></label>
          </div>
          <div className="hscroll">
            <button className="chip" aria-pressed={rOwner === 'keluarga'} onClick={() => setROwner('keluarga')}>Keluarga</button>
            {members.map((m) => <button key={m.id} className="chip" aria-pressed={rOwner === m.id} onClick={() => setROwner(m.id)}>{m.display_name}</button>)}
          </div>
          {isParent && (
            <>
              <input className="input" inputMode="numeric" value={rAmount ? Number(digits(rAmount)).toLocaleString('id-ID') : ''} onChange={(e) => setRAmount(e.target.value)} placeholder="Nominal tagihan (opsional)" aria-label="Nominal tagihan" />
              <label className="row" style={{ minHeight: 44 }}><input type="checkbox" checked={rParents} onChange={(e) => setRParents(e.target.checked)} style={{ width: 20, height: 20 }} /><span className="label">Hanya terlihat oleh orang tua</span></label>
            </>
          )}
          {err && <p className="error-text">{err}</p>}
          <button className="btn primary block" onClick={() => {
            if (!rTitle.trim()) { setErr('Isi judul reminder.'); return; }
            const amt = digits(rAmount);
            onRem({ title: rTitle.trim(), due_on: rDate, time_label: rTime || null, owner: rOwner, kind: amt ? 'bill' : 'event', amount: amt || null, category: amt ? 'tagihan' : null, parents_only: rParents });
          }}>Simpan reminder</button>
        </div>
      )}
    </>
  );
}
