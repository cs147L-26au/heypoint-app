-- 005: the sender can move a HeyPoint they sent, until it's collected. Owner: Yinlin (task 11).
-- Run this in Supabase's SQL Editor. Until it runs, saving an edit that changes the location
-- fails with "permission denied"; edits to only the text or photo keep working.

-- lat and lng join the columns that can change after a HeyPoint is created (002_auth.sql).
grant update (lat, lng) on public.heypoints to authenticated;

-- Same guard as 002_auth.sql, with lat and lng treated like text and photo: sender only,
-- and only before it's collected.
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
  if (new.text is distinct from old.text or new.image_url is distinct from old.image_url
      or new.lat is distinct from old.lat or new.lng is distinct from old.lng) then
    if auth.uid() <> old.sender_id then
      raise exception 'Only the sender can edit a HeyPoint';
    end if;
    if old.collected_at is not null then
      raise exception 'This HeyPoint was already collected, so it can''t be edited';
    end if;
  end if;
  return new;
end $$;
