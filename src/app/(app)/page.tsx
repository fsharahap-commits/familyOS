'use client';

import Link from 'next/link';
import { Icon, type IconName } from '@/components/Icon';
import { Avatar, Bar, Ring } from '@/components/ui';
import { useFamily } from '@/lib/family';
import { scheduleIcon } from '@/lib/categories';
import { addDays, daysLeftInMonth, fromISO, greeting, longDate, monthStartISO, relativeDay, rp, rpShort, toISO, todayISO } from '@/lib/format';

export default function Beranda() {
  const { me, isParent, members, txs, items, limits, goal, checkins, household, openSheet, checkin, completeItem } = useFamily();
  const today = todayISO();
  const monthTx = txs.filter((t) => t.occurred_on >= monthStartISO());
  const spent = monthTx.reduce((s, t) => s + Number(t.amount), 0);
  const limit = Object.values(limits).reduce((s, v) => s + v, 0);
  const left = limit - spent;
  const todaySpent = monthTx.filter((t) => t.occurred_on === today).reduce((s, t) => s + Number(t.amount), 0);
  const perDay = Math.max(0, left) / Math.max(1, daysLeftInMonth() + 1);

  const open = items.filter((i) => !i.done_at);
  const todayItems = open.filter((i) => i.due_on === today);
  const attention = open.filter((i) => i.due_on < today || (i.kind === 'bill' && i.due_on <= toISO(addDays(new Date(), 7)) && i.due_on > today)).slice(0, 4);

  const goalDay = goal ? Math.min(goal.target_days, Math.floor((fromISO(today).getTime() - fromISO(goal.started_on).getTime()) / 864e5) + 1) : 0;
  const myCheckins = goal && me ? checkins.filter((c) => c.member_id === me.id).length : 0;
  const checkedToday = !!(goal && me && checkins.some((c) => c.member_id === me.id && c.day === today));
  const memberIdx = (id: string) => Math.max(0, members.findIndex((m) => m.id === id));

  const quick: { label: string; icon: IconName; onClick: () => void }[] = [
    ...(isParent ? [{ label: 'Catat belanja', icon: 'receipt' as IconName, onClick: () => openSheet({ kind: 'tx' }) }] : []),
    { label: 'Reminder', icon: 'bell', onClick: () => openSheet({ kind: 'rem' }) },
    { label: 'Ketik cepat', icon: 'chat', onClick: () => openSheet({ kind: 'quick' }) },
    ...(isParent ? [{ label: 'Hitung KPR', icon: 'kpr' as IconName, onClick: () => { location.href = '/kpr'; } }] : [{ label: 'Kalender', icon: 'calendar' as IconName, onClick: () => { location.href = '/kalender'; } }])
  ];

  return (
    <main className="page">
      <header className="between enter">
        <div>
          <p className="caption muted">{longDate(new Date())}</p>
          <h1 className="h1">{greeting()}, {me?.display_name}</h1>
        </div>
        <div className="row" style={{ gap: 0 }}>
          {members.slice(0, 4).map((m, i) => <Avatar key={m.id} name={m.display_name} index={i} size={34} style={{ marginLeft: i ? -8 : 0, border: '2px solid var(--bg)' }} />)}
        </div>
      </header>

      {isParent ? (
        <Link href="/budget" className="hero enter press" style={{ textDecoration: 'none' }}>
          <span className="blob" style={{ width: 180, height: 180, right: -50, top: -60, background: 'var(--mint)', opacity: 0.16 }} />
          <span className="blob" style={{ width: 90, height: 90, right: 40, bottom: -40, background: 'var(--coral)', opacity: 0.22 }} />
          <span className="overline muted">SISA BUDGET BULAN INI</span>
          <span className="display" style={{ color: left < 0 ? '#FFB4A6' : '#fff' }}>{rp(left)}</span>
          <Bar value={limit ? spent / limit : 0} color={left < 0 ? 'var(--over)' : 'var(--mint)'} />
          <span className="row" style={{ gap: 8 }}>
            <span className="stat"><span className="caption muted">Hari ini</span><br /><b>{rpShort(todaySpent)}</b></span>
            <span className="stat"><span className="caption muted">Aman / hari</span><br /><b>{rpShort(perDay)}</b></span>
            <span className="stat"><span className="caption muted">Terpakai</span><br /><b>{limit ? Math.round((spent / limit) * 100) : 0}%</b></span>
          </span>
        </Link>
      ) : (
        <div className="hero enter">
          <span className="blob" style={{ width: 180, height: 180, right: -50, top: -60, background: 'var(--mint)', opacity: 0.16 }} />
          <span className="overline muted">TANTANGAN KELUARGA</span>
          <span className="h1" style={{ color: '#fff' }}>{goal?.title ?? 'Belum ada tantangan'}</span>
          {goal && <span className="muted">Hari ke-{goalDay} dari {goal.target_days} · kamu sudah check-in {myCheckins}×</span>}
        </div>
      )}

      <section className="row enter" style={{ justifyContent: 'space-between' }} aria-label="Aksi cepat">
        {quick.map((q) => (
          <button key={q.label} className="col press" style={{ alignItems: 'center', gap: 6, width: 78 }} onClick={q.onClick}>
            <Icon name={q.icon} size={56} />
            <span className="caption b" style={{ textAlign: 'center' }}>{q.label}</span>
          </button>
        ))}
      </section>

      {attention.length > 0 && (
        <section className="col enter" style={{ gap: 10 }}>
          <div className="between"><h2 className="h2">Perlu perhatian</h2><span className="count">{attention.length}</span></div>
          <div className="card flush">
            {attention.map((i) => (
              <div key={i.id} className="group-row">
                <button className="row grow press" style={{ textAlign: 'left' }} onClick={() => openSheet({ kind: 'item', id: i.id })}>
                  <Icon name={scheduleIcon(i.title, i.kind, i.category)} size={42} />
                  <span className="grow">
                    <span className="b" style={{ display: 'block' }}>{i.title}</span>
                    <span className="caption" style={{ color: i.due_on < today ? 'var(--danger-text)' : 'var(--sun-text)', fontWeight: 700 }}>{relativeDay(i.due_on)}{i.amount ? ` · ${rp(i.amount)}` : ''}</span>
                  </span>
                </button>
                <button className="btn small soft" onClick={() => completeItem(i.id)}>{i.kind === 'bill' ? 'Lunas' : 'Selesai'}</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="col enter" style={{ gap: 10 }}>
        <div className="between"><h2 className="h2">Agenda hari ini</h2><Link className="link" href="/kalender">Lihat kalender</Link></div>
        {todayItems.length === 0 ? (
          <div className="card row"><Icon name="calendar" size={42} mono /><p className="muted grow">Tidak ada agenda hari ini. Tekan + untuk menambah.</p></div>
        ) : (
          <div className="card flush">
            {todayItems.map((i) => (
              <button key={i.id} className="group-row press" style={{ width: '100%', textAlign: 'left' }} onClick={() => openSheet({ kind: 'item', id: i.id })}>
                <Icon name={scheduleIcon(i.title, i.kind, i.category)} size={42} />
                <span className="grow"><span className="b" style={{ display: 'block' }}>{i.title}</span><span className="caption muted">{i.time_label ?? 'Sepanjang hari'}</span></span>
                {i.owner !== 'keluarga' && <Avatar name={members.find((m) => m.id === i.owner)?.display_name ?? '?'} index={memberIdx(i.owner)} size={28} />}
              </button>
            ))}
          </div>
        )}
      </section>

      {goal && (
        <section className="card row enter" style={{ gap: 16 }}>
          <Ring value={goalDay / goal.target_days} size={92} stroke={10} color="var(--warn)" track="var(--ring-track)">
            <span className="b" style={{ fontSize: 20 }}>{goalDay}</span><span className="caption muted">/{goal.target_days}</span>
          </Ring>
          <div className="grow col" style={{ gap: 6 }}>
            <p className="overline" style={{ color: 'var(--sun-text)' }}>TANTANGAN</p>
            <p className="b">{goal.title}</p>
            <button className="btn small" style={{ background: checkedToday ? 'var(--soft)' : 'var(--sun-soft)', color: 'var(--sun-text)', alignSelf: 'flex-start' }} disabled={checkedToday} onClick={checkin}>
              {checkedToday ? 'Sudah check-in hari ini' : 'Check-in hari ini'}
            </button>
          </div>
        </section>
      )}

      {isParent && members.length < 2 && household && (
        <section className="card col enter" style={{ gap: 8, background: 'var(--primary-soft)', borderColor: 'transparent' }}>
          <div className="row"><Icon name="people" size={44} /><p className="b grow">Ajak pasangan & anak bergabung</p></div>
          <p className="caption muted">Bagikan kode di menu Lainnya → Anggota. Data langsung tersinkron ke semua HP.</p>
          <Link href="/lainnya" className="link">Lihat kode undangan</Link>
        </section>
      )}
    </main>
  );
}
