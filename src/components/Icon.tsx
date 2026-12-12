import type { ReactNode } from 'react';

/** Set ikon duotone Family OS — dibuat khusus (bukan emoji). */
export type IconName =
  | 'home' | 'calendar' | 'wallet' | 'ai' | 'grid' | 'bell' | 'receipt' | 'camera' | 'chat' | 'bolt' | 'wifi'
  | 'school' | 'motor' | 'car' | 'wrench' | 'heart' | 'target' | 'book' | 'gold' | 'folder' | 'shield' | 'people'
  | 'piggy' | 'broom' | 'cart' | 'fuel' | 'pill' | 'clapper' | 'snow' | 'drop' | 'flame' | 'finger' | 'palette'
  | 'kpr' | 'gift' | 'briefcase' | 'plus';

const TONES = {
  emerald: ['#E2F6EE', '#C6EEDD', '#2FBF8C', '#0B6B4F'],
  coral: ['#FFEAE2', '#FFD4C4', '#FF7A59', '#B4381A'],
  sun: ['#FFF4D6', '#FFE6A3', '#FFB33F', '#9A5800'],
  sky: ['#E3F0FF', '#CCE3FF', '#4C9DFF', '#1656A8'],
  lavender: ['#EEEAFF', '#DCD4FF', '#8C7BF5', '#4936C2'],
  rose: ['#FFE6EE', '#FFD0DF', '#FF5E8C', '#AE1F4D'],
  slate: ['#EDF0F4', '#DDE3EA', '#8796AA', '#334155'],
  mint: ['#E0F7F4', '#C2EFE8', '#26B8A6', '#0B6259']
} as const;

const TONE: Record<IconName, keyof typeof TONES> = {
  home: 'sky', calendar: 'coral', wallet: 'emerald', ai: 'lavender', grid: 'slate', bell: 'sun', receipt: 'sun', camera: 'sky',
  chat: 'lavender', bolt: 'sun', wifi: 'sky', school: 'lavender', motor: 'coral', car: 'sky', wrench: 'emerald', heart: 'rose',
  target: 'coral', book: 'lavender', gold: 'sun', folder: 'slate', shield: 'mint', people: 'sky', piggy: 'rose', broom: 'emerald',
  cart: 'emerald', fuel: 'coral', pill: 'rose', clapper: 'lavender', snow: 'sky', drop: 'sky', flame: 'coral', finger: 'lavender',
  palette: 'rose', kpr: 'sky', gift: 'coral', briefcase: 'slate', plus: 'emerald'
};

