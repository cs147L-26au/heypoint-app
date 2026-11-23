-- 002: login. Links profiles to Supabase Auth and replaces the DEV ONLY anon policies with real ones.
-- Run once in the Supabase SQL Editor, after schema.sql. Don't re-run schema.sql afterwards: its
-- seed rows and anon policies are what this file removes.
--
-- WARNING: deletes every HeyPoint, friendship and profile (dev test data only).

begin;

-- ─── Wipe dev data ───────────────────────────────────────────────────────────
-- The three seeded profiles have no login account, so they can't survive the foreign key below.
delete from public.heypoints;
delete from public.friendships;
delete from public.profiles;

-- ─── Profiles: one per login account ─────────────────────────────────────────
alter table public.profiles alter column id drop default;
alter table public.profiles
  add constraint profiles_id_fkey foreign key (id) references auth.users (id) on delete cascade;

-- Picked on the profile setup screen; null until then (the app sends null usernames to setup).
alter table public.profiles add column if not exists username text unique
  check (username ~ '^[a-z0-9_]{3,20}$');
alter table public.profiles add column if not exists avatar_url text;

-- Every new login account gets an empty profile row. display_name starts as the part of the
-- email before the @; profile setup replaces it with the username.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── HeyPoints: replies (Lisa's task 7) ──────────────────────────────────────
alter table public.heypoints add column if not exists reply_to_id uuid
  references public.heypoints (id) on delete set null;

-- ─── Remove the DEV ONLY access ──────────────────────────────────────────────
drop policy if exists "dev anon all profiles" on public.profiles;
drop policy if exists "dev anon all friendships" on public.friendships;
drop policy if exists "dev anon all heypoints" on public.heypoints;
revoke select, insert, update, delete on public.profiles, public.friendships, public.heypoints from anon;

grant select, insert, update, delete on public.profiles, public.friendships to authenticated;
grant select, insert on public.heypoints to authenticated;
-- Only these columns can change after a HeyPoint is created; the trigger below checks who.
revoke update on public.heypoints from authenticated;
grant update (collected_at, hidden_for_sender, hidden_for_recipient, text, image_url)
  on public.heypoints to authenticated;

-- ─── Profiles policies ───────────────────────────────────────────────────────
-- Any signed-in user can read profiles (needed to search usernames and show names on cards).
drop policy if exists "read profiles" on public.profiles;
create policy "read profiles" on public.profiles
  for select to authenticated using (true);

-- You can only change your own profile.
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- ─── Friendships policies ────────────────────────────────────────────────────
-- You see only friendships you're part of.
drop policy if exists "read own friendships" on public.friendships;
create policy "read own friendships" on public.friendships
  for select to authenticated using (auth.uid() in (user_id, friend_id));

-- You can only send a request as yourself, and it starts pending.
drop policy if exists "send friend request" on public.friendships;
create policy "send friend request" on public.friendships
  for insert to authenticated with check (auth.uid() = user_id and status = 'pending');

-- Only the person who was asked can accept.
drop policy if exists "accept friend request" on public.friendships;
create policy "accept friend request" on public.friendships
  for update to authenticated using (auth.uid() = friend_id) with check (auth.uid() = friend_id);

-- Either side can decline, cancel or unfriend.
drop policy if exists "remove friendship" on public.friendships;
create policy "remove friendship" on public.friendships
  for delete to authenticated using (auth.uid() in (user_id, friend_id));

-- ─── HeyPoints policies ──────────────────────────────────────────────────────
-- You see a HeyPoint only as its sender or recipient.
drop policy if exists "read own heypoints" on public.heypoints;
create policy "read own heypoints" on public.heypoints
  for select to authenticated using (auth.uid() in (sender_id, recipient_id));

-- You can only create HeyPoints as the sender, and they start uncollected.
-- (Yinlin's 004_friends_only.sql later adds: the recipient must be an accepted friend.)
drop policy if exists "insert as sender" on public.heypoints;
create policy "insert as sender" on public.heypoints
  for insert to authenticated with check (auth.uid() = sender_id and collected_at is null);

-- Sender and recipient can both update; the trigger decides which columns each may change.
drop policy if exists "sender or recipient updates" on public.heypoints;
create policy "sender or recipient updates" on public.heypoints
  for update to authenticated
  using (auth.uid() in (sender_id, recipient_id))
  with check (auth.uid() in (sender_id, recipient_id));

-- Collect and hide-for-recipient: recipient only. Hide-for-sender and edits: sender only,
-- and edits only before it's collected (Yinlin's task 11).
create or replace function public.heypoints_guard_update() returns trigger
language plpgsql as $$
begin
  if new.collected_at is distinct from old.collected_at and auth.uid() <> old.recipient_id then
    raise exception 'Only the recipient can collect a HeyPoint';
  end if;
  if new.hidden_for_recipient is distinct from old.hidden_for_recipient and auth.uid() <> old.recipient_id then
    raise exception 'Only the recipient can hide it for the recipient';
  end if;
  if new.hidden_for_sender is distinct from old.hidden_for_sender and auth.uid() <> old.sender_id then
    raise exception 'Only the sender can hide it for the sender';
  end if;
  if (new.text is distinct from old.text or new.image_url is distinct from old.image_url) then
    if auth.uid() <> old.sender_id then
      raise exception 'Only the sender can edit a HeyPoint';
    end if;
    if old.collected_at is not null then
      raise exception 'This HeyPoint was already collected, so it can''t be edited';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists heypoints_guard_update on public.heypoints;
create trigger heypoints_guard_update before update on public.heypoints
  for each row execute function public.heypoints_guard_update();

-- ─── Storage ─────────────────────────────────────────────────────────────────
-- Only signed-in users can upload. Reading stays public: anyone with a file's exact URL can open it.
drop policy if exists "dev anon upload heypoint-media" on storage.objects;
drop policy if exists "signed-in upload heypoint-media" on storage.objects;
create policy "signed-in upload heypoint-media" on storage.objects
  for insert to authenticated with check (bucket_id = 'heypoint-media');

-- ─── Realtime: new and changed HeyPoints arrive live ─────────────────────────
-- Realtime respects the policies above, so each person only receives their own HeyPoints.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'heypoints'
  ) then
    alter publication supabase_realtime add table public.heypoints;
  end if;
end $$;

commit;
