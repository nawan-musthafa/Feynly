import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  X, Flame, Award, Star, Crown, Trophy, Zap, Target, Shield, Swords, Sparkles, User, Check, Lock
} from 'lucide-react';
import { TIERS, getTier, getTierProgress } from '../utils/elo';

interface EloHierarchyProps {
  currentElo: number;
  onClose: () => void;
}

type TierMeta = {
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  ring: string;
  text: string;
  glow: string;
  desc: string;
};

const META: Record<string, TierMeta> = {
  Legend:      { name: 'Legend',      Icon: Flame,    gradient: 'from-amber-400 via-orange-500 to-red-500',     ring: 'ring-amber-400',   text: 'text-amber-300',   glow: 'shadow-[0_0_24px_rgba(245,158,11,0.4)]', desc: 'The summit. Rare air and relentless consistency.' },
  Topper:      { name: 'Topper',      Icon: Award,    gradient: 'from-rose-400 via-rose-500 to-pink-600',        ring: 'ring-rose-400',    text: 'text-rose-300',    glow: 'shadow-[0_0_24px_rgba(244,63,94,0.4)]',   desc: 'Exam-day precision under maximum pressure.' },
  Prodigy:     { name: 'Prodigy',     Icon: Star,     gradient: 'from-yellow-300 via-amber-400 to-orange-500',   ring: 'ring-amber-300',   text: 'text-amber-200',   glow: 'shadow-[0_0_24px_rgba(251,191,36,0.4)]',  desc: 'Deep conceptual command across all three subjects.' },
  Elite:       { name: 'Elite',       Icon: Crown,    gradient: 'from-purple-400 via-violet-500 to-indigo-600',  ring: 'ring-violet-400',  text: 'text-violet-300',  glow: 'shadow-[0_0_24px_rgba(139,92,246,0.4)]',  desc: 'High-level accuracy and speed combined.' },
  'Top Ranker':{ name: 'Top Ranker',  Icon: Trophy,   gradient: 'from-blue-400 via-sky-500 to-blue-600',         ring: 'ring-sky-400',     text: 'text-sky-300',     glow: 'shadow-[0_0_24px_rgba(14,165,233,0.4)]',  desc: 'Consistent top-percentile duel performance.' },
  Sharp:       { name: 'Sharp',       Icon: Zap,      gradient: 'from-cyan-400 via-teal-500 to-cyan-600',        ring: 'ring-cyan-400',    text: 'text-cyan-300',    glow: 'shadow-[0_0_24px_rgba(6,182,212,0.4)]',   desc: 'Fast, accurate, confident in fundamentals.' },
  Ranker:      { name: 'Ranker',      Icon: Target,   gradient: 'from-emerald-400 via-green-500 to-emerald-600', ring: 'ring-emerald-400', text: 'text-emerald-300', glow: 'shadow-[0_0_24px_rgba(16,185,129,0.4)]',  desc: 'Solid all-round JEE preparation.' },
  Contender:   { name: 'Contender',   Icon: Shield,   gradient: 'from-slate-400 via-slate-500 to-slate-600',     ring: 'ring-slate-400',   text: 'text-slate-300',   glow: 'shadow-[0_0_20px_rgba(100,116,139,0.35)]', desc: 'Building momentum; strong base forming.' },
  Challenger:  { name: 'Challenger',  Icon: Swords,   gradient: 'from-orange-300 via-orange-400 to-orange-500',  ring: 'ring-orange-400',  text: 'text-orange-300',  glow: 'shadow-[0_0_20px_rgba(249,115,22,0.35)]',  desc: 'Showing up daily; habits taking shape.' },
  Aspirant:    { name: 'Aspirant',    Icon: Sparkles, gradient: 'from-gray-300 via-gray-400 to-gray-500',        ring: 'ring-gray-400',    text: 'text-gray-300',    glow: 'shadow-[0_0_20px_rgba(156,163,175,0.35)]', desc: 'The beginning of the climb. Every duel counts.' },
};

