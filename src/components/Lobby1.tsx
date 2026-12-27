import { motion } from 'framer-motion';
import { Swords, Rocket, ArrowRight, Trophy, Sparkles, Flame, ChevronRight, BookOpen } from 'lucide-react';
import type { SubjectId, UserState } from '../types/feynly';
import { SUBJECT_META, getTier, getTierProgress, subjectLabel } from '../utils/elo';
import { getLevelProgress } from '../utils/levels';
import { SubjectArt } from './SubjectArt';
import { ActivityTicker } from './ActivityTicker';
import { StreakFlames } from './StreakFlames';

const EASE = [0.16, 1, 0.3, 1] as const;
const SUBJECTS: SubjectId[] = ['physics', 'chemistry', 'mathematics'];

interface LobbyProps {
  state: UserState;
  onPlayRanked: () => void;
  onPlayLevelUp: () => void;
  onOpenVault: () => void;
  onOpenProfile: () => void;
  onPickSubject: (s: SubjectId) => void;
  onOpenHierarchy: () => void;
  onOpenSyllabus: () => void;
}

export function Lobby({ state, onPlayRanked, onPlayLevelUp, onOpenVault, onOpenProfile, onPickSubject, onOpenHierarchy, onOpenSyllabus }: LobbyProps) {
  const provisional = state.placementMatches < 10;
  const tier = getTier(state.elo).name;
  const tierProg = getTierProgress(state.elo);
  const levelProg = getLevelProgress(state.xp);
  const unresolvedVault = state.mistakeVault.filter((m) => !m.cleared).length;
  const wins = state.matchHistory.filter((m) => m.outcome === 'win').length;
  const winRate = state.matchHistory.length > 0 ? Math.round((wins / state.matchHistory.length) * 100) : 0;

  return (
    <motion.main
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {/* Stat cards row */}
      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {/* Elo — clickable opens hierarchy */}
        <motion.button
          type="button"
          onClick={onOpenHierarchy}
          whileTap={{ scale: 0.98 }}
          className="group relative overflow-hidden rounded-2xl bg-white p-4 text-left shadow-card transition-all hover:shadow-lift sm:p-5"
        >
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-indigo-500 to-purple-600" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
              <Trophy className="h-3.5 w-3.5 text-indigo-600" />
              Elo · tap for ladder
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">{state.elo}</span>
            <span className="text-xs font-semibold text-ink-2">{provisional ? 'Prov' : tier}</span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-ink-3">
            {provisional ? `Placement ${state.placementMatches}/10` : tierProg.next ? `${tierProg.toNext} to ${tierProg.next.name}` : 'Top of ladder'}
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600"
              initial={{ width: 0 }}
              animate={{ width: `${tierProg.pct}%` }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            />
          </div>
        </motion.button>

        {/* Level */}
        <motion.button
          type="button"
          onClick={onOpenProfile}
          whileTap={{ scale: 0.98 }}
          className="group relative overflow-hidden rounded-2xl bg-white p-4 text-left shadow-card transition-all hover:shadow-lift sm:p-5"
        >
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-amber-400 to-orange-500" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Level
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">{levelProg.level}</span>
            <span className="text-xs font-semibold text-ink-2">{levelProg.into}/{levelProg.span} XP</span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-ink-3">{levelProg.toNext} XP to Lv {levelProg.level + 1}</div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
              initial={{ width: 0 }}
              animate={{ width: `${levelProg.pct}%` }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
            />
          </div>
        </motion.button>

        {/* Streak — flames */}
        <motion.button
          type="button"
          onClick={onOpenProfile}
          whileTap={{ scale: 0.98 }}
          className="group relative overflow-hidden rounded-2xl bg-white p-4 text-left shadow-card transition-all hover:shadow-lift sm:p-5"
        >
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-orange-400 to-red-500" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              Streak
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">{state.streak.current}</span>
            <span className="text-xs font-semibold text-ink-2">day{state.streak.current === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-3">
            <StreakFlames streak={state.streak.current} size="xs" />
          </div>
        </motion.button>

        {/* Win rate */}
        <motion.button
          type="button"
          onClick={onOpenProfile}
          whileTap={{ scale: 0.98 }}
          className="group relative overflow-hidden rounded-2xl bg-white p-4 text-left shadow-card transition-all hover:shadow-lift sm:p-5"
        >
          <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-emerald-400 to-emerald-600" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
              <Trophy className="h-3.5 w-3.5 text-emerald-600" />
              Win rate
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">{winRate}%</span>
          </div>
          <div className="mt-1 font-mono text-[10px] text-ink-3">{wins} of {state.matchHistory.length}</div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-canvas">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${winRate}%` }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
            />
          </div>
        </motion.button>
      </section>

      {/* HERO ROW */}
      <section className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <motion.button
          type="button"
          onClick={onPlayRanked}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.99 }}
          className="group relative col-span-1 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-indigo-800 p-6 text-left shadow-hero transition-shadow hover:shadow-[0_16px_48px_-8px_rgba(79,70,229,0.7)] sm:p-8 lg:col-span-2 lg:p-10"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-indigo-400/30 blur-3xl" />
          <div className="shimmer pointer-events-none absolute inset-0 opacity-25" />

          <div className="relative">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Live · 5 questions · 1v1
            </div>
            <div className="mt-4 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              <Swords className="h-8 w-8 lg:h-10 lg:w-10" />
              <span>Play Ranked 1v1</span>
            </div>
            <div className="mt-3 max-w-md text-sm font-medium text-white/80 lg:text-base">
              Climb the ladder. Face calibrated opponents. Real JEE PYQs at 2-min pace.
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-indigo-600 transition-transform group-hover:translate-x-1">
              Enter queue
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={onPlayLevelUp}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE, delay: 0.2 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.99 }}
          className="group relative overflow-hidden rounded-3xl bg-white p-6 text-left shadow-card transition-shadow hover:shadow-emerald sm:p-8"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-50 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Self-paced · chapter-wise
            </div>
            <div className="mt-4 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-ink lg:text-3xl">
              <Rocket className="h-6 w-6 lg:h-7 lg:w-7 text-emerald-600" />
              Level Up
            </div>
            <div className="mt-3 text-sm font-medium text-ink-2">
              Practice by chapter. +10 XP per correct answer.
            </div>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 transition-transform group-hover:translate-x-1">
              Start practice
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </motion.button>
      </section>

      {/* Subject showcase + activity */}
      <section className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-2">Pick your subject</h2>
            <button type="button" onClick={onPlayRanked} className="font-mono text-[10px] font-bold text-indigo-600 hover:underline">
              Full picker →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {SUBJECTS.map((sid, i) => {
              const meta = SUBJECT_META[sid];
              const key = sid === 'physics' ? 'Physics' : sid === 'chemistry' ? 'Chemistry' : 'Mathematics';
              return (
                <motion.button
                  key={sid}
                  type="button"
                  onClick={() => onPickSubject(sid)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.05 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="group relative overflow-hidden rounded-2xl bg-white text-left shadow-card transition-shadow hover:shadow-lift"
                >
                  <div className="relative h-36 overflow-hidden sm:h-40">
                    <SubjectArt subject={key} className="h-full w-full" />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/50 to-transparent" />
                  </div>
                  <div className="p-4">
                    <div className={`font-mono text-[10px] font-bold uppercase tracking-widest ${meta.deep}`}>
                      {key}
                    </div>
                    <div className="mt-1 text-base font-extrabold text-ink">{meta.label}</div>
                    <div className="mt-0.5 text-[11px] text-ink-3">{meta.tagline}</div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-ink-2">Start duel</span>
                      <ArrowRight className="h-3.5 w-3.5 text-ink-3 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <ActivityTicker />
      </section>

      {/* Quick links + Recent duels */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="mb-1 flex items-baseline justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-2">Recent duels</h2>
            <span className="font-mono text-[10px] text-ink-3">{state.matchHistory.length} logged</span>
          </div>
          {state.matchHistory.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-ink-3 shadow-card">
              No duels yet. Hit <strong className="text-ink">Play Ranked 1v1</strong> to start climbing.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-white shadow-card">
              {state.matchHistory.slice(0, 6).map((m, i) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  className="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3.5 text-sm last:border-b-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        m.outcome === 'win' ? 'bg-emerald-50 text-emerald-600' : m.outcome === 'loss' ? 'bg-danger-soft text-danger' : 'bg-amber-50 text-amber-600'
                      }`}
                    >
                      {m.outcome === 'win' ? 'W' : m.outcome === 'loss' ? 'L' : 'D'}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-ink">{m.opponent}</div>
                      <div className="font-mono text-[10px] text-ink-3">{subjectLabel(m.subject)}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4 font-mono text-xs tabular-nums">
                    <span className="text-ink-2">{m.playerMarks}–{m.opponentMarks}</span>
                    <span className={`w-14 text-right font-bold ${m.eloDelta > 0 ? 'text-emerald-600' : m.eloDelta < 0 ? 'text-danger' : 'text-ink-3'}`}>
                      {m.eloDelta > 0 ? `+${m.eloDelta}` : m.eloDelta}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onOpenVault}
            className="group flex w-full items-center justify-between rounded-2xl bg-white p-5 text-left shadow-card transition-all hover:shadow-lift"
          >
            <div>
              <div className="text-sm font-bold text-ink">Mistake Vault</div>
              <div className="mt-1 font-mono text-[10px] text-ink-3">
                {unresolvedVault > 0 ? `${unresolvedVault} unresolved` : 'All clear'}
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-3 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="group flex w-full items-center justify-between rounded-2xl bg-white p-5 text-left shadow-card transition-all hover:shadow-lift"
          >
            <div>
              <div className="text-sm font-bold text-ink">Full Profile</div>
              <div className="mt-1 font-mono text-[10px] text-ink-3">
                {state.totalDuels} duels · {state.xp} XP
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-3 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={onPlayLevelUp}
            className="group flex w-full items-center justify-between rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 text-left shadow-emerald transition-all hover:shadow-[0_12px_32px_-8px_rgba(16,185,129,0.5)]"
          >
            <div>
              <div className="text-sm font-bold text-white">Chapter practice</div>
              <div className="mt-1 font-mono text-[10px] text-white/75">Self-paced · +10 XP</div>
            </div>
            <ChevronRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={onOpenSyllabus}
            className="group flex w-full items-center justify-between rounded-2xl bg-white p-5 text-left shadow-card transition-all hover:shadow-lift"
          >
            <div>
              <div className="text-sm font-bold text-ink">Syllabus & Weightage</div>
              <div className="mt-1 font-mono text-[10px] text-ink-3">Full JEE Main + Advanced map</div>
            </div>
            <BookOpen className="h-4 w-4 text-indigo-600 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={onOpenSyllabus}
            className="group flex w-full items-center justify-between rounded-2xl bg-white p-5 text-left shadow-card transition-all hover:shadow-lift"
          >
            <div>
              <div className="text-sm font-bold text-ink">Syllabus & Weightage</div>
              <div className="mt-1 font-mono text-[10px] text-ink-3">Full JEE Main + Advanced map</div>
            </div>
            <BookOpen className="h-4 w-4 text-indigo-600 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>
    </motion.main>
  );
}
