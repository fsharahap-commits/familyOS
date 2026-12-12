'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Avatar, Empty } from '@/components/ui';
import { useFamily } from '@/lib/family';
import { scheduleIcon } from '@/lib/categories';
import { DAY_SHORT, MONTH_LONG, addDays, fromISO, longDate, rp, toISO, todayISO } from '@/lib/format';

export default function KalenderPage() {
  const { items, members, openSheet, completeItem } = useFamily();
  const [sel, setSel] = useState(todayISO());
  const [who, setWho] = useState<string>('semua');
  const strip = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i - 1));
  const filter = (i: (typeof items)[number]) => who === 'semua' || i.owner === who || i.owner === 'keluarga';
  const dayItems = items.filter((i) => i.due_on === sel && filter(i));
  const upcoming = items.filter((i) => !i.done_at && i.due_on > sel && filter(i)).slice(0, 8);
  const has = (iso: string) => items.some((i) => i.due_on === iso && !i.done_at && filter(i));
  const midx = (id: string) => Math.max(0, members.findIndex((m) => m.id === id));

  const Row = ({ i }: { i: (typeof items)[number] }) => (
    <div className="group-row" style={{ opacity: i.done_at ? 0.55 : 1 }}>
      <button className="row grow press" style={{ textAlign: 'left' }} onClick={() => openSheet({ kind: 'item', id: i.id })}>
        <Icon name={scheduleIcon(i.title, i.kind, i.category)} size={42} />
        <span className="grow">
          <span className="b" style={{ display: 'block', textDecoration: i.done_at ? 'line-through' : undefined }}>{i.title}</span>
          <span className="caption muted">{i.due_on !== sel ? `${longDate(fromISO(i.due_on))} · ` : ''}{i.time_label ?? 'Sepanjang hari'}{i.amount ? ` · ${rp(i.amount)}` : ''}</span>
        </span>
      </button>
      {i.owner !== 'keluarga' ? <Avatar name={members.find((m) => m.id === i.owner)?.display_name ?? '?'} index={midx(i.owner)} size={28} /> : null}
      {!i.done_at && i.due_on === sel && <button className="btn small soft" onClick={() => completeItem(i.id)}>✓</button>}
    </div>
  );

  return (
    <main className="page">
      <header className="between enter">
        <div><p className="caption muted">{MONTH_LONG[fromISO(sel).getMonth()]} {fromISO(sel).getFullYear()}</p><h1 className="h1">Kalender keluarga</h1></div>
        <button className="btn small primary" onClick={() => openSheet({ kind: 'rem' })}>+ Agenda</button>
      </header>

      <div className="hscroll enter" role="listbox" aria-label="Pilih tanggal">
        {strip.map((d) => {
          const iso = toISO(d), on = iso === sel;
          return (
            <button key={iso} role="option" aria-selected={on} className="press col" onClick={() => setSel(iso)}
              style={{ minWidth: 54, padding: '10px 0', borderRadius: 18, alignItems: 'center', gap: 2, background: on ? 'var(--hero)' : 'var(--card)', color: on ? '#fff' : undefined, border: '1px solid ' + (on ? 'var(--hero)' : 'var(--border)') }}>
              <span className="caption" style={{ opacity: 0.8 }}>{DAY_SHORT[d.getDay()]}</span>
              <span className="b" style={{ fontSize: 18 }}>{d.getDate()}</span>
              <span className="dot" style={{ background: has(iso) ? (on ? 'var(--mint)' : 'var(--coral)') : 'transparent' }} />
            </button>
          );
        })}
      </div>

      <div className="hscroll enter">
        <button className="chip" aria-pressed={who === 'semua'} onClick={() => setWho('semua')}>Semua</button>
        {members.map((m, i) => <button key={m.id} className="chip" aria-pressed={who === m.id} onClick={() => setWho(m.id)}><Avatar name={m.display_name} index={i} size={22} />{m.display_name}</button>)}
      </div>

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">{sel === todayISO() ? 'Hari ini' : longDate(fromISO(sel))}</h2>
        {dayItems.length === 0 ? <Empty title="Kosong" text="Tidak ada agenda di tanggal ini." /> : <div className="card flush">{dayItems.map((i) => <Row key={i.id} i={i} />)}</div>}
      </section>

      {upcoming.length > 0 && (
        <section className="col enter" style={{ gap: 10 }}>
          <h2 className="h2">Berikutnya</h2>
          <div className="card flush">{upcoming.map((i) => <Row key={i.id} i={i} />)}</div>
        </section>
      )}
    </main>
  );
}
