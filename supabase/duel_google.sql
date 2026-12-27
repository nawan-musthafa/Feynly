-- Run after duel.sql: duels now require a Google account and show the Google name.
create or replace function duel_me() returns duel_profiles language plpgsql security definer set search_path=public as $$
declare r duel_profiles; begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise 'Sign in with Google to duel'; end if;
  insert into duel_profiles(id,name) values(auth.uid(), coalesce(auth.jwt()->'user_metadata'->>'full_name','Player'))
    on conflict(id) do update set name=excluded.name;
  select * into r from duel_profiles where id=auth.uid(); return r;
end $$;