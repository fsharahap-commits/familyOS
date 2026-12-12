-- =====================================================================
-- Family OS v0.2 — skema database (Supabase / PostgreSQL)
-- Cara pakai: Supabase → SQL Editor → New query → tempel seluruh isi file ini → Run.
-- Aman dijalankan sekali pada proyek baru.
-- Prinsip: data dipisah per keluarga (household) + Row Level Security di semua tabel.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------- Tabel ----------------
create table if not exists households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_parent text not null unique default upper(substr(md5(random()::text), 1, 6)),
  invite_child text not null unique default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz not null default now()
);

create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  display_name text not null,
  role text not null default 'child' check (role in ('parent', 'child')),
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);
create index if not exists members_user_idx on members(user_id);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  title text not null,
  category text not null,
  amount bigint not null check (amount > 0),
  account text not null default 'Tunai',
  occurred_on date not null default current_date,
  member_id uuid references members(id) on delete set null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists transactions_hh_date_idx on transactions(household_id, occurred_on desc);

create table if not exists budgets (
  household_id uuid not null references households(id) on delete cascade,
  category text not null,
  limit_amount bigint not null check (limit_amount >= 0),
  primary key (household_id, category)
);

-- Satu tabel untuk tagihan, agenda, dan perawatan (reminder + kalender)
create table if not exists schedule_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  kind text not null default 'event' check (kind in ('bill', 'event', 'maint')),
  title text not null,
  due_on date not null,
  time_label text,
  owner text not null default 'keluarga',          -- id anggota, atau 'keluarga'
  amount bigint,
  category text,
  parents_only boolean not null default false,
  done_at timestamptz,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists schedule_hh_due_idx on schedule_items(household_id, due_on);

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  title text not null,
  target_days int not null default 30,
  started_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists goal_checkins (
  goal_id uuid not null references goals(id) on delete cascade,
  member_id uuid not null references members(id) on delete cascade,
  household_id uuid not null references households(id) on delete cascade,
  day date not null default current_date,
  primary key (goal_id, member_id, day)
);

-- ---------------- Fungsi bantu RLS ----------------
create or replace function is_member(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members m where m.household_id = h and m.user_id = auth.uid());
$$;

create or replace function is_parent(h uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members m where m.household_id = h and m.user_id = auth.uid() and m.role = 'parent');
$$;

-- ---------------- RPC ----------------
-- Membuat keluarga baru; pembuatnya otomatis menjadi orang tua. Mengisi budget & tantangan awal.
create or replace function create_household(p_name text, p_display_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  insert into households(name) values (p_name) returning id into h;
  insert into members(household_id, user_id, display_name, role) values (h, auth.uid(), p_display_name, 'parent');
  insert into budgets(household_id, category, limit_amount) values
    (h, 'makan', 4000000), (h, 'tagihan', 2500000), (h, 'pendidikan', 3000000), (h, 'transport', 1500000),
    (h, 'kesehatan', 750000), (h, 'hiburan', 1000000), (h, 'lain', 750000);
  insert into goals(household_id, title, target_days) values (h, '30 hari tanpa mie instan', 30);
  return h;
end; $$;

-- Bergabung dengan kode undangan. Kode orang tua → peran parent, kode anak → peran child.
create or replace function join_household(p_code text, p_display_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare h uuid; r text;
begin
  if auth.uid() is null then raise exception 'Harus login'; end if;
  select id, 'parent' into h, r from households where invite_parent = upper(trim(p_code));
  if h is null then
    select id, 'child' into h, r from households where invite_child = upper(trim(p_code));
  end if;
  if h is null then raise exception 'Kode undangan tidak ditemukan'; end if;
  insert into members(household_id, user_id, display_name, role) values (h, auth.uid(), p_display_name, r)
  on conflict (household_id, user_id) do nothing;
  return h;
end; $$;

grant execute on function create_household(text, text) to authenticated;
grant execute on function join_household(text, text) to authenticated;

-- ---------------- Row Level Security ----------------
alter table households enable row level security;
alter table members enable row level security;
alter table transactions enable row level security;
alter table budgets enable row level security;
alter table schedule_items enable row level security;
alter table goals enable row level security;
alter table goal_checkins enable row level security;

drop policy if exists hh_select on households;
create policy hh_select on households for select using (is_member(id));
drop policy if exists hh_update on households;
create policy hh_update on households for update using (is_parent(id));

drop policy if exists mem_select on members;
create policy mem_select on members for select using (is_member(household_id));
drop policy if exists mem_update on members;
create policy mem_update on members for update using (is_parent(household_id) or user_id = auth.uid());
drop policy if exists mem_delete on members;
create policy mem_delete on members for delete using (is_parent(household_id));

-- Transaksi: orang tua melihat semua; anak hanya melihat yang ia catat sendiri.
drop policy if exists tx_select on transactions;
create policy tx_select on transactions for select using (is_parent(household_id) or (is_member(household_id) and created_by = auth.uid()));
drop policy if exists tx_insert on transactions;
create policy tx_insert on transactions for insert with check (is_member(household_id) and created_by = auth.uid());
drop policy if exists tx_update on transactions;
create policy tx_update on transactions for update using (is_parent(household_id) or created_by = auth.uid());
drop policy if exists tx_delete on transactions;
create policy tx_delete on transactions for delete using (is_parent(household_id) or created_by = auth.uid());

-- Budget: khusus orang tua.
drop policy if exists bud_all on budgets;
create policy bud_all on budgets for all using (is_parent(household_id)) with check (is_parent(household_id));

-- Jadwal: semua anggota, kecuali item "parents_only" (tagihan) yang hanya terlihat orang tua.
drop policy if exists sch_select on schedule_items;
create policy sch_select on schedule_items for select using (is_member(household_id) and (not parents_only or is_parent(household_id)));
drop policy if exists sch_insert on schedule_items;
create policy sch_insert on schedule_items for insert with check (is_member(household_id) and (not parents_only or is_parent(household_id)));
drop policy if exists sch_update on schedule_items;
create policy sch_update on schedule_items for update using (is_member(household_id) and (not parents_only or is_parent(household_id)));
drop policy if exists sch_delete on schedule_items;
create policy sch_delete on schedule_items for delete using (is_parent(household_id) or created_by = auth.uid());

drop policy if exists goal_select on goals;
create policy goal_select on goals for select using (is_member(household_id));
drop policy if exists goal_write on goals;
create policy goal_write on goals for all using (is_parent(household_id)) with check (is_parent(household_id));

drop policy if exists chk_select on goal_checkins;
create policy chk_select on goal_checkins for select using (is_member(household_id));
drop policy if exists chk_insert on goal_checkins;
create policy chk_insert on goal_checkins for insert with check (
  is_member(household_id) and exists (select 1 from members m where m.id = member_id and m.user_id = auth.uid())
);

-- ---------------- Realtime: perubahan langsung terlihat di HP pasangan ----------------
do $$ begin
  begin alter publication supabase_realtime add table transactions; exception when others then null; end;
  begin alter publication supabase_realtime add table schedule_items; exception when others then null; end;
  begin alter publication supabase_realtime add table goal_checkins; exception when others then null; end;
  begin alter publication supabase_realtime add table members; exception when others then null; end;
end $$;
