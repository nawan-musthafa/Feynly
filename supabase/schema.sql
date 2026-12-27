-- Feynly live duels. Safe to run again.
do $$ declare r record; begin
  for r in select oid::regprocedure as f from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'duel\_%' or proname like 'fy\_%')
  loop execute 'drop function ' || r.f || ' cascade'; end loop;
end $$;

create table if not exists fy_questions (id text primary key, subject text not null, chapter text not null, difficulty text not null, type text not null, prompt text not null, options jsonb, answer text not null, tolerance numeric);
create table if not exists fy_players (id uuid primary key references auth.users on delete cascade, name text not null, elo int not null default 1000, games int not null default 0);
create table if not exists fy_matches (id uuid primary key default gen_random_uuid(), subject text not null, status text not null default 'waiting',
  p1 uuid not null references fy_players, p2 uuid references fy_players, qids text[], started_at timestamptz, ends_at timestamptz,
  seen timestamptz not null default now(), winner uuid, d1 int, d2 int, rematch_id uuid);
create table if not exists fy_solves (match_id uuid references fy_matches on delete cascade, player uuid, idx int, ok boolean not null, ms int not null,
  dmg int not null, heal int not null, recoil int not null, at timestamptz not null default clock_timestamp(), primary key (match_id, player, idx));

-- No direct table access: everything goes through the functions below
alter table fy_questions enable row level security;
alter table fy_players enable row level security;
alter table fy_matches enable row level security;
alter table fy_solves enable row level security;

create function fy_me() returns uuid language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); begin
  if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false) then raise exception 'Sign in first'; end if;
  insert into fy_players(id, name) values (u, left(coalesce(split_part(auth.jwt()->'user_metadata'->>'full_name', ' ', 1), 'Player'), 20))
    on conflict (id) do nothing;
  return u;
end $$;

create function fy_hp(p_match uuid, p_player uuid) returns int language plpgsql security definer set search_path = public as $$
declare hp int := 100; r fy_solves; begin
  for r in select * from fy_solves where match_id = p_match order by at loop
    if r.player = p_player then hp := hp - r.recoil + r.heal; else hp := hp - r.dmg; end if;
    hp := greatest(0, least(100, hp));
  end loop;
  return hp;
end $$;

create function fy_start(p_match uuid, p_rival uuid) returns void language plpgsql security definer set search_path = public as $$
declare m fy_matches; ids text[]; secs int; begin
  select * into m from fy_matches where id = p_match;
  ids := array(select id from fy_questions where subject = initcap(m.subject) order by random() limit 5);
  if cardinality(ids) = 0 then raise exception 'No questions loaded: run questions.sql'; end if;
  select least(480, greatest(300, sum(case difficulty when 'Easy' then 60 when 'Medium' then 90 else 120 end))) into secs from fy_questions where id = any(ids);
  update fy_matches set p2 = p_rival, status = 'active', qids = ids, started_at = now(), ends_at = now() + make_interval(secs => secs) where id = p_match;
end $$;

create function fy_finish(p_match uuid, p_quitter uuid default null) returns void language plpgsql security definer set search_path = public as $$
declare m fy_matches; h1 int; h2 int; c1 int; c2 int; t1 int; t2 int; s numeric; a fy_players; b fy_players; e numeric; k1 int; k2 int; x int; y int; begin
  select * into m from fy_matches where id = p_match for update;
  if m.status <> 'active' then return; end if;
  h1 := fy_hp(p_match, m.p1); h2 := fy_hp(p_match, m.p2);
  select count(*) filter (where ok), coalesce(sum(ms), 0) into c1, t1 from fy_solves where match_id = p_match and player = m.p1;
  select count(*) filter (where ok), coalesce(sum(ms), 0) into c2, t2 from fy_solves where match_id = p_match and player = m.p2;
  s := case when p_quitter = m.p1 then 0 when p_quitter = m.p2 then 1
            when h1 <> h2 then (h1 > h2)::int when c1 <> c2 then (c1 > c2)::int
            when abs(t1 - t2) < 3000 then 0.5 else (t1 < t2)::int end;
  select * into a from fy_players where id = m.p1; select * into b from fy_players where id = m.p2;
  e := 1 / (1 + power(10, (b.elo - a.elo) / 400.0));
  k1 := case when a.games < 10 then 48 else 32 end; k2 := case when b.games < 10 then 48 else 32 end;
  x := round(k1 * (s - e)); y := round(k2 * (e - s));
  update fy_players set elo = greatest(100, elo + x), games = games + 1 where id = m.p1;
  update fy_players set elo = greatest(100, elo + y), games = games + 1 where id = m.p2;
  update fy_matches set status = 'finished', winner = case when s = 1 then m.p1 when s = 0 then m.p2 end, d1 = x, d2 = y where id = p_match;
