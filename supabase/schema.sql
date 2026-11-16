-- HeyPoint schema. Run the whole file in the Supabase SQL Editor (Dashboard > SQL Editor > New query).
-- Safe to re-run: tables use IF NOT EXISTS, policies are dropped and recreated, seed rows are skipped if present.
-- Matches src/types/heypoint.ts.

-- ─── Tables ──────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  -- When login lands, make this: id uuid primary key references auth.users (id) on delete cascade
  display_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.friendships (
  user_id uuid not null references public.profiles (id) on delete cascade,
  friend_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.heypoints (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  text text,
  image_url text,
  created_at timestamptz not null default now(),
  collected_at timestamptz, -- null = undiscovered
  hidden_for_sender boolean not null default false,
  hidden_for_recipient boolean not null default false,
  check (text is not null or image_url is not null),
  check (sender_id <> recipient_id)
);

create index if not exists heypoints_recipient_idx on public.heypoints (recipient_id, collected_at);
create index if not exists heypoints_sender_idx on public.heypoints (sender_id);

-- ─── Row-level security ─────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.heypoints enable row level security;

grant select, insert, update, delete on public.profiles, public.friendships, public.heypoints to anon;

-- DEV ONLY: replace with auth.uid() checks when login lands
drop policy if exists "dev anon all profiles" on public.profiles;
create policy "dev anon all profiles" on public.profiles
  for all to anon using (true) with check (true);

-- DEV ONLY: replace with auth.uid() checks when login lands
drop policy if exists "dev anon all friendships" on public.friendships;
create policy "dev anon all friendships" on public.friendships
  for all to anon using (true) with check (true);

-- DEV ONLY: replace with auth.uid() checks when login lands
drop policy if exists "dev anon all heypoints" on public.heypoints;
create policy "dev anon all heypoints" on public.heypoints
  for all to anon using (true) with check (true);

-- ─── Real policies (enable when login lands) ─────────────────────────────────
-- Then: drop the three "dev anon all" policies above, revoke the anon grant,
-- and uncomment this block.
--
-- revoke select, insert, update, delete on public.heypoints from anon;
--
-- -- Read a HeyPoint only as its sender or recipient.
-- create policy "read own heypoints" on public.heypoints
--   for select to authenticated
--   using (auth.uid() = sender_id or auth.uid() = recipient_id);
--
-- -- Insert only as the sender.
-- create policy "insert as sender" on public.heypoints
--   for insert to authenticated
--   with check (auth.uid() = sender_id);
--
-- -- Update only as recipient (collect) ...
-- create policy "recipient updates" on public.heypoints
--   for update to authenticated
--   using (auth.uid() = recipient_id) with check (auth.uid() = recipient_id);
-- -- ... or as sender (hide your own sent HeyPoint).
-- create policy "sender updates" on public.heypoints
--   for update to authenticated
--   using (auth.uid() = sender_id) with check (auth.uid() = sender_id);
--
-- -- RLS can't limit columns, so allow updates to these three columns only ...
-- revoke update on public.heypoints from authenticated;
-- grant update (collected_at, hidden_for_sender, hidden_for_recipient) on public.heypoints to authenticated;
--
-- -- ... and make sure each side only changes its own columns.
-- create or replace function public.heypoints_guard_update() returns trigger
-- language plpgsql as $$
-- begin
--   if new.collected_at is distinct from old.collected_at and auth.uid() <> old.recipient_id then
--     raise exception 'Only the recipient can collect a HeyPoint';
--   end if;
--   if new.hidden_for_recipient is distinct from old.hidden_for_recipient and auth.uid() <> old.recipient_id then
--     raise exception 'Only the recipient can hide it for the recipient';
--   end if;
--   if new.hidden_for_sender is distinct from old.hidden_for_sender and auth.uid() <> old.sender_id then
--     raise exception 'Only the sender can hide it for the sender';
--   end if;
--   return new;
-- end $$;
-- create trigger heypoints_guard_update before update on public.heypoints
--   for each row execute function public.heypoints_guard_update();

-- ─── Storage: heypoint-media bucket (public read) ────────────────────────────

insert into storage.buckets (id, name, public)
values ('heypoint-media', 'heypoint-media', true)
on conflict (id) do update set public = true;

-- DEV ONLY: replace with auth.uid() checks when login lands
drop policy if exists "dev anon upload heypoint-media" on storage.objects;
create policy "dev anon upload heypoint-media" on storage.objects
  for insert to anon with check (bucket_id = 'heypoint-media');

drop policy if exists "anon read heypoint-media" on storage.objects;
create policy "anon read heypoint-media" on storage.objects
  for select to anon using (bucket_id = 'heypoint-media');

-- ─── Seed: the three of us ───────────────────────────────────────────────────

insert into public.profiles (display_name)
select name from (values ('Lisa'), ('Yinlin'), ('Derrick')) as seed (name)
where not exists (select 1 from public.profiles p where p.display_name = seed.name);
