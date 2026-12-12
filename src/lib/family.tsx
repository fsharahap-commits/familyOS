'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from './supabase';
import { CATEGORIES, type CategoryKey } from './categories';
import { addDays, monthStartISO, rp, toISO, todayISO } from './format';

export interface Member { id: string; household_id: string; user_id: string | null; display_name: string; role: 'parent' | 'child' }
export interface Household { id: string; name: string; invite_parent: string; invite_child: string }
export interface Tx { id: string; title: string; category: CategoryKey; amount: number; account: string; occurred_on: string; member_id: string | null; created_by: string | null }
export interface Item { id: string; kind: 'bill' | 'event' | 'maint'; title: string; due_on: string; time_label: string | null; owner: string; amount: number | null; category: string | null; parents_only: boolean; done_at: string | null }
export interface Goal { id: string; title: string; target_days: number; started_on: string }
export interface Checkin { goal_id: string; member_id: string; day: string }

type Status = 'loading' | 'unconfigured' | 'signedOut' | 'noHousehold' | 'ready' | 'error';
type Sheet = null | { kind: 'add' | 'tx' | 'rem' | 'quick' } | { kind: 'item'; id: string };

interface FamilyCtx {
  status: Status;
  error: string | null;
  session: Session | null;
  me: Member | null;
  isParent: boolean;
  household: Household | null;
  members: Member[];
  txs: Tx[];
  items: Item[];
  limits: Record<string, number>;
  goal: Goal | null;
  checkins: Checkin[];
  reload: () => Promise<void>;
  addTx: (t: { title: string; category: CategoryKey; amount: number; account: string; occurred_on?: string }) => Promise<void>;
  deleteTx: (id: string) => Promise<void>;
  addItem: (i: { title: string; due_on: string; kind?: Item['kind']; owner?: string; amount?: number | null; category?: string | null; parents_only?: boolean; time_label?: string | null }) => Promise<void>;
  completeItem: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  setLimit: (cat: string, value: number) => Promise<void>;
  checkin: () => Promise<void>;
  sheet: Sheet;
  openSheet: (s: Sheet) => void;
  toast: { id: number; text: string; undo?: () => Promise<void> | void } | null;
  showToast: (text: string, undo?: () => Promise<void> | void) => void;
  hideToast: () => void;
}