end $$;

create function duel_join(p_subject text, p_match uuid default null) returns uuid language plpgsql security definer set search_path = public as $$
declare u uuid := fy_me(); m fy_matches; my_elo int; begin
  if p_match is not null then
    select * into m from fy_matches where id = p_match for update;
    if not found then raise exception 'Duel not found'; end if;
    if u = m.p1 or u = m.p2 then return m.id; end if;
    if m.status <> 'waiting' then raise exception 'This duel is no longer open'; end if;
    perform fy_start(m.id, u); return m.id;
  end if;
  if p_subject not in ('physics', 'chemistry', 'mathematics') then raise exception 'Unknown subject'; end if;
  perform pg_advisory_xact_lock(hashtext('duel:' || p_subject));
  select elo into my_elo from fy_players where id = u;
  select f.* into m from fy_matches f join fy_players p on p.id = f.p1
    where f.status = 'waiting' and f.subject = p_subject and f.p1 <> u and f.seen > now() - interval '15 seconds' and abs(p.elo - my_elo) <= 150
    order by f.seen limit 1 for update of f skip locked;
  if found then perform fy_start(m.id, u); return m.id; end if;
  update fy_matches set seen = now() where p1 = u and status = 'waiting' and subject = p_subject and seen > now() - interval '10 minutes' returning * into m;
  if found then return m.id; end if;
  insert into fy_matches(subject, p1) values (p_subject, u) returning * into m;
  return m.id;
end $$;

