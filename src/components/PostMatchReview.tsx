import { useEffect, useState } from 'react';
import { renderTex } from '../utils/renderTex';
import { motion } from 'framer-motion';
import type { DuelSummary, Question } from '../types/feynly';
import { subjectLabel } from '../utils/elo';
import { ArrowRight, RotateCcw, CheckCircle2, XCircle, MinusCircle, Sparkles } from 'lucide-react';
import { Confetti } from './Confetti';
import { playVictoryFanfare, playLossTone } from '../utils/audio';

const EASE = [0.16, 1, 0.3, 1] as const;

interface PostMatchReviewProps {
  summary: DuelSummary;
  questions: Question[];
  onRematch: () => void;
  onReturnLobby: () => void;
}

export function PostMatchReview({ summary, questions, onRematch, onReturnLobby }: PostMatchReviewProps) {
  const [animatedElo, setAnimatedElo] = useState(summary.eloBefore);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 700;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimatedElo(Math.round(summary.eloBefore + (summary.eloAfter - summary.eloBefore) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [summary.eloBefore, summary.eloAfter]);

  useEffect(() => {
    if (summary.playerWon) {
      playVictoryFanfare();
      setShowConfetti(true);
      const t = window.setTimeout(() => setShowConfetti(false), 3500);
      return () => window.clearTimeout(t);
    } else if (!summary.isDraw) {
      playLossTone();
    }
  }, [summary.playerWon, summary.isDraw]);

  const player = summary.player;
  const ghost = summary.ghost;
  const tierChanged = summary.tierBefore !== summary.tierAfter;

  return (
    <>
      <Confetti active={showConfetti} count={70} />

      <motion.main
        className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {/* Result banner */}
        <div className="mb-6 overflow-hidden rounded-3xl bg-white shadow-card">
          <div
            className={`relative px-6 py-6 sm:px-8 sm:py-8 ${
              summary.isDraw ? 'bg-amber-50' : summary.playerWon ? 'bg-gradient-to-br from-emerald-50 via-emerald-50 to-white' : 'bg-danger-soft'
            }`}
          >
            {summary.playerWon && (
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl" />
            )}

            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 220, delay: 0.2 }}
                  className={`inline-block rounded-md px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] ${
                    summary.isDraw
                      ? 'bg-amber-100 text-amber-700'
                      : summary.playerWon
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-danger'
                  }`}
                >
                  {summary.isDraw ? 'Draw' : summary.playerWon ? 'Victory' : 'Defeat'}
                </motion.div>
                <h1 className="mt-3 font-editorial text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
                  {summary.tieBreakerReason}
                </h1>
                <p className="mt-2 text-sm font-medium text-ink-2">
                  {subjectLabel(summary.subject)} · 5 questions · 1v1 duel
                </p>
              </div>

              <div className="text-right">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">Elo</div>
                <motion.div
                  className="mt-1 flex items-baseline justify-end gap-2"
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.3 }}
                >
                  <span
                    className={`font-mono text-2xl font-extrabold tabular-nums sm:text-3xl ${
                      summary.eloDelta > 0 ? 'text-emerald-600' : summary.eloDelta < 0 ? 'text-danger' : 'text-ink-3'
                    }`}
                  >
                    {summary.eloDelta > 0 ? `+${summary.eloDelta}` : summary.eloDelta}
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-3" />
                  <span className="font-mono text-2xl font-extrabold tabular-nums text-ink sm:text-3xl">
                    {animatedElo}
                  </span>
                </motion.div>
                {tierChanged && (
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 240, delay: 0.6 }}
                    className="mt-1 inline-block rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 px-3 py-1 font-mono text-[10px] font-bold text-white shadow"
                  >
                    {summary.tierBefore} → {summary.tierAfter}
                  </motion.div>
                )}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 240, delay: 0.8 }}
                  className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-700"
                >
                  <Sparkles className="h-3 w-3" />
                  +{summary.xpGained} XP
                </motion.div>
              </div>
            </div>
          </div>

          {/* Comparison */}
          <div className="grid grid-cols-3 gap-2 border-t border-hairline bg-white p-5 text-center sm:p-6">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">You</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold tabular-nums text-ink">{player.marks}</div>
              <div className="mt-1 font-mono text-[11px] text-ink-3">{player.wrong} wrong</div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="font-mono text-[10px] font-bold text-ink-3">VS</span>
              <span className="mt-1.5 text-sm font-semibold text-ink">{ghost.handle}</span>
              <span className="mt-0.5 font-mono text-[11px] text-ink-3">{ghost.elo} Elo</span>
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">Opponent</div>
              <div className="mt-1.5 font-mono text-3xl font-extrabold tabular-nums text-ink">{ghost.marks}</div>
              <div className="mt-1 font-mono text-[11px] text-ink-3">{ghost.wrong} wrong</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline p-5">
            <button
              type="button"
              onClick={onReturnLobby}
              className="rounded-xl bg-canvas px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-hairline"
            >
              Home
            </button>
            <button
              type="button"
              onClick={onRematch}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-hero transition hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" />
              Rematch
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Review grid on desktop */}
        <h2 className="mb-4 font-editorial text-xl font-bold text-ink">Full review</h2>
        <div className="space-y-4 lg:grid lg:grid-cols-2 lg:gap-5 lg:space-y-0">
          {questions.map((q, i) => {
            const ans = player.answers[i];
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="rounded-2xl bg-white p-5 shadow-card"
              >
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {ans?.outcome === 'correct' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : ans?.outcome === 'unanswered' ? (
                      <MinusCircle className="h-4 w-4 text-ink-3" />
                    ) : (
                      <XCircle className="h-4 w-4 text-danger" />
                    )}
                    <span className="font-mono text-xs font-extrabold text-ink">Q{i + 1}</span>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700">
                      {q.chapter}
                    </span>
                    <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-3">
                      {q.display_tag}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-ink-2">
                    {ans && ans.marksDelta > 0 ? `+${ans.marksDelta}` : ans?.marksDelta ?? 0}
                  </span>
                </div>

                <div
                  className="question-safe text-sm font-medium text-ink"
                  dangerouslySetInnerHTML={{ __html: renderTex(q.question_latex, false) }}
                />

                <div className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs font-semibold text-ink">
                  Correct:{' '}
                  {q.type === 'numerical_integer'
                    ? q.answer
                    : <>{Number(q.answer) + 1}. <span dangerouslySetInnerHTML={{ __html: renderTex(q.option_latex?.[Number(q.answer)] ?? q.options[Number(q.answer)]) }} /></>}
                </div>

                <div
                  className="mt-3 rounded-xl bg-canvas/70 p-3.5 text-xs text-ink"
                  dangerouslySetInnerHTML={{ __html: renderTex(q.solution_latex) }}
                />

                <div className="mt-3 grid gap-2 text-xs">
                  <div className="rounded-lg border border-hairline bg-white p-2.5">
                    <span className="font-bold text-indigo-600">Concept:</span> <span dangerouslySetInnerHTML={{ __html: renderTex(q.concept) }} />
                  </div>
                  <div className="rounded-lg border border-hairline bg-white p-2.5">
                    <span className="font-bold text-danger">Trap:</span> <span dangerouslySetInnerHTML={{ __html: renderTex(q.trap) }} />
                  </div>
                  <div className="rounded-lg border border-hairline bg-white p-2.5">
                    <span className="font-bold text-emerald-600">Shortcut:</span> <span dangerouslySetInnerHTML={{ __html: renderTex(q.shortcut) }} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.main>
    </>
  );
}