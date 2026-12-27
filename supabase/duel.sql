-- Online duel. Run once in Supabase SQL editor. New tables only; nothing existing is altered.
create table duel_questions(id text primary key, subject text, type text, prompt text, options jsonb, diagram text, difficulty text, answer text, tolerance numeric default 0);
create table duel_profiles(id uuid primary key references auth.users on delete cascade, name text, elo int not null default 1200, pass_until timestamptz);
create table duel_matches(id uuid primary key default gen_random_uuid(), subject text not null,
  p1 uuid not null references duel_profiles, p2 uuid references duel_profiles,
  status text not null default 'waiting' check(status in('waiting','active','finished')),
  question_ids text[] not null, p1_hp int default 100, p2_hp int default 100, p1_i int default 0, p2_i int default 0,
  p1_at timestamptz, p2_at timestamptz, winner uuid, p1_delta int, p2_delta int, rematch uuid, private boolean default false,
  seen timestamptz default now(), started_at timestamptz, created_at timestamptz default now());
create table duel_events(id uuid primary key default gen_random_uuid(), match_id uuid references duel_matches on delete cascade,
  user_id uuid, question_id text, is_correct boolean, time_ms int, damage_dealt int, self_recoil int, heal int, created_at timestamptz default now());
-- No policies: clients can only go through the functions below.
alter table duel_questions enable row level security;
alter table duel_profiles enable row level security;
alter table duel_matches enable row level security;
alter table duel_events enable row level security;

create function duel_limit_enabled() returns boolean language sql immutable as 'select false'; -- freemium gate

create function duel_me() returns duel_profiles language plpgsql security definer set search_path=public as $$
declare r duel_profiles; begin
  if auth.uid() is null then raise 'Sign in required'; end if;
  insert into duel_profiles(id,name) values(auth.uid(),'Player '||upper(left(auth.uid()::text,4))) on conflict do nothing;
  select * into r from duel_profiles where id=auth.uid(); return r;
end $$;

create function duel_new(p_subject text, p_private boolean) returns uuid language plpgsql security definer set search_path=public as $$
declare v uuid; q text[]; begin
  select array_agg(id) into q from (select id from duel_questions where subject=p_subject order by random() limit 7) x;
  if q is null then raise 'No questions for %. Run duel_seed.sql', p_subject; end if;
  insert into duel_matches(subject,p1,question_ids,private) values(p_subject,auth.uid(),q,p_private) returning id into v; return v;
end $$;