const Ctx = createContext<FamilyCtx | null>(null);
export const useFamily = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useFamily harus di dalam <FamilyProvider>');
  return c;
};

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(supabaseConfigured ? 'loading' : 'unconfigured');
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<Member | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [limits, setLimits] = useState<Record<string, number>>({});
  const [goal, setGoal] = useState<Goal | null>(null);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toast, setToast] = useState<FamilyCtx['toast']>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const showToast = useCallback((text: string, undo?: () => Promise<void> | void) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, undo });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);
  const hideToast = useCallback(() => { clearTimeout(toastTimer.current); setToast(null); }, []);

  const loadData = useCallback(async (hid: string) => {
    const sb = supabase();
    const since = toISO(addDays(new Date(), -40));
    const [m, h, t, i, b, g] = await Promise.all([
      sb.from('members').select('*').eq('household_id', hid).order('created_at'),
      sb.from('households').select('id,name,invite_parent,invite_child').eq('id', hid).single(),
      sb.from('transactions').select('*').eq('household_id', hid).gte('occurred_on', since < monthStartISO() ? since : monthStartISO()).order('occurred_on', { ascending: false }).order('created_at', { ascending: false }),
      sb.from('schedule_items').select('*').eq('household_id', hid).gte('due_on', toISO(addDays(new Date(), -60))).order('due_on'),
      sb.from('budgets').select('category,limit_amount').eq('household_id', hid),
      sb.from('goals').select('*').eq('household_id', hid).order('created_at', { ascending: false }).limit(1)
    ]);
    const err = m.error || h.error || t.error || i.error || g.error;
    if (err) throw err;
    setMembers((m.data ?? []) as Member[]);
    setHousehold(h.data as Household);
    setTxs((t.data ?? []) as Tx[]);
    setItems((i.data ?? []) as Item[]);
    const lim: Record<string, number> = {};
    CATEGORIES.forEach((c) => { lim[c.key] = c.defaultLimit; });
    (b.data ?? []).forEach((r: { category: string; limit_amount: number }) => { lim[r.category] = Number(r.limit_amount); });
    setLimits(lim);
    const gl = ((g.data ?? [])[0] as Goal) ?? null;
    setGoal(gl);
    if (gl) {
      const c = await sb.from('goal_checkins').select('goal_id,member_id,day').eq('goal_id', gl.id);
      setCheckins((c.data ?? []) as Checkin[]);
    } else setCheckins([]);
  }, []);

  const reload = useCallback(async () => {
    if (!supabaseConfigured) return;
    const sb = supabase();
    const { data: { session: s } } = await sb.auth.getSession();
    setSession(s);
    if (!s) { setStatus('signedOut'); return; }
    const mine = await sb.from('members').select('*').eq('user_id', s.user.id).order('created_at').limit(1);
    if (mine.error) { setError(mine.error.message); setStatus('error'); return; }
    const m = (mine.data ?? [])[0] as Member | undefined;
    if (!m) { setMe(null); setStatus('noHousehold'); return; }
    setMe(m);
    try {
      await loadData(m.household_id);
      setStatus('ready');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus('error');
    }
  }, [loadData]);

  // Sesi login
  useEffect(() => {
    if (!supabaseConfigured) return;
    reload();
    const { data: sub } = supabase().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') reload();
    });
    return () => sub.subscription.unsubscribe();
  }, [reload]);

  // Realtime: perubahan dari anggota lain langsung muncul
  useEffect(() => {
    if (!me) return;
    const sb = supabase();
    const refresh = () => {
      clearTimeout(reloadTimer.current);
      reloadTimer.current = setTimeout(() => { loadData(me.household_id).catch(() => {}); }, 400);
    };
    const ch = sb.channel('hh-' + me.household_id);
    ['transactions', 'schedule_items', 'goal_checkins', 'members'].forEach((table) => {
      ch.on('postgres_changes', { event: '*', schema: 'public', table, filter: `household_id=eq.${me.household_id}` }, refresh);
    });
    ch.subscribe();
    return () => { sb.removeChannel(ch); };
  }, [me, loadData]);

  const hid = me?.household_id ?? '';

  const addTx: FamilyCtx['addTx'] = useCallback(async (t) => {
    const { data, error: e } = await supabase().from('transactions')
      .insert({ household_id: hid, member_id: me?.id, title: t.title, category: t.category, amount: Math.round(t.amount), account: t.account, occurred_on: t.occurred_on ?? todayISO() })
      .select().single();
    if (e) { showToast('Gagal menyimpan: ' + e.message); return; }
    setTxs((p) => [data as Tx, ...p]);
    setSheet(null);
    showToast(`${t.title} ${rp(t.amount)} tersimpan`, async () => {
      await supabase().from('transactions').delete().eq('id', (data as Tx).id);
      setTxs((p) => p.filter((x) => x.id !== (data as Tx).id));
    });
  }, [hid, me, showToast]);

  const deleteTx: FamilyCtx['deleteTx'] = useCallback(async (id) => {
    const old = txs.find((x) => x.id === id);
    const { error: e } = await supabase().from('transactions').delete().eq('id', id);
    if (e) { showToast('Gagal menghapus: ' + e.message); return; }
    setTxs((p) => p.filter((x) => x.id !== id));
    if (old) showToast(`${old.title} dihapus`, async () => {
      const { id: _id, ...rest } = old; // eslint-disable-line @typescript-eslint/no-unused-vars
      const { data } = await supabase().from('transactions').insert({ ...rest, household_id: hid }).select().single();
      if (data) setTxs((p) => [data as Tx, ...p]);
    });
  }, [txs, hid, showToast]);

  const addItem: FamilyCtx['addItem'] = useCallback(async (i) => {
    const { data, error: e } = await supabase().from('schedule_items').insert({
      household_id: hid, title: i.title, due_on: i.due_on, kind: i.kind ?? 'event', owner: i.owner ?? 'keluarga',
      amount: i.amount ?? null, category: i.category ?? null, parents_only: i.parents_only ?? false, time_label: i.time_label ?? null
    }).select().single();
    if (e) { showToast('Gagal menyimpan: ' + e.message); return; }
    setItems((p) => [...p, data as Item].sort((a, b) => a.due_on.localeCompare(b.due_on)));
    setSheet(null);
    showToast(`Reminder "${i.title}" dibuat`, async () => {
      await supabase().from('schedule_items').delete().eq('id', (data as Item).id);
      setItems((p) => p.filter((x) => x.id !== (data as Item).id));
    });
  }, [hid, showToast]);

  const completeItem: FamilyCtx['completeItem'] = useCallback(async (id) => {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    const sb = supabase();
    const now = new Date().toISOString();
    const { error: e } = await sb.from('schedule_items').update({ done_at: now }).eq('id', id);
    if (e) { showToast('Gagal: ' + e.message); return; }
    setItems((p) => p.map((x) => (x.id === id ? { ...x, done_at: now } : x)));
    let txId: string | null = null;
    if (it.kind === 'bill' && it.amount) {
      const { data } = await sb.from('transactions').insert({
        household_id: hid, member_id: me?.id, title: it.title, category: (it.category as CategoryKey) ?? 'tagihan', amount: it.amount, account: 'Transfer', occurred_on: todayISO()
      }).select().single();
      if (data) { txId = (data as Tx).id; setTxs((p) => [data as Tx, ...p]); }
    }
    showToast(txId ? `${it.title} lunas · tercatat di Budget` : `${it.title} selesai`, async () => {
      await sb.from('schedule_items').update({ done_at: null }).eq('id', id);
      setItems((p) => p.map((x) => (x.id === id ? { ...x, done_at: null } : x)));
      if (txId) { await sb.from('transactions').delete().eq('id', txId); setTxs((p) => p.filter((x) => x.id !== txId)); }
    });
  }, [items, hid, me, showToast]);

  const deleteItem: FamilyCtx['deleteItem'] = useCallback(async (id) => {
    const { error: e } = await supabase().from('schedule_items').delete().eq('id', id);
    if (e) { showToast('Gagal menghapus: ' + e.message); return; }
    setItems((p) => p.filter((x) => x.id !== id));
    setSheet(null);
    showToast('Agenda dihapus');
  }, [showToast]);

  const setLimit: FamilyCtx['setLimit'] = useCallback(async (cat, value) => {
    const v = Math.max(0, Math.round(value));
    setLimits((p) => ({ ...p, [cat]: v }));
    const { error: e } = await supabase().from('budgets').upsert({ household_id: hid, category: cat, limit_amount: v });
    if (e) showToast('Gagal menyimpan batas: ' + e.message);
  }, [hid, showToast]);

  const checkin: FamilyCtx['checkin'] = useCallback(async () => {
    if (!goal || !me) return;
    const day = todayISO();
    if (checkins.some((c) => c.member_id === me.id && c.day === day)) return;
    const { error: e } = await supabase().from('goal_checkins').insert({ goal_id: goal.id, member_id: me.id, household_id: hid, day });
    if (e) { showToast('Gagal check-in: ' + e.message); return; }
    setCheckins((p) => [...p, { goal_id: goal.id, member_id: me.id, day }]);
    showToast('Mantap! Check-in hari ini tercatat');
  }, [goal, me, checkins, hid, showToast]);

  const value = useMemo<FamilyCtx>(() => ({
    status, error, session, me, isParent: me?.role === 'parent', household, members, txs, items, limits, goal, checkins,
    reload, addTx, deleteTx, addItem, completeItem, deleteItem, setLimit, checkin,
    sheet, openSheet: setSheet, toast, showToast, hideToast
  }), [status, error, session, me, household, members, txs, items, limits, goal, checkins, reload, addTx, deleteTx, addItem, completeItem, deleteItem, setLimit, checkin, sheet, toast, showToast, hideToast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