const W = '#FFFFFF';
const R = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const G: Record<IconName, (f: string, k: string) => ReactNode> = {
  home: (f, k) => <><path d="M3.5 10.6 12 4l8.5 6.6V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z" fill={f} /><path d="M2.5 11 12 3.5 21.5 11" fill="none" stroke={k} strokeWidth={2} {...R} /><rect x={9.5} y={13.5} width={5} height={7} rx={1.2} fill={k} /></>,
  calendar: (f, k) => <><rect x={3} y={5} width={18} height={16} rx={3.2} fill={f} /><path d="M3 8.2A3.2 3.2 0 0 1 6.2 5h11.6A3.2 3.2 0 0 1 21 8.2V10H3z" fill={k} /><path d="M8 3v4M16 3v4" stroke={k} strokeWidth={2} strokeLinecap="round" /><circle cx={8} cy={14} r={1.2} fill={W} /><circle cx={12} cy={14} r={1.2} fill={W} /><circle cx={16} cy={14} r={1.2} fill={W} /><circle cx={8} cy={17.6} r={1.2} fill={W} /><circle cx={12} cy={17.6} r={1.2} fill={W} /></>,
  wallet: (f, k) => <><path d="M5.5 6.5 15.6 3.4a1.5 1.5 0 0 1 1.9 1.1l.5 2z" fill={k} /><rect x={3} y={6} width={18} height={14.5} rx={3.2} fill={f} /><rect x={14} y={10.8} width={8} height={5.4} rx={2.2} fill={k} /><circle cx={17} cy={13.5} r={1.15} fill={W} /></>,
  ai: (f, k) => <><path d="M10.5 2.5l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2z" fill={f} /><path d="M18 13.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill={k} /><circle cx={5.5} cy={18.5} r={1.5} fill={k} /></>,
  grid: (f, k) => <><rect x={3.5} y={3.5} width={7.5} height={7.5} rx={2.4} fill={f} /><rect x={13} y={3.5} width={7.5} height={7.5} rx={3.75} fill={k} /><rect x={3.5} y={13} width={7.5} height={7.5} rx={2.4} fill={k} /><rect x={13} y={13} width={7.5} height={7.5} rx={2.4} fill={f} /></>,
  bell: (f, k) => <><path d="M12 2.8a6.2 6.2 0 0 0-6.2 6.2v3.6L4.2 16.5h15.6l-1.6-3.9V9A6.2 6.2 0 0 0 12 2.8z" fill={f} /><path d="M9.3 18.3a2.7 2.7 0 0 0 5.4 0z" fill={k} /><path d="M8.6 7.6a3.6 3.6 0 0 1 2.2-2" stroke={W} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.8} /></>,
  receipt: (f, k) => <><path d="M5.5 3h13v18.5l-2.2-1.5-2.2 1.5-2.1-1.5-2.2 1.5-2.1-1.5-2.2 1.5z" fill={f} /><path d="M8.8 8h6.4M8.8 11.5h6.4M8.8 15h3.6" stroke={W} strokeWidth={1.8} strokeLinecap="round" /><circle cx={15.2} cy={15} r={1.3} fill={k} /></>,
  camera: (f, k) => <><path d="M8 7.2 9.6 4.6h4.8L16 7.2z" fill={k} /><rect x={2.8} y={6.8} width={18.4} height={13.6} rx={3.4} fill={f} /><circle cx={12} cy={13.6} r={3.9} fill={W} /><circle cx={12} cy={13.6} r={2} fill={k} /><circle cx={17.6} cy={9.8} r={1} fill={W} /></>,
  chat: (f) => <><path d="M4 5.6A2.6 2.6 0 0 1 6.6 3h10.8A2.6 2.6 0 0 1 20 5.6v8A2.6 2.6 0 0 1 17.4 16.2H10.2L5.6 20v-3.8A1.8 1.8 0 0 1 4 14.4z" fill={f} /><circle cx={8.6} cy={9.6} r={1.25} fill={W} /><circle cx={12} cy={9.6} r={1.25} fill={W} /><circle cx={15.4} cy={9.6} r={1.25} fill={W} /></>,
  bolt: (f, k) => <><path d="M13.8 2 4.8 13.6h6.3L10 22l9.2-12.2h-6.4z" fill={f} stroke={k} strokeWidth={1.3} strokeLinejoin="round" /><path d="M12.4 6.2 9.6 10" stroke={W} strokeWidth={1.4} strokeLinecap="round" opacity={0.85} /></>,
  wifi: (f, k) => <><path d="M2.8 9.4a13 13 0 0 1 18.4 0" fill="none" stroke={f} strokeWidth={2.6} strokeLinecap="round" /><path d="M6.4 13a8 8 0 0 1 11.2 0" fill="none" stroke={k} strokeWidth={2.6} strokeLinecap="round" /><circle cx={12} cy={18} r={2.3} fill={k} /></>,
  school: (f, k) => <><path d="M6 11.4v3.9c0 1.7 2.7 3.1 6 3.1s6-1.4 6-3.1v-3.9L12 14.2z" fill={f} /><path d="M12 3.8 1.8 9 12 14.2 22.2 9z" fill={k} /><path d="M20.6 9.6v5" stroke={k} strokeWidth={1.6} strokeLinecap="round" /><circle cx={20.6} cy={15.6} r={1.3} fill={f} /></>,
  motor: (f, k) => <><path d="M7 12.6h5.2l2.2-3.8h3.6l1.6 3.2-3.2 3.6H8.2z" fill={f} /><circle cx={6} cy={16.4} r={3.3} fill="none" stroke={k} strokeWidth={2.1} /><circle cx={18} cy={16.4} r={3.3} fill="none" stroke={k} strokeWidth={2.1} /><path d="M8.8 10.6h3.6M15.6 8.8l-.8-2.4h2" stroke={k} strokeWidth={2} fill="none" {...R} /></>,
  car: (f, k) => <><path d="M3 15.4V13l2.1-5.1A2.1 2.1 0 0 1 7 6.6h10a2.1 2.1 0 0 1 1.9 1.3L21 13v2.4a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 15.4z" fill={f} /><path d="M6.6 11.4l1.2-3h8.4l1.2 3z" fill={W} opacity={0.88} /><circle cx={7.6} cy={17.2} r={2.3} fill={k} /><circle cx={16.4} cy={17.2} r={2.3} fill={k} /></>,
  wrench: (f, k) => <><path d="M3.8 11 12 4.4l8.2 6.6v8.5a1.1 1.1 0 0 1-1.1 1.1H4.9a1.1 1.1 0 0 1-1.1-1.1z" fill={f} /><path d="M14.8 12.4a2.9 2.9 0 0 1-3.8 3.6l-2.4 2.4-1.4-1.4 2.4-2.4a2.9 2.9 0 0 1 3.6-3.8l-1.7 1.7.6 1.4 1.4.6z" fill={W} /><path d="M2.8 11.4 12 3.8l9.2 7.6" fill="none" stroke={k} strokeWidth={2} {...R} /></>,
  heart: (f, k) => <><path d="M12 20.8S3.2 15.8 3.2 9.4A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.8 2.2c0 6.4-8.8 11.4-8.8 11.4z" fill={f} /><path d="M6.6 8.8a2.3 2.3 0 0 1 2.2-1.8" stroke={W} strokeWidth={1.7} strokeLinecap="round" fill="none" opacity={0.85} /><path d="M17 3.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z" fill={k} /></>,
  target: (f, k) => <><circle cx={11} cy={13} r={8.5} fill={f} /><circle cx={11} cy={13} r={5.4} fill={W} /><circle cx={11} cy={13} r={2.5} fill={k} /><path d="M11.5 12.5 19.5 4.5M16.5 4.2h3.3v3.3" fill="none" stroke={k} strokeWidth={2.1} {...R} /></>,
  book: (f, k) => <><path d="M4.5 5.2A2.2 2.2 0 0 1 6.7 3h12.8v15H6.7a2.2 2.2 0 0 0-2.2 2.2z" fill={f} /><path d="M4.5 20.2A2.2 2.2 0 0 0 6.7 22.4h12.8V18H6.7a2.2 2.2 0 0 0-2.2 2.2z" fill={k} /><path d="M9.5 3v6.2l1.9-1.4 1.9 1.4V3z" fill={W} /></>,
  gold: (f, k) => <><path d="M7.6 14.6 9.2 10h5.6l1.6 4.6z" fill={k} /><path d="M2.6 20.6 4.2 16h5.6l1.6 4.6zM12.6 20.6l1.6-4.6h5.6l1.6 4.6z" fill={f} /><path d="M18 3.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill={f} /></>,
  folder: (f, k) => <><path d="M3 7.2A2.2 2.2 0 0 1 5.2 5h4.4l2.1 2.2H3z" fill={k} /><rect x={3} y={7} width={18} height={13.4} rx={2.6} fill={f} /><rect x={9.4} y={12.6} width={5.2} height={4.4} rx={1.1} fill={W} /><path d="M10.4 12.6v-1a1.6 1.6 0 0 1 3.2 0v1" fill="none" stroke={W} strokeWidth={1.5} /></>,
  shield: (f, k) => <><path d="M12 2.4 4.4 5.4v6.2c0 4.7 3.2 8.5 7.6 10 4.4-1.5 7.6-5.3 7.6-10V5.4z" fill={f} /><path d="M12 2.4v19.2c4.4-1.5 7.6-5.3 7.6-10V5.4z" fill={k} opacity={0.35} /><path d="M8.6 12.2l2.3 2.3 4.5-4.6" fill="none" stroke={W} strokeWidth={2.1} {...R} /></>,
  people: (f, k) => <><circle cx={16.8} cy={8.6} r={2.9} fill={k} /><path d="M13.6 19.8a5.2 5.2 0 0 1 8.4-4.1v4.1z" fill={k} /><circle cx={9} cy={7.8} r={3.7} fill={f} /><path d="M2.4 20a6.6 6.6 0 0 1 13.2 0z" fill={f} /></>,
  piggy: (f, k) => <><circle cx={12} cy={4} r={2.2} fill={k} /><path d="M3.8 12.6c0-3.5 3.4-6 7.6-6 3 0 5.4 1.2 6.7 3H20v4.2h-1.4a6.6 6.6 0 0 1-2.9 3.1V19h-2.6v-1.6a10 10 0 0 1-3.4 0V19H7.1v-2.4c-2-1-3.3-2.4-3.3-4z" fill={f} /><path d="M9.4 9h4" stroke={k} strokeWidth={1.8} strokeLinecap="round" /><circle cx={15.6} cy={11.2} r={1.05} fill={k} /></>,
  broom: (f, k) => <><path d="M19 3 12.3 11" stroke={k} strokeWidth={2.3} strokeLinecap="round" /><path d="M10.4 10.2l3.5 3.4-4.6 7.4H3.4l1.1-4.8z" fill={f} /><path d="M6.2 20.6l1.7-3.6M9.2 20.6l1.6-3.2" stroke={W} strokeWidth={1.4} strokeLinecap="round" /></>,
  cart: (f, k) => <><path d="M6 7.2h15.2l-1.8 7.4a1.7 1.7 0 0 1-1.6 1.3H9.5a1.7 1.7 0 0 1-1.7-1.3z" fill={f} /><path d="M2.4 4h2.7l1.4 3.4" fill="none" stroke={k} strokeWidth={2} {...R} /><circle cx={10} cy={19.6} r={1.8} fill={k} /><circle cx={17.2} cy={19.6} r={1.8} fill={k} /><path d="M11 10.6h6" stroke={W} strokeWidth={1.6} strokeLinecap="round" /></>,
  fuel: (f, k) => <><path d="M4 4.6A1.6 1.6 0 0 1 5.6 3h7.2A1.6 1.6 0 0 1 14.4 4.6V21H4z" fill={f} /><rect x={6.4} y={5.6} width={5.6} height={4.2} rx={1.1} fill={W} /><path d="M14.4 9.2h2.4a1.5 1.5 0 0 1 1.5 1.5v6.1a1.5 1.5 0 0 0 3 0V8.2l-2.6-2.6" fill="none" stroke={k} strokeWidth={1.9} {...R} /><rect x={2.8} y={19.6} width={12.8} height={2.2} rx={1.1} fill={k} /></>,
  pill: (f, k) => <><path d="M7 7.5 10 4.5a4.95 4.95 0 0 1 7 7L14 14.5z" fill={f} /><path d="M7 7.5l7 7-3 3a4.95 4.95 0 0 1-7-7z" fill={k} /><path d="M11.4 6.4l1.8-1.6" stroke={W} strokeWidth={1.6} strokeLinecap="round" opacity={0.85} /></>,
  clapper: (f, k) => <><rect x={3} y={9.2} width={18} height={11.4} rx={2.4} fill={f} /><path d="M3.3 6.1 19.4 3l.8 3.9L4 10z" fill={k} /><path d="M7.4 5.3l2.2 3.4M12.4 4.3l2.2 3.4" stroke={W} strokeWidth={1.5} strokeLinecap="round" /><path d="M10.4 12.6v4.6l4-2.3z" fill={W} /></>,
  snow: (f, k) => <><rect x={2.8} y={3.6} width={18.4} height={9.4} rx={2.8} fill={f} /><path d="M6 9.8h12" stroke={W} strokeWidth={1.6} strokeLinecap="round" /><path d="M8 16c0 1.6-1 2.6-1 4.4M12 16v4.6M16 16c0 1.6 1 2.6 1 4.4" fill="none" stroke={k} strokeWidth={1.9} strokeLinecap="round" /></>,
  drop: (f, k) => <><path d="M12 2.6S5.4 10 5.4 14.6a6.6 6.6 0 0 0 13.2 0C18.6 10 12 2.6 12 2.6z" fill={f} /><path d="M8.8 14.6a3.2 3.2 0 0 0 2.6 3.2" fill="none" stroke={W} strokeWidth={1.7} strokeLinecap="round" /><circle cx={18.5} cy={5} r={1.6} fill={k} /></>,
  flame: (f) => <><path d="M12 2.4c1 3.6 5.8 5.6 5.8 10.8a5.8 5.8 0 0 1-11.6 0c0-2.5 1.2-4 2.5-5.2.3 1.7 1.1 2.7 2.2 3.1 0-3.3.3-6 1.1-8.7z" fill={f} /><path d="M12 13c.7 1.5 2.4 2.2 2.4 4.2a2.4 2.4 0 0 1-4.8 0c0-1.4.8-2.1 2.4-4.2z" fill={W} opacity={0.9} /></>,
  finger: (f, k) => <><path d="M5 10.4a7 7 0 0 1 14 0v1.6" fill="none" stroke={f} strokeWidth={2} strokeLinecap="round" /><path d="M8.2 20.4c1-2 1.5-4.2 1.5-7.2a2.3 2.3 0 0 1 4.6 0c0 3-.5 5.6-1.5 7.6" fill="none" stroke={k} strokeWidth={2} strokeLinecap="round" /></>,
  palette: (f, k) => <><path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.9-.8 1.9-1.8 0-1.2-1-1.6-1-2.6s.8-1.7 1.9-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z" fill={f} /><circle cx={7.4} cy={11.2} r={1.6} fill={k} /><circle cx={10.2} cy={7.2} r={1.6} fill={W} /><circle cx={15.2} cy={7.4} r={1.6} fill={k} /></>,
  kpr: (f, k) => <><path d="M3.6 11.2 12 4.4l8.4 6.8v8.4a1.1 1.1 0 0 1-1.1 1.1H4.7a1.1 1.1 0 0 1-1.1-1.1z" fill={f} /><path d="M2.6 11.6 12 3.8l9.4 7.8" fill="none" stroke={k} strokeWidth={2} {...R} /><circle cx={9.4} cy={12.6} r={1.4} fill={W} /><circle cx={14.6} cy={17.6} r={1.4} fill={W} /><path d="M15 12.2 9 18" stroke={W} strokeWidth={1.8} strokeLinecap="round" /></>,
  gift: (f, k) => <><rect x={4} y={10.4} width={16} height={10.2} rx={1.8} fill={f} /><rect x={3} y={7} width={18} height={4.4} rx={1.4} fill={k} /><rect x={11} y={7} width={2} height={13.6} fill={W} /><path d="M12 7C11 4.4 7.4 3.6 7.4 5.8S10 7 12 7zM12 7c1-2.6 4.6-3.4 4.6-1.2S14 7 12 7z" fill={k} /></>,
  briefcase: (f, k) => <><path d="M9 7V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6V7" fill="none" stroke={k} strokeWidth={2} /><rect x={3} y={7} width={18} height={13.4} rx={2.8} fill={f} /><rect x={10.4} y={10.8} width={3.2} height={3.4} rx={0.9} fill={W} /></>,
  plus: (_f, k) => <path d="M12 5v14M5 12h14" stroke={k} strokeWidth={2.6} strokeLinecap="round" />
};

export function Icon({ name, size = 48, tile = true, mono = false }: { name: IconName; size?: number; tile?: boolean; mono?: boolean }) {
  const tone = TONES[TONE[name] ?? 'slate'];
  const f = mono ? 'var(--icon-mono-fill)' : tone[2];
  const k = mono ? 'var(--icon-mono-ink)' : tone[3];
  const g = tile ? Math.round(size * 0.6) : size;
  const svg = <svg width={g} height={g} viewBox="0 0 24 24" aria-hidden="true">{G[name](f, k)}</svg>;
  if (!tile) return svg;
  return (
    <span className="icon-tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.34), ['--t1' as string]: tone[0], ['--t2' as string]: tone[1], ['--t3' as string]: tone[2] }}>
      {svg}
    </span>
  );
}