create function duel_enter(p_match uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  update duel_matches set p2=auth.uid(), status='active', started_at=now(), p1_at=now(), p2_at=now()
   where id=p_match and status='waiting' and p1<>auth.uid();
end $$;

create function duel_join(p_subject text, p_match uuid default null) returns uuid language plpgsql security definer set search_path=public as $$
declare me duel_profiles; v uuid; begin
  me := duel_me();
  if duel_limit_enabled() and coalesce(me.pass_until,'-infinity')<now() and
    (select count(*) from duel_matches where me.id in(p1,p2) and started_at>date_trunc('day',now()))>=3
  then raise 'Daily free duels used. Get a Season Pass.'; end if;
  if p_match is not null then
    perform duel_enter(p_match);
    if not exists(select 1 from duel_matches where id=p_match and me.id in(p1,p2)) then raise 'This duel is full or gone'; end if;
    return p_match;
  end if;
  perform pg_advisory_xact_lock(hashtext('duel'||p_subject));
  select m.id into v from duel_matches m join duel_profiles o on o.id=m.p1
   where m.status='waiting' and not m.private and m.subject=p_subject and m.p1<>me.id
     and abs(o.elo-me.elo)<=150 and m.seen>now()-interval '8 seconds' order by m.created_at limit 1 for update of m skip locked;
  if v is null then return duel_new(p_subject,false); end if;
  perform duel_enter(v); return v;
end $$;

create function duel_finish(p_match uuid, p_winner uuid) returns void language plpgsql security definer set search_path=public as $$
declare m duel_matches; a int; b int; d int; begin
  select * into m from duel_matches where id=p_match for update;
  if m.status<>'active' then return; end if;
  select elo into a from duel_profiles where id=m.p1; select elo into b from duel_profiles where id=m.p2;
  d := round(32*((case when p_winner is null then 0.5 when p_winner=m.p1 then 1 else 0 end) - 1/(1+power(10,(b-a)/400.0))));
  update duel_profiles set elo=greatest(100,elo+d) where id=m.p1;
  update duel_profiles set elo=greatest(100,elo-d) where id=m.p2;
  update duel_matches set status='finished', winner=p_winner, p1_delta=d, p2_delta=-d where id=p_match;
end $$;

create function duel_settle(p_match uuid) returns void language plpgsql security definer set search_path=public as $$
declare m duel_matches; n int; begin
  select * into m from duel_matches where id=p_match; n := cardinality(m.question_ids);
  if m.status='active' and (m.p1_hp<=0 or m.p2_hp<=0 or (m.p1_i>=n and m.p2_i>=n) or now()>m.started_at+interval '5 minutes') then
    perform duel_finish(p_match, case when m.p1_hp>m.p2_hp then m.p1 when m.p2_hp>m.p1_hp then m.p2 end);
  end if;
end $$;

create function duel_state(p_match uuid) returns json language plpgsql security definer set search_path=public as $$
declare m duel_matches; one boolean; me duel_profiles; opp duel_profiles; i int; q json; begin
  perform duel_settle(p_match);
  select * into m from duel_matches where id=p_match and auth.uid() in(p1,p2);
  if not found then raise 'Duel not found'; end if;
  one := m.p1=auth.uid();
  if m.status='waiting' then update duel_matches set seen=now() where id=p_match; end if;
  select * into me from duel_profiles where id=auth.uid();
  select * into opp from duel_profiles where id=case when one then m.p2 else m.p1 end;
  i := case when one then m.p1_i else m.p2_i end;
  if m.status='active' then
    select json_build_object('type',type,'prompt',prompt,'options',options,'diagram',diagram) into q from duel_questions where id=m.question_ids[i+1];
  end if;
  return json_build_object('id',m.id,'status',m.status,'subject',m.subject,'index',i,'total',cardinality(m.question_ids),'question',q,
    'ends',extract(epoch from m.started_at+interval '5 minutes')*1000,
    'hp',case when one then m.p1_hp else m.p2_hp end,'oppHp',case when one then m.p2_hp else m.p1_hp end,
    'elo',me.elo,'oppElo',opp.elo,'name',me.name,'oppName',opp.name,'oppIndex',case when one then m.p2_i else m.p1_i end,
    'won',m.winner=auth.uid(),'draw',m.winner is null,'delta',case when one then m.p1_delta else m.p2_delta end,'rematch',m.rematch,
    'solves',(select coalesce(json_agg(json_build_object('ok',is_correct,'ms',time_ms,'dmg',damage_dealt,'recoil',self_recoil,'heal',heal) order by created_at),'[]') from duel_events where match_id=p_match and user_id=auth.uid()));
end $$;

create function duel_answer(p_match uuid, p_index int, p_answer text) returns void language plpgsql security definer set search_path=public as $$
declare m duel_matches; q duel_questions; one boolean; i int; ms int; ok boolean; dmg int:=0; rec int:=0; heal int:=0; hp int; begin
  select * into m from duel_matches where id=p_match and auth.uid() in(p1,p2) for update;
  if not found or m.status<>'active' or now()>m.started_at+interval '5 minutes' then return; end if;
  one := m.p1=auth.uid(); i := case when one then m.p1_i else m.p2_i end;
  if i<>p_index or i>=cardinality(m.question_ids) then return; end if; -- blocks double submits
  select * into q from duel_questions where id=m.question_ids[i+1];
  ms := extract(epoch from now()-case when one then m.p1_at else m.p2_at end)*1000;
  if q.type='mcq' then ok := p_answer=q.answer;
  else ok := p_answer ~ '^\s*-?[0-9]+(\.[0-9]+)?\s*$' and abs(p_answer::numeric-q.answer::numeric)<=q.tolerance; end if;
  ok := coalesce(ok,false);
  hp := case when one then m.p1_hp else m.p2_hp end;
  if ok then
    dmg := 14+round(10*greatest(0,1-ms/60000.0));
    if ms<=25000 and q.difficulty<>'Easy' then heal := least(6,100-hp); end if;
  else rec := 10; end if;
  update duel_matches set
    p1_hp=greatest(0,p1_hp + case when one then heal-rec else -dmg end),
    p2_hp=greatest(0,p2_hp + case when one then -dmg else heal-rec end),
    p1_i=p1_i+one::int, p2_i=p2_i+(not one)::int,
    p1_at=case when one then now() else p1_at end, p2_at=case when one then p2_at else now() end
   where id=p_match;
  insert into duel_events(match_id,user_id,question_id,is_correct,time_ms,damage_dealt,self_recoil,heal) values(p_match,auth.uid(),q.id,ok,ms,dmg,rec,heal);
  perform duel_settle(p_match);
end $$;

create function duel_leave(p_match uuid) returns void language plpgsql security definer set search_path=public as $$
declare m duel_matches; begin
  select * into m from duel_matches where id=p_match and auth.uid() in(p1,p2);
  if m.status='active' then perform duel_finish(p_match, case when m.p1=auth.uid() then m.p2 else m.p1 end);
  elsif m.status='waiting' then delete from duel_matches where id=p_match; end if;
end $$;

create function duel_rematch(p_match uuid) returns uuid language plpgsql security definer set search_path=public as $$
declare m duel_matches; v uuid; begin
  select * into m from duel_matches where id=p_match and status='finished' and auth.uid() in(p1,p2) for update;
  if not found then raise 'Duel not found'; end if;
  if m.rematch is null then
    v := duel_new(m.subject,true); update duel_matches set rematch=v where id=p_match; return v;
  end if;
  perform duel_enter(m.rematch); return m.rematch;
end $$;

revoke execute on function duel_new(text,boolean), duel_enter(uuid), duel_finish(uuid,uuid), duel_settle(uuid) from public, anon, authenticated;