create function duel_state(p_match uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := fy_me(); m fy_matches; me fy_players; op fy_players; opp uuid; n int; q fy_questions; begin
  select * into m from fy_matches where id = p_match;
  if not found or (u <> m.p1 and u is distinct from m.p2) then raise exception 'Not your duel'; end if;
  if m.status = 'active' and now() >= m.ends_at then perform fy_finish(p_match); select * into m from fy_matches where id = p_match; end if;
  if m.status = 'waiting' then update fy_matches set seen = now() where id = p_match; end if;
  if m.status = 'cancelled' then raise exception 'This duel was cancelled'; end if;
  opp := case when u = m.p1 then m.p2 else m.p1 end;
  select * into me from fy_players where id = u; select * into op from fy_players where id = opp;
  select count(*) into n from fy_solves where match_id = p_match and player = u;
  if m.status = 'active' and n < cardinality(m.qids) and fy_hp(p_match, u) > 0 then select * into q from fy_questions where id = m.qids[n + 1]; end if;
  return jsonb_build_object('status', m.status, 'subject', m.subject, 'index', n, 'total', coalesce(cardinality(m.qids), 5),
    'oppIndex', (select count(*) from fy_solves where match_id = p_match and player = opp),
    'oppCorrect', (select count(*) from fy_solves where match_id = p_match and player = opp and ok),
    'ends', extract(epoch from m.ends_at) * 1000, 'hp', fy_hp(p_match, u), 'oppHp', case when opp is null then 100 else fy_hp(p_match, opp) end,
    'elo', me.elo, 'oppElo', op.elo, 'oppName', op.name,
    'question', case when q.id is null then null else jsonb_build_object('id', q.id, 'chapter', q.chapter, 'type', q.type, 'prompt', q.prompt, 'options', q.options) end,
    'solves', coalesce((select jsonb_agg(jsonb_build_object('ok', ok, 'dmg', dmg, 'heal', heal, 'recoil', recoil, 'ms', ms) order by idx) from fy_solves where match_id = p_match and player = u), '[]'),
    'won', m.winner is not distinct from u, 'draw', m.status = 'finished' and m.winner is null,
    'delta', coalesce(case when u = m.p1 then m.d1 else m.d2 end, 0), 'rematch', m.rematch_id is not null);
end $$;

create function duel_answer(p_match uuid, p_index int, p_answer text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := fy_me(); m fy_matches; q fy_questions; n int; good boolean := false; t int; ratio numeric; pace int; base int; mult numeric; begin
  select * into m from fy_matches where id = p_match for update;
  if not found or (u <> m.p1 and u is distinct from m.p2) or m.status <> 'active' or now() >= m.ends_at then raise exception 'Duel is not active'; end if;
  select count(*) into n from fy_solves where match_id = p_match and player = u;
  if p_index <> n or n >= cardinality(m.qids) then raise exception 'Already answered'; end if;
  select * into q from fy_questions where id = m.qids[n + 1];
  if p_answer ~ '^\s*-?(\d+(\.\d*)?|\.\d+)\s*$' then good := abs(p_answer::numeric - q.answer::numeric) <= case when q.type = 'mcq' then 0 else coalesce(q.tolerance, 0.01) end; end if;
  t := extract(epoch from now() - coalesce((select max(at) from fy_solves where match_id = p_match and player = u), m.started_at)) * 1000;
  pace := case q.difficulty when 'Easy' then 60 when 'Medium' then 90 else 120 end;
  ratio := t / 1000.0 / pace;
  base := case when ratio < 0.4 then 28 when ratio < 0.7 then 22 when ratio < 1.1 then 16 when ratio < 1.6 then 10 else 6 end;
  mult := case q.difficulty when 'Easy' then 0.8 when 'Medium' then 1 else 1.2 end;
  insert into fy_solves(match_id, player, idx, ok, ms, dmg, heal, recoil) values (p_match, u, n, good, t,
    case when good then round(base * mult) else 0 end, case when good and ratio < 0.4 and q.difficulty = 'Hard' then 6 else 0 end, case when good then 0 else 10 end);
  if fy_hp(p_match, m.p1) = 0 or fy_hp(p_match, m.p2) = 0
     or (select count(*) from fy_solves where match_id = p_match) >= 2 * cardinality(m.qids) then perform fy_finish(p_match); end if;
  return jsonb_build_object('ok', good, 'answer', q.answer);
end $$;

create function duel_leave(p_match uuid) returns void language plpgsql security definer set search_path = public as $$
declare u uuid := fy_me(); m fy_matches; begin
  select * into m from fy_matches where id = p_match for update;
  if m.status = 'waiting' and m.p1 = u then update fy_matches set status = 'cancelled' where id = p_match;
  elsif m.status = 'active' and (u = m.p1 or u = m.p2) then perform fy_finish(p_match, u); end if;
end $$;

create function duel_rematch(p_match uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare u uuid := fy_me(); m fy_matches; nx uuid; begin
  select * into m from fy_matches where id = p_match for update;
  if not found or m.status <> 'finished' or (u <> m.p1 and u <> m.p2) then raise exception 'No rematch available'; end if;
  if m.rematch_id is null then
    insert into fy_matches(subject, p1, seen) values (m.subject, u, 'epoch') returning id into nx; -- private: never random-matched
    update fy_matches set rematch_id = nx where id = p_match;
    return nx;
  end if;
  if exists (select 1 from fy_matches where id = m.rematch_id and status = 'waiting' and p1 <> u) then perform fy_start(m.rematch_id, u); end if;
  return m.rematch_id;
end $$;

-- Only signed-in users may call the duel functions; helpers are internal
do $$ declare r record; begin
  for r in select oid::regprocedure as f, proname from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'duel\_%' or proname like 'fy\_%') loop
    execute format('revoke all on function %s from public, anon, authenticated', r.f);
    if r.proname like 'duel\_%' then execute format('grant execute on function %s to authenticated', r.f); end if;
  end loop;
end $$;
