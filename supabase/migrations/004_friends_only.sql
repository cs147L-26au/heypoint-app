-- 004: HeyPoints can only be sent to accepted friends. Owner: Yinlin (task 5).
-- Run this in Supabase's SQL Editor only after the friends screen works: until people can
-- add each other, every send would fail.

-- In one line: you can create a HeyPoint only as yourself, uncollected, and only to someone
-- you have an accepted friendship with (whichever of you sent the request).
drop policy if exists "insert as sender" on public.heypoints;
create policy "insert as sender" on public.heypoints
  for insert to authenticated with check (
    auth.uid() = sender_id
    and collected_at is null
    and exists (
      select 1 from public.friendships f
      where f.status = 'accepted'
        and ((f.user_id = auth.uid() and f.friend_id = recipient_id)
          or (f.user_id = recipient_id and f.friend_id = auth.uid()))
    )
  );
