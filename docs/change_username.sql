-- Lets a signed-in student change their own username, and nobody else's.
-- It only adds one function. No table, row or rule that is there today is changed.
-- Two copies of the name are kept (profiles for the list of names, auth.users for what the site shows), and both change in one step.
-- Answers: ok, taken, bad (not 3 to 20 letters, numbers or _), signin (not signed in), none (no profile).
-- To take it away again:  drop function public.change_username(text);
create or replace function public.change_username(u text) returns text
language plpgsql security definer set search_path to '' as $$
declare
  me uuid := (select auth.uid());
  n text := lower(trim(coalesce(u, '')));
begin
  if me is null then return 'signin'; end if;
  if n !~ '^[a-z0-9_]{3,20}$' then return 'bad'; end if;
  begin
    update public.profiles set username = n where id = me;
    if not found then return 'none'; end if;
  exception when unique_violation then return 'taken';
  end;
  update auth.users
     set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('username', n)
   where id = me;
  return 'ok';
end $$;
revoke all on function public.change_username(text) from public, anon;
grant execute on function public.change_username(text) to authenticated;
