-- 006: Replies, Lisa's task 7. An in-card comment thread on each HeyPoint (not new HeyPoints).
-- Run once in the Supabase SQL Editor. Safe to run twice. Never re-run supabase/schema.sql.
--
-- Rules:
--   * Only a HeyPoint's sender and recipient can read or post replies on it.
--   * Replies can only be posted once the recipient has collected the HeyPoint.
--   * A reply can answer another reply (parent_id), one level deep: the app always points a
--     nested reply at the top-level reply. Deleting a reply deletes the replies under it.
--   * You can delete only your own replies. Deleting a HeyPoint row deletes its replies too.

create table if not exists public.heypoint_replies (
  id          uuid primary key default gen_random_uuid(),
  heypoint_id uuid not null references public.heypoints (id) on delete cascade,
  parent_id   uuid references public.heypoint_replies (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  text        text not null check (char_length(btrim(text)) between 1 and 500),
  created_at  timestamptz not null default now()
);

create index if not exists heypoint_replies_heypoint_idx
  on public.heypoint_replies (heypoint_id, created_at);

alter table public.heypoint_replies enable row level security;

-- Signed-in users only; the policies below decide which rows.
grant select, insert, delete on public.heypoint_replies to authenticated;

-- True when I'm the sender or recipient of this HeyPoint. security definer so the check works
-- without the caller needing to read the heypoints row through its own policy.
create or replace function public.is_heypoint_member(hp_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.heypoints h
    where h.id = hp_id and auth.uid() in (h.sender_id, h.recipient_id)
  );
$$;

create or replace function public.is_heypoint_collected(hp_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.heypoints h where h.id = hp_id and h.collected_at is not null
  );
$$;

drop policy if exists "read replies of my heypoints" on public.heypoint_replies;
create policy "read replies of my heypoints" on public.heypoint_replies
  for select to authenticated using (public.is_heypoint_member(heypoint_id));

-- Post as myself, on a HeyPoint I'm part of, after it's collected.
drop policy if exists "reply as myself" on public.heypoint_replies;
create policy "reply as myself" on public.heypoint_replies
  for insert to authenticated
  with check (
    auth.uid() = author_id
    and public.is_heypoint_member(heypoint_id)
    and public.is_heypoint_collected(heypoint_id)
  );

drop policy if exists "delete my replies" on public.heypoint_replies;
create policy "delete my replies" on public.heypoint_replies
  for delete to authenticated using (auth.uid() = author_id);

-- A nested reply must answer a top-level reply on the same HeyPoint.
create or replace function public.heypoint_replies_guard_insert() returns trigger
language plpgsql as $$
declare
  parent public.heypoint_replies;
begin
  if new.parent_id is not null then
    select * into parent from public.heypoint_replies where id = new.parent_id;
    if not found or parent.heypoint_id <> new.heypoint_id then
      raise exception 'That reply isn''t on this HeyPoint';
    end if;
    if parent.parent_id is not null then
      raise exception 'Replies can only go one level deep';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists heypoint_replies_guard_insert on public.heypoint_replies;
create trigger heypoint_replies_guard_insert before insert on public.heypoint_replies
  for each row execute function public.heypoint_replies_guard_insert();

-- ─── Realtime: new and deleted replies arrive live ───────────────────────────
-- Inserts respect the read policy above. Deletes can't be filtered or checked by Realtime, so
-- they carry only the reply's id; the app ignores ids it doesn't have.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'heypoint_replies'
  ) then
    alter publication supabase_realtime add table public.heypoint_replies;
  end if;
end $$;