export function EloHierarchy({ currentElo, onClose }: EloHierarchyProps) {
  const userTier = getTier(currentElo);
  const prog = getTierProgress(currentElo);
  const orderedTiers = [...TIERS].reverse();
  const userTierMeta = META[userTier.name];
  const UserTierIcon = userTierMeta.Icon;

  const userIndexAsc = TIERS.findIndex(t => currentElo >= t.min && currentElo < t.max);
  const total = TIERS.length;
  const userBottomPct = total > 1 ? (userIndexAsc / (total - 1)) * 100 : 0;
  const userCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      userCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 1900);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#06070B] text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1a0b30_0%,#06070B_70%)]" />
      <div className="pointer-events-none absolute inset-0">
        <div className="orb-1 absolute -left-40 top-20 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />
        <div className="orb-2 absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
            <Trophy className="h-4 w-4 text-white" />
          </span>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Feynly Ladder</div>
            <div className="text-sm font-bold text-white">Elo Hierarchy</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Hero */}
      <div className="relative z-10 px-4 pt-4 sm:px-8">
        <div className={`mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 ${userTierMeta.glow}`}>
          <div className="flex items-center gap-3">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${userTierMeta.gradient} ring-2 ${userTierMeta.ring}`}>
              <UserTierIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/50">Current Tier</div>
              <div className={`font-editorial text-2xl font-bold ${userTierMeta.text}`}>{userTier.name}</div>
              <div className="font-mono text-[10px] text-white/55">{userTier.min} – {userTier.max === Infinity ? '∞' : userTier.max} Elo</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/50">Rating</div>
            <div className="font-mono text-3xl font-black tabular-nums text-white">{currentElo}</div>
            {prog.next && (
              <div className="font-mono text-[10px] text-white/60">{prog.toNext} to {prog.next.name}</div>
            )}
          </div>
        </div>
      </div>

      {/* Main with fixed rail */}
      <div className="relative z-10 flex min-h-0 flex-1 gap-3 px-4 py-4 sm:gap-6 sm:px-8">
        <div className="mx-auto flex w-full max-w-5xl gap-3 sm:gap-6">
          {/* Rail */}
          <div className="relative w-10 shrink-0 sm:w-16">
            <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-amber-400/70 via-white/20 to-white/5" />
            {orderedTiers.map((tier, idx) => {
              const bottomPct = ((orderedTiers.length - 1 - idx) / (orderedTiers.length - 1)) * 100;
              const isUser = tier.name === userTier.name;
              return (
                <div
                  key={tier.name}
                  className="absolute left-1/2 -translate-x-1/2 translate-y-1/2"
                  style={{ bottom: `${bottomPct}%` }}
                >
                  <div className={`h-2.5 w-2.5 rounded-full border ${isUser ? 'border-white bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'border-white/20 bg-white/20'}`} />
                </div>
              );
            })}
            {/* Climber */}
            <motion.div
              className="absolute left-1/2 -translate-x-1/2 translate-y-1/2"
              initial={{ bottom: '0%', opacity: 0, scale: 0.7 }}
              animate={{ bottom: `${userBottomPct}%`, opacity: 1, scale: 1 }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
            >
              <div className="relative -ml-1 flex items-center justify-center sm:-ml-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink shadow-[0_0_24px_rgba(255,255,255,0.8)]">
                  <User className="h-3.5 w-3.5" />
                </div>
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 animate-ping" />
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400" />
              </div>
            </motion.div>
          </div>

          {/* Tier cards */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            <div className="space-y-2.5 pb-6">
              {orderedTiers.map((tier, idx) => {
                const meta = META[tier.name];
                const Icon = meta.Icon;
                const isUserTier = currentElo >= tier.min && currentElo < tier.max;
                const isPassed = currentElo >= tier.max;
                const isAboveUser = currentElo < tier.min;
                const rank = orderedTiers.length - idx; // 10 = Legend
                const delay = idx * 0.035;
                return (
                  <motion.div
                    key={tier.name}
                    ref={isUserTier ? userCardRef : undefined}
                    initial={{ opacity: 0, y: 24, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
                    className={`rung rung-${rank} ${rank >= 8 ? 'rung-top' : ''} relative overflow-hidden rounded-2xl border p-3.5 transition-all sm:p-4 ${
                      isUserTier
                        ? `border-white/30 bg-white/[0.06] ${meta.glow} ring-2 ${meta.ring}`
                        : isPassed
                        ? 'border-emerald-500/20 bg-emerald-500/[0.03]'
                        : 'border-white/[0.06] bg-white/[0.02]'
                    }`}
                  >
                    <div className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${meta.gradient}`} />
                    <Icon className="rung-mark" />
                    {rank >= 8 && <span className="rung-stars" aria-hidden><i>✦</i><i>✧</i><i>✦</i><i>✧</i></span>}
                    {rank === 10 && <Crown className="rung-crown" />}
                    <div className="flex items-center gap-3 pl-2 sm:gap-4 sm:pl-3">
                      <div className={`rung-emblem flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${meta.gradient} shadow-lg sm:h-12 sm:w-12`}>
                        <Icon className="h-5 w-5 text-white sm:h-6 sm:w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-sm font-extrabold sm:text-base ${isUserTier ? 'text-white' : isPassed ? 'text-emerald-200' : 'text-white/85'}`}>
                            {tier.name}
                          </span>
                          {isUserTier && (
                            <motion.span
                              initial={{ scale: 0.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ delay: delay + 0.3, type: 'spring', stiffness: 300 }}
                              className="rounded-full bg-white px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase tracking-wider text-ink"
                            >
                              You are here
                            </motion.span>
                          )}
                          {isPassed && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                              <Check className="h-2.5 w-2.5" /> Passed
                            </span>
                          )}
                          {isAboveUser && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white/35">
                              <Lock className="h-2.5 w-2.5" /> Ahead
                            </span>
                          )}
                        </div>
                        <div className={`mt-0.5 font-mono text-[11px] font-semibold ${isUserTier ? meta.text : 'text-white/40'}`}>
                          {tier.min} {tier.max === Infinity ? '+' : `– ${tier.max}`} Elo
                        </div>
                        <div className="mt-0.5 text-[11px] text-white/50">{meta.desc}</div>
                      </div>
                      {isUserTier && prog.next && (
                        <div className="hidden w-32 shrink-0 sm:block">
                          <div className="mb-1 flex items-baseline justify-between font-mono text-[9px] text-white/60">
                            <span>Progress</span>
                            <span>{prog.toNext} to {prog.next.name}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${prog.pct}%` }}
                              transition={{ duration: 0.9, delay: delay + 0.4, ease: [0.16, 1, 0.3, 1] }}
                              className={`h-full rounded-full bg-gradient-to-r ${meta.gradient}`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                    {isUserTier && (
                      <motion.div
                        className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r ${meta.gradient} opacity-[0.08]`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.05, 0.12, 0.05] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 border-t border-white/10 px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/50">Your rating</div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold tabular-nums text-white">{currentElo}</span>
              <span className={`font-mono text-sm font-bold ${userTierMeta.text}`}>{userTier.name}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold text-ink transition hover:bg-white/90"
          >
            Close
          </button>
        </div>
      </div>
    </motion.div>
  );
}
