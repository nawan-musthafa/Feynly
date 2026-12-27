import { useCallback, useEffect, useRef, useState } from 'react';
import { type RealtimeChannel } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import { DuelHud, type BattleNote } from '../components/DuelHud';
import { playCorrect, playWrong, setAudioMuted, startRankedMusic, stopRankedMusic } from '../utils/audio';
import { loadUserState, saveUserState } from '../utils/storage';
import { getQuestionById } from '../data/questions';
import { renderTex } from '../utils/renderTex';
import { db, useUser, signInWithGoogle } from './supabase';

async function rpc<T = any>(fn: string, args: object): Promise<T> {
  const { data, error } = await db!.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

const Tex = ({ t }: { t: string }) => <span dangerouslySetInnerHTML={{ __html: renderTex(t) }} />;
const go = (hash: string) => { window.location.hash = hash; };
/** Mirror a finished live duel into this device's Elo and history, once */
function recordResult(matchId: string, s: any) {
  const u = loadUserState();
  if (u.matchHistory.some((m) => m.id === matchId)) return;
  const outcome: 'win' | 'loss' | 'draw' = s.draw ? 'draw' : s.won ? 'win' : 'loss';
  saveUserState({
    ...u,
    elo: Math.max(100, u.elo + s.delta),
    placementMatches: u.placementMatches + 1,
    totalDuels: u.totalDuels + 1,
    winStreak: outcome === 'win' ? (u.winStreak ?? 0) + 1 : 0,
    lossStreak: outcome === 'loss' ? (u.lossStreak ?? 0) + 1 : 0,
    matchHistory: [{ id: matchId, subject: s.subject.toLowerCase(), opponent: s.oppName, playerMarks: s.solves.filter((r: any) => r.ok).length, opponentMarks: s.oppCorrect, outcome, eloDelta: s.delta, completedAt: Date.now() }, ...u.matchHistory].slice(0, 50),
  });
}

/** Missed live questions go to the Mistake Vault too */
function recordMistake(id: string) {
  const q = getQuestionById(id);
  if (!q) return;
  const u = loadUserState();
  const old = u.mistakeVault.find((v) => v.questionId === id);
  const entry = { questionId: id, subject: q.subject, chapter: q.chapter, cleared: false, lastWrongAt: Date.now(), wrongCount: (old?.wrongCount ?? 0) + 1, attempts: (old?.attempts ?? 0) + 1 };
  saveUserState({ ...u, mistakeVault: [...u.mistakeVault.filter((v) => v.questionId !== id), entry] });
}

const btn = 'rounded-2xl px-5 py-4 font-bold transition active:scale-95 disabled:opacity-50';

export default function OnlineDuel({ matchId }: { matchId?: string }) {
  const [s, setS] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [num, setNum] = useState('');
  const [note, setNote] = useState<BattleNote | null>(null);
  const [reveal, setReveal] = useState<{ picked: string; ok: boolean; answer: string } | null>(null);
  const frozen = useRef(false); // hold the question on screen while its result shows
  const channel = useRef<RealtimeChannel | null>(null);
  const user = useUser();
  const streak = useRef(0);
  const [rivalLocked, setRivalLocked] = useState(false);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : String(e));
  const refresh = useCallback(async () => {
    if (!matchId) return null;
    const next = await rpc('duel_state', { p_match: matchId });
    if (!frozen.current) setS(next);
    setError('');
    return next;
  }, [matchId]);
  const ping = () => channel.current?.send({ type: 'broadcast', event: 'sync', payload: {} });

  useEffect(() => {
    setS(null); setError(''); setNote(null); setReveal(null); setNum('');
    if (!db) { setError('Online duels are not set up: add the Supabase variables.'); return; }
    if (!matchId || !user) return;
    if (matchId.length < 36) {
      rpc('duel_join', { p_subject: matchId }).then((id) => window.location.replace(`#/online/${id}`)).catch(fail);
      return;
    }
    let timer = 0, dead = false;
    (async () => {
      await rpc('duel_join', { p_subject: 'physics', p_match: matchId });
      if (dead) return;
      channel.current = db!.channel(`room:${matchId}`).on('broadcast', { event: 'sync' }, () => { refresh().catch(fail); })
        .on('broadcast', { event: 'ANSWER_LOCKED' }, () => { setRivalLocked(true); window.setTimeout(() => setRivalLocked(false), 1500); })
        .subscribe((st) => { if (st === 'SUBSCRIBED') ping(); });
      await refresh();
      // polling covers a missed broadcast and keeps the waiting room alive
      timer = window.setInterval(() => refresh().catch(fail), 2000);
    })().catch(fail);
    return () => { dead = true; clearInterval(timer); if (channel.current) db!.removeChannel(channel.current); channel.current = null; };
  }, [matchId, refresh, user?.id]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); } catch (e) { fail(e); }
    setBusy(false);
  };
  const find = (subject: string) => run(async () => {
    go(`#/online/${await rpc('duel_join', { p_subject: subject })}`);
  });
  const answer = (a: string) => run(async () => {
    channel.current?.send({ type: 'broadcast', event: 'ANSWER_LOCKED', payload: {} });
    frozen.current = true;
    try {
      const res = await rpc<{ ok: boolean; answer: string }>('duel_answer', { p_match: matchId, p_index: s.index, p_answer: a });
      const next = await rpc('duel_state', { p_match: matchId });
      const r = next.solves.at(-1);
      streak.current = res.ok ? streak.current + 1 : 0;
      setReveal({ picked: a, ok: res.ok, answer: res.answer });
      if (res.ok) playCorrect(); else { playWrong(); recordMistake(s.question.id); }
      setNote({ id: `me${next.solves.length}`, tone: res.ok ? 'good' : 'bad', text: res.ok ? `${streak.current > 1 ? `${streak.current} in a row` : 'Correct'} · ${r.dmg} damage` : `Wrong · −${r.recoil} health` });
      navigator.vibrate?.(res.ok ? 30 : [60, 40, 60]);
      ping();
      await new Promise((done) => setTimeout(done, 1400));
      setS(next); setReveal(null); setNum('');
    } finally {
      frozen.current = false;
    }
  });

  // Buzz when the rival's hit lands on you
  const lastHp = useRef(100);
  useEffect(() => {
    if (s && s.hp < lastHp.current) navigator.vibrate?.([40, 30, 80]);
    if (s) lastHp.current = s.hp;
  }, [s?.hp]);

  const [, setNow] = useState(0);
  useEffect(() => { const id = window.setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, []);
  useEffect(() => { if (s?.status === 'active' && Date.now() >= s.ends) refresh().catch(fail); });

  useEffect(() => { setAudioMuted(loadUserState().audioMuted); }, []);
  useEffect(() => {
    if (s?.status === 'active') startRankedMusic(); else stopRankedMusic();
    return () => stopRankedMusic();
  }, [s?.status]);
  useEffect(() => { if (s?.status === 'finished' && matchId) recordResult(matchId, s); }, [s?.status, matchId]);

  const link = `${window.location.origin}/duel/${matchId}`;
  const share = (msg: string) => window.open(`https://wa.me/?text=${encodeURIComponent(`${msg} ${link}`)}`, '_blank');

  let body;
  if (!user) body = (
    <div className="m-auto w-full space-y-4 text-center">
      <h1 className="font-editorial text-5xl">{matchId ? 'You’ve been challenged' : 'Live duel'}</h1>
      <p className="text-white/60">Sign in to keep your Elo and fight real rivals.</p>
      {user === null && <button onClick={signInWithGoogle} className={`${btn} w-full bg-white text-ink`}>Sign in with Google</button>}
    </div>
  );
  else if (!matchId) body = (
    <div className="m-auto w-full space-y-3 text-center">
      <h1 className="font-editorial text-5xl">Live duel</h1>
      <p className="pb-4 text-white/60">100 HP each. Faster hits harder. Wrong answers cost you 10 health.</p>
      {['physics', 'chemistry', 'mathematics'].map((x) => (
        <button key={x} disabled={busy} onClick={() => find(x)} className={`${btn} w-full border border-white/15 bg-white/5 capitalize hover:border-brass`}>{x}</button>
      ))}
    </div>
  );
  else if (!s) body = <p className="m-auto text-white/60">{error ? '' : 'Entering the arena…'}</p>;
  else if (s.status === 'waiting') body = (
    <div className="m-auto w-full space-y-4 text-center">
      <motion.div animate={{ scale: [1, 1.25, 1], opacity: [0.9, 0.4, 0.9] }} transition={{ repeat: Infinity, duration: 1.6 }} className="mx-auto h-20 w-20 rounded-full border-4 border-brass" />
      <h2 className="font-editorial text-3xl">Waiting for your rival</h2>
      <p className="text-white/60">Matching within 150 Elo. Or bring your own opponent.</p>
      <button className={`${btn} w-full bg-emerald-500`} onClick={() => share('Think you can beat me? Duel me on Feynly:')}>Challenge a friend</button>
      <button className={`${btn} w-full border border-white/15`} onClick={() => navigator.clipboard.writeText(link)}>Copy invite link</button>
      <button className={`${btn} w-full border border-brass`} onClick={() => run(async () => { await rpc('duel_leave', { p_match: matchId }); sessionStorage.setItem('feynly:ghost', s.subject); go('#/hub'); })}>No rival yet? Fight a ghost</button>
    </div>
  );
  else {
    const q = s.question;
    body = (
      <div className="flex flex-1 flex-col gap-3">
        <DuelHud youLabel={`You · ${s.elo}`} youHp={s.hp} rivalLabel={`${s.oppName ?? 'Rival'} · ${s.oppElo ?? ''}`} rivalHp={s.oppHp}
          status={rivalLocked ? 'Your rival just locked in' : 'Your rival is solving…'} note={note} />
        {s.status === 'active' && (
          <p className="text-center text-sm tabular-nums text-white/60">
            Question {Math.min(s.index + 1, s.total)} of {s.total} · rival on {Math.min(s.oppIndex + 1, s.total)} · {Math.max(0, Math.ceil((s.ends - Date.now()) / 1000))}s left
          </p>
        )}
        {s.status === 'active' && (q ? (
          <motion.div key={s.index} initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-3">
            <p className="text-center font-mono text-[11px] font-bold uppercase tracking-wider text-amber-200/80">{q.chapter}</p>
            <div className="overflow-x-auto rounded-2xl bg-white p-5 text-ink"><Tex t={q.prompt} />{q.diagram && <img src={q.diagram} alt="Diagram for this question" className="mt-3 max-w-full" />}</div>
            {q.type === 'mcq' ? q.options.map((o: string, i: number) => (
              <button key={i} disabled={busy} onClick={() => answer(String(i))} className={`${reveal && String(i) === reveal.answer ? 'opt-right' : reveal?.picked === String(i) && !reveal.ok ? 'opt-wrong' : ''} ${btn} block w-full overflow-x-auto border-b-4 border-ink-4 bg-white text-left font-medium text-ink active:border-b-0`}><Tex t={o} /></button>
            )) : (
              <div className="flex gap-2">
                <input value={num} onChange={(e) => setNum(e.target.value)} inputMode="decimal" aria-label="Your answer" placeholder="Your answer" className={`min-w-0 flex-1 rounded-2xl px-4 text-ink ${reveal ? (reveal.ok ? 'opt-right' : 'opt-wrong') : ''}`} />
                <button disabled={busy || !num.trim()} onClick={() => answer(num)} className={`${btn} bg-indigo-600`}>Strike</button>
              </div>
            )}
            {reveal && q.type !== 'mcq' && <p className="text-center font-bold text-emerald-400">Correct answer: {reveal.answer}</p>}
          </motion.div>
        ) : <p className="py-8 text-center text-white/60">You’re done. Your rival is still solving.</p>)}
        {s.status === 'finished' && (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="space-y-3 text-center">
            <h2 className="font-editorial text-5xl">{s.draw ? 'Draw' : s.won ? 'Victory' : 'Defeat'}</h2>
            <p className={`text-3xl font-bold tabular-nums ${s.delta >= 0 ? 'text-emerald-500' : 'text-danger'}`}>{s.delta >= 0 ? '+' : ''}{s.delta} Elo</p>
            <ul className="space-y-1 text-left text-sm">
              {s.solves.map((r: any, i: number) => (
                <li key={i} className="flex justify-between rounded-xl bg-white/5 px-4 py-2 tabular-nums">
                  <span>{r.ok ? '✓' : '✗'} Question {i + 1}</span><span>{(r.ms / 1000).toFixed(1)}s</span><span>{r.ok ? `${r.dmg} dealt` : `−${r.recoil} health`}</span>
                </li>
              ))}
            </ul>
            <button disabled={busy} className={`${btn} w-full bg-indigo-600`} onClick={() => run(async () => { const id = await rpc('duel_rematch', { p_match: matchId }); ping(); go(`#/online/${id}`); })}>{s.rematch ? 'Accept rematch' : 'Rematch'}</button>
            <button className={`${btn} w-full bg-emerald-500`} onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`I ${s.won ? 'won' : 'fought'} a live duel on Feynly. Your turn: ${window.location.origin}/#/online`)}`, '_blank')}>Challenge a friend</button>
          </motion.div>
        )}
      </div>
    );
  }

  const leave = () => run(async () => {
    if (matchId && s && s.status !== 'finished') {
      if (s.status === 'active' && !window.confirm('Leave now and lose this duel?')) return;
      await rpc('duel_leave', { p_match: matchId }); ping();
    }
    go('#/hub');
  });

  return (
    <main className="arena text-white">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-3 p-4">
        <button onClick={leave} className="self-start py-1 text-sm text-white/60">Leave</button>
        {error && <p role="alert" className="rounded-xl bg-danger/20 p-3 text-sm">{error}</p>}
        {body}
      </div>
    </main>
  );
}