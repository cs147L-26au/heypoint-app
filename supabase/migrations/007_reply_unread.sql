-- 007: Unread replies, Lisa's task 7. Shows a speech bubble on a HeyPoint while the OTHER person
-- has left a reply you haven't opened yet. Run once in the Supabase SQL Editor (after 006).
-- Safe to run twice. Never re-run supabase/schema.sql.
--
-- How it works:
--   * heypoints.last_reply_at / last_reply_by say who wrote the newest reply, and when. A trigger on
--     heypoint_replies keeps them up to date (also after a delete).
--   * sender_replies_read_at / recipient_replies_read_at say when each side last opened the thread.
--     The app sets them only through mark_replies_read(), which uses the database clock.
--   * Unread for me = last_reply_by is not me, and last_reply_at is after my read time.
-- These ride on the heypoints row, so Realtime (already on for heypoints) delivers every change to
-- both phones with no new subscription.

alter table public.heypoints
  add column if not exists last_reply_at timestamptz,
  add column if not exists last_reply_by uuid references public.profiles (id) on delete set null,
  add column if not exists sender_replies_read_at timestamptz,
  add column if not exists recipient_replies_read_at timestamptz;

-- Nobody can write these four columns directly: UPDATE is column-granted in 002_auth.sql (these
-- aren't in it), and a new HeyPoint always starts with them empty.
create or replace function public.heypoints_clear_reply_state() returns trigger
language plpgsql as $$
begin
  new.last_reply_at := null;
  new.last_reply_by := null;
  new.sender_replies_read_at := null;
  new.recipient_replies_read_at := null;
  return new;
end $$;

drop trigger if exists heypoints_clear_reply_state on public.heypoints;
create trigger heypoints_clear_reply_state before insert on public.heypoints
  for each row execute function public.heypoints_clear_reply_state();

-- Keep last_reply_* in step with the thread. security definer: the replier can't update heypoints.
create or replace function public.heypoint_replies_touch_heypoint() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update public.heypoints
      set last_reply_at = new.created_at, last_reply_by = new.author_id
      where id = new.heypoint_id;
  else
    -- A reply was deleted: fall back to the newest one left, or to none.
    update public.heypoints h
      set last_reply_at = r.created_at, last_reply_by = r.author_id
      from (
        select created_at, author_id from public.heypoint_replies
        where heypoint_id = old.heypoint_id
        order by created_at desc limit 1
      ) r
      where h.id = old.heypoint_id;
    if not found then
      update public.heypoints set last_reply_at = null, last_reply_by = null
        where id = old.heypoint_id;
    end if;
  end if;
  return null;
end $$;

drop trigger if exists heypoint_replies_touch_heypoint on public.heypoint_replies;
create trigger heypoint_replies_touch_heypoint after insert or delete on public.heypoint_replies
  for each row execute function public.heypoint_replies_touch_heypoint();

-- Backfill HeyPoints that already have replies (from testing 006): treat them as read, so no
-- bubbles appear for old replies.
update public.heypoints h
  set last_reply_at = r.created_at,
      last_reply_by = r.author_id,
      sender_replies_read_at = now(),
      recipient_replies_read_at = now()
  from (
    select distinct on (heypoint_id) heypoint_id, created_at, author_id
    from public.heypoint_replies order by heypoint_id, created_at desc
  ) r
  where h.id = r.heypoint_id and h.last_reply_at is null;

-- "I've opened the replies on this HeyPoint": stamps my side's read time, whichever side I'm on.
create or replace function public.mark_replies_read(hp_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.heypoints
    set sender_replies_read_at =
          case when auth.uid() = sender_id then now() else sender_replies_read_at end,
        recipient_replies_read_at =
          case when auth.uid() = recipient_id then now() else recipient_replies_read_at end
    where id = hp_id and auth.uid() in (sender_id, recipient_id);
end $$;

revoke execute on function public.mark_replies_read(uuid) from public, anon;
grant execute on function public.mark_replies_read(uuid) to authenticated;
