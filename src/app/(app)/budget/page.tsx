'use client';

import { Icon } from '@/components/Icon';
import { Bar, Empty, Ring } from '@/components/ui';
import { useFamily } from '@/lib/family';
import { CATEGORIES, category } from '@/lib/categories';
import { DAY_SHORT, MONTH_LONG, addDays, daysLeftInMonth, fromISO, monthStartISO, relativeDay, rp, rpShort, toISO } from '@/lib/format';

export default function BudgetPage() {
  const { isParent, txs, limits, setLimit, deleteTx, openSheet } = useFamily();

  if (!isParent) {
    return <main className="page"><h1 className="h1">Budget</h1><Empty title="Khusus orang tua" text="Halaman keuangan hanya bisa dibuka oleh akun orang tua." /></main>;
  }

  const month = txs.filter((t) => t.occurred_on >= monthStartISO());
  const spent = month.reduce((s, t) => s + Number(t.amount), 0);
  const limit = Object.values(limits).reduce((s, v) => s + v, 0);
  const byCat = (k: string) => month.filter((t) => t.category === k).reduce((s, t) => s + Number(t.amount), 0);

  const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const daily = days.map((d) => txs.filter((t) => t.occurred_on === toISO(d)).reduce((s, t) => s + Number(t.amount), 0));
  const maxDay = Math.max(1, ...daily);
  const step = 250_000;

  return (
    <main className="page">
      <header className="between enter">
        <div><p className="caption muted">{MONTH_LONG[new Date().getMonth()]} {new Date().getFullYear()}</p><h1 className="h1">Budget keluarga</h1></div>
        <button className="btn small primary" onClick={() => openSheet({ kind: 'tx' })}>+ Catat</button>
      </header>

      <section className="card row enter" style={{ gap: 18 }}>
        <Ring value={limit ? spent / limit : 0} size={128} stroke={13} color={spent > limit ? 'var(--over)' : 'var(--primary)'}>
          <span className="caption muted">Terpakai</span>
          <span className="b" style={{ fontSize: 22 }}>{limit ? Math.round((spent / limit) * 100) : 0}%</span>
        </Ring>
        <div className="col grow" style={{ gap: 8 }}>
          <div><p className="caption muted">Sisa</p><p className="b" style={{ fontSize: 20, color: spent > limit ? 'var(--danger-text)' : undefined }}>{rp(limit - spent)}</p></div>
          <div><p className="caption muted">Terpakai dari {rpShort(limit)}</p><p className="b">{rp(spent)}</p></div>
          <p className="caption muted">{daysLeftInMonth()} hari lagi bulan ini</p>
        </div>
      </section>

      <section className="card enter">
        <p className="label" style={{ marginBottom: 12 }}>7 hari terakhir</p>
        <div className="row" style={{ alignItems: 'flex-end', height: 110, gap: 8 }}>
          {days.map((d, i) => (
            <div key={i} className="col grow" style={{ alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
              <span className="caption muted" style={{ fontSize: 10 }}>{daily[i] ? rpShort(daily[i]).replace('Rp ', '') : ''}</span>
              <div style={{ width: '100%', maxWidth: 30, height: `${Math.max(4, (daily[i] / maxDay) * 70)}px`, borderRadius: 8, background: i === 6 ? 'var(--primary)' : 'var(--chart-off)', transition: 'height .6s' }} />
              <span className="caption" style={{ fontWeight: i === 6 ? 800 : 500 }}>{DAY_SHORT[d.getDay()]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">Per kategori</h2>
        <div className="card flush">
          {CATEGORIES.map((c) => {
            const s = byCat(c.key), l = limits[c.key] ?? c.defaultLimit;
            return (
              <div key={c.key} className="group-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                <div className="row">
                  <Icon name={c.icon} size={40} />
                  <div className="grow"><p className="b">{c.name}</p><p className="caption muted">{rp(s)} dari {rp(l)}</p></div>
                  <button className="btn small secondary" style={{ minWidth: 40, padding: 0 }} aria-label={`Kurangi batas ${c.name}`} onClick={() => setLimit(c.key, Math.max(0, l - step))}>−</button>
                  <button className="btn small secondary" style={{ minWidth: 40, padding: 0 }} aria-label={`Tambah batas ${c.name}`} onClick={() => setLimit(c.key, l + step)}>+</button>
                </div>
                <Bar value={l ? s / l : s ? 2 : 0} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="col enter" style={{ gap: 10 }}>
        <h2 className="h2">Transaksi terakhir</h2>
        {month.length === 0 ? <Empty title="Belum ada transaksi" text='Tekan + lalu ketik mis. "bakso 35rb".' /> : (
          <div className="card flush">
            {month.slice(0, 30).map((t) => (
              <div key={t.id} className="group-row">
                <Icon name={category(t.category).icon} size={40} />
                <div className="grow"><p className="b">{t.title}</p><p className="caption muted">{relativeDay(t.occurred_on)} · {fromISO(t.occurred_on).getDate()}/{fromISO(t.occurred_on).getMonth() + 1} · {t.account}</p></div>
                <span className="b">−{rpShort(Number(t.amount))}</span>
                <button className="btn small secondary" style={{ minWidth: 40, padding: 0 }} aria-label={`Hapus ${t.title}`} onClick={() => deleteTx(t.id)}>×</button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
