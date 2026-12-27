import { useState } from 'react';
import { AccountButton } from '../online/supabase';
import { Pencil, Share2, ArrowLeft, Trophy, Sparkles, Flame, Target, ChevronRight } from 'lucide-react';
import type { UserState } from '../types/feynly';
import { getTier, getTierProgress, subjectLabel } from '../utils/elo';
import { getLevelProgress } from '../utils/levels';
import { StreakFlames } from './StreakFlames';

interface ProfileViewProps {
  state: UserState;
  onBack: () => void;
  onOpenHierarchy: () => void;
  onUpdate: (patch: Partial<UserState>) => void;
}

const AVATARS = ['🦊', '🐯', '🦉', '🐉', '🚀', '⚡', '🧠', '🔥'];

export function ProfileView({ state, onBack, onOpenHierarchy, onUpdate }: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.handle ?? '');
  const save = () => { onUpdate({ handle: name.trim() || null }); setEditing(false); };
  const share = () => window.open(`https://wa.me/?text=${encodeURIComponent(`My Feynly rating is ${state.elo} Elo (${getTier(state.elo).name}). Think you can beat it? ${window.location.origin}`)}`, '_blank', 'noopener');
  const tier = getTier(state.elo).name;
  const tierProg = getTierProgress(state.elo);
  const levelProg = getLevelProgress(state.xp);
  const wins = state.matchHistory.filter((m) => m.outcome === 'win').length;
  const winRate = state.matchHistory.length > 0 ? Math.round((wins / state.matchHistory.length) * 100) : 0;
  const provisional = state.placementMatches < 10;

  return (
    <main className="mx-auto max-w-4xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* User header */}
      <div className="mb-3 flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ink font-editorial text-3xl font-bold text-cyan shadow-card">
          {state.avatar ?? (state.handle?.[0] ?? 'G').toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-editorial text-2xl font-bold text-ink sm:text-3xl">{state.handle ?? 'Guest'}</h1>
          <div className="mt-1 font-mono text-xs text-ink-3">Level {levelProg.level} · {state.totalDuels} duel{state.totalDuels === 1 ? '' : 's'}</div>
        </div>
        <button type="button" onClick={() => setEditing(!editing)} aria-expanded={editing} className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-2 text-xs font-bold text-ink">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
      </div>

      {editing && (
        <div className="mb-3 space-y-3 rounded-2xl bg-white p-4 shadow-card">
          <div className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} maxLength={20} aria-label="Display name" placeholder="Display name"
              className="min-w-0 flex-1 rounded-xl border border-hairline bg-canvas px-3 py-2 text-sm text-ink" />
            <button type="button" onClick={save} className="rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white">Save</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((a) => (
              <button key={a} type="button" onClick={() => onUpdate({ avatar: a })} aria-pressed={state.avatar === a}
                className={`h-10 w-10 rounded-xl text-xl ${state.avatar === a ? 'bg-indigo-100 ring-2 ring-indigo-500' : 'bg-canvas'}`}>{a}</button>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5">
        <button type="button" onClick={share} className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">
          <Share2 className="h-4 w-4" /> Share my Elo on WhatsApp
        </button>
        <AccountButton />
      </div>

      {/* ELO HERO — the big one */}
      <button
        type="button"
        onClick={onOpenHierarchy}
        className="group relative mb-6 w-full overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-6 text-left shadow-hero transition-all hover:shadow-[0_16px_48px_-8px_rgba(79,70,229,0.7)] sm:p-10"
      >
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-purple-400/30 blur-3xl" />
        <div className="shimmer pointer-events-none absolute inset-0 opacity-20" />

        <div className="relative">
          <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
            <Trophy className="h-3.5 w-3.5" />
            Your Elo Rating
          </div>

          <div className="mt-3 flex items-end justify-between gap-6">
            <div>
              <div className="font-mono text-7xl font-black tabular-nums leading-none text-white sm:text-8xl">
                {state.elo}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-extrabold text-white">
                  {provisional ? 'Provisional' : tier}
                </span>
                {provisional && (
                  <span className="font-mono text-[10px] text-white/70">
                    {state.placementMatches}/10 placements
                  </span>
                )}
              </div>
            </div>

            <div className="hidden text-right sm:block">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/60">
                Tap for full ladder
              </div>
              <div className="mt-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-600 transition-transform group-hover:translate-x-1">
                <ChevronRight className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Progress to next tier */}
          {tierProg.next && (
            <div className="mt-6">
              <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px] text-white/70">
                <span>{tierProg.current.name}</span>
                <span>
                  <strong className="text-white">{tierProg.toNext} Elo</strong> to {tierProg.next.name}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-white transition-all duration-1000"
                  style={{ width: `${tierProg.pct}%` }}
                />
              </div>
            </div>
          )}

          {!tierProg.next && (
            <div className="mt-6 inline-block rounded-full bg-white/20 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
              ⚡ Top of the ladder
            </div>
          )}
        </div>
      </button>

      {/* Level + Streak + Win rate — 3 cards */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Level */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Level
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-ink">{levelProg.level}</span>
            <span className="text-xs font-semibold text-ink-2">{levelProg.into}/{levelProg.span} XP</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-1000"
              style={{ width: `${levelProg.pct}%` }}
            />
          </div>
          <div className="mt-1.5 font-mono text-[10px] text-ink-3">{levelProg.toNext} XP to Lv {levelProg.level + 1}</div>
        </div>

        {/* Streak with flames */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streak
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-ink">{state.streak.current}</span>
            <span className="text-xs font-semibold text-ink-2">day{state.streak.current === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-3">
            <StreakFlames streak={state.streak.current} size="sm" />
          </div>
        </div>

        {/* Win rate */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">
              <Target className="h-3.5 w-3.5 text-emerald-600" />
              Win Rate
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-ink">{winRate}%</span>
            <span className="text-xs font-semibold text-ink-2">{wins}/{state.matchHistory.length}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-1000"
              style={{ width: `${winRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Full duel log */}
      <h2 className="mb-2 font-editorial text-lg font-bold text-ink">Duel History</h2>
      {state.matchHistory.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center text-sm text-ink-3 shadow-card">
          No duels yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          {state.matchHistory.slice(0, 20).map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 text-xs last:border-b-0">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`inline-block h-2 w-2 shrink-0 rounded-full ${
                    m.outcome === 'win' ? 'bg-emerald-500' : m.outcome === 'loss' ? 'bg-danger' : 'bg-amber-500'
                  }`}
                />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-ink">{m.opponent}</div>
                  <div className="font-mono text-[10px] text-ink-3">{subjectLabel(m.subject)}</div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-ink-2">{m.playerMarks}–{m.opponentMarks}</span>
                <span className={`w-12 text-right font-bold ${m.eloDelta > 0 ? 'text-emerald-600' : m.eloDelta < 0 ? 'text-danger' : 'text-ink-3'}`}>
                  {m.eloDelta > 0 ? `+${m.eloDelta}` : m.eloDelta}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
