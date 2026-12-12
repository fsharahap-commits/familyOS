'use client';

import type { CSSProperties, ReactNode } from 'react';

export function Ring({ value, size = 120, stroke = 12, color = 'var(--primary)', track = 'var(--soft)', children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>{children}</div>
    </div>
  );
}

export function Bar({ value, color }: { value: number; color?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const c = color ?? (value > 1 ? 'var(--over)' : value > 0.85 ? 'var(--warn)' : 'var(--ok)');
  return <div className="bar" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${v * 100}%`, background: c }} /></div>;
}

const AV = [['#FFE6EE', '#AE1F4D'], ['#E3F0FF', '#1656A8'], ['#FFF4D6', '#9A5800'], ['#EEEAFF', '#4936C2'], ['#E2F6EE', '#0B6B4F']];
export function Avatar({ name, index = 0, size = 36, style }: { name: string; index?: number; size?: number; style?: CSSProperties }) {
  const [bg, fg] = AV[index % AV.length];
  return <span className="avatar" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.4, ...style }} aria-hidden="true">{(name || '?').trim().charAt(0).toUpperCase()}</span>;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="grabber" />
        {title && (
          <div className="between">
            <h2 className="h2">{title}</h2>
            <button className="btn small secondary" onClick={onClose} aria-label="Tutup">Tutup</button>
          </div>
        )}
        {children}
      </div>
    </>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '22px 16px' }}>
      <p className="b">{title}</p>
      <p className="caption muted" style={{ marginTop: 4 }}>{text}</p>
    </div>
  );
}
