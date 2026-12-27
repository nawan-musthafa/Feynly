import { useEffect, useState, useRef } from 'react';
import { renderTex } from '../utils/renderTex';
import { motion, AnimatePresence } from 'framer-motion';
import type { ActivePractice, DuelAnswer, Question } from '../types/feynly';
import { getQuestionTimeSec, scoreAnswer } from '../utils/elo';
import { playCorrect, playWrong, playSelectClick, playTimerTick, vibrate } from '../utils/audio';
import { ArrowRight, CheckCircle2, XCircle, X, Clock, Lightbulb, AlertTriangle, Zap } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1] as const;

interface ChapterPracticeProps {
  practice: ActivePractice;
  questions: Question[];
  onAnswer: (answer: DuelAnswer) => void;
  onNext: () => void;
  onExit: () => void;
}

export function ChapterPractice({ practice, questions, onAnswer, onNext, onExit }: ChapterPracticeProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState<DuelAnswer | null>(null);
  const [remainingSec, setRemainingSec] = useState(60);
  const startedAt = useRef(Date.now());
  useEffect(() => { startedAt.current = Date.now(); }, [practice.currentIndex]);
  const [numeric, setNumeric] = useState('');

  const question = questions[practice.currentIndex];
  const isLast = practice.currentIndex + 1 >= questions.length;
  const totalSec = getQuestionTimeSec(question.difficulty);
  const isNumeric = question.type === 'numerical_integer';
  const hasInput = isNumeric ? numeric.trim() !== '' && Number.isFinite(Number(numeric)) : selected !== null;

  // Reset per question
  useEffect(() => {
    setSelected(null);
    setNumeric('');
    setLocked(false);
    setCurrentAnswer(null);
    setRemainingSec(getQuestionTimeSec(question.difficulty));
  }, [practice.currentIndex, question.id, question.difficulty]);

  // One clock for the whole session (App ends it at zero)
  useEffect(() => {
    const tick = () => setRemainingSec(practice.endsAt ? Math.max(0, Math.ceil((practice.endsAt - Date.now()) / 1000)) : 60);
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [practice.endsAt]);

  useEffect(() => {
    if (remainingSec <= 30 && remainingSec > 0 && !locked) playTimerTick();
  }, [remainingSec, locked]);

  const handleLock = (auto = false) => {
    if (locked) return;
    if (!auto && !hasInput) return;
    const timeTaken = auto ? totalSec : Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    let ans: DuelAnswer;
    if (isNumeric && !auto) {
      // Score a typed number with the same rules as a multiple-choice pick
      const value = Number(numeric);
      const isRight = Math.abs(value - Number(question.answer)) <= (question.tolerance ?? 0);
      const scored = scoreAnswer({ ...question, type: 'single_mcq', answer: 0 }, isRight ? 0 : 1, timeTaken);
      ans = { ...scored, selectedIndex: null, numericAnswer: value };
    } else {
      ans = scoreAnswer(question, auto ? null : selected, timeTaken);
    }
    setCurrentAnswer(ans);
    setLocked(true);
    onAnswer(ans);
    if (ans.outcome === 'correct') playCorrect(); else playWrong();
    vibrate([12, 30, 12]);
  };


  const handleNext = () => {
    setSelected(null);
    setNumeric('');
    setLocked(false);
    setCurrentAnswer(null);
    onNext();
  };

  const lowTime = remainingSec <= 30;
  const progressPct = Math.max(0, Math.min(100, (remainingSec / (totalSec * practice.questionIds.length)) * 100));

  return (
    <motion.main
      className="mx-auto max-w-2xl px-4 py-5"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-ink-2 shadow-card transition hover:text-danger"
            aria-label="Exit practice"
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">
              {question.subject} · {practice.fromVault ? 'Mistake Vault' : 'Level Up'}
            </div>
            <div className="text-sm font-bold text-ink">{question.chapter}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700">
            +{practice.xpEarned} XP
          </div>
        </div>
      </div>

      {/* Timer bar */}
      <div className="mb-4 rounded-2xl bg-white p-3 shadow-card">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-semibold text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <Clock className={`h-3.5 w-3.5 ${lowTime ? 'text-danger' : 'text-indigo-600'}`} />
            {question.difficulty} question · {totalSec}s pace
          </span>
          <span className={`tabular-nums font-bold ${lowTime ? 'text-danger' : 'text-ink'}`}>
            {String(Math.floor(remainingSec / 60)).padStart(2, '0')}:{String(remainingSec % 60).padStart(2, '0')}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
          <motion.div
            className={`h-full rounded-full ${lowTime ? 'bg-danger' : 'bg-gradient-to-r from-indigo-500 to-indigo-600'}`}
            initial={{ width: '100%' }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.9, ease: 'linear' }}
          />
        </div>
      </div>

      {/* Progress dots */}
      <div className="mb-4 flex items-center gap-1.5">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              i < practice.currentIndex
                ? 'bg-emerald-500'
                : i === practice.currentIndex
                ? 'bg-indigo-500'
                : 'bg-white'
            }`}
          />
        ))}
      </div>

      {/* Question card */}
      <div className="mb-4 rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-[10px] font-bold text-white">
            {question.display_tag}
          </span>
          <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[10px] font-bold text-ink-2">
            {question.difficulty}
          </span>
        </div>

        <div
          className="question-safe text-base font-semibold leading-relaxed text-ink sm:text-lg"
          dangerouslySetInnerHTML={{ __html: renderTex(question.question_latex, false) }}
        />

        {isNumeric && (
          <div className="mt-5">
            <input
              type="number"
              inputMode="decimal"
              value={numeric}
              disabled={locked}
              onChange={(e) => setNumeric(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLock(false)}
              placeholder="Type your answer"
              aria-label="Numerical answer"
              className="w-full rounded-xl border border-hairline bg-canvas/50 px-4 py-3.5 font-mono text-sm font-bold text-ink"
            />
            {locked && (
              <p className="mt-2 text-sm font-bold text-emerald-600">Correct answer: {question.answer}</p>
            )}
          </div>
        )}

        <div className="mt-5 grid gap-2.5">
          {!isNumeric && question.options.map((_, idx) => {
            const isSelected = selected === idx;
            const isCorrect = locked && idx === Number(question.answer);
            const isWrong = locked && isSelected && idx !== Number(question.answer);
            const latex = question.option_latex?.[idx];
            return (
              <button
                key={idx}
                type="button"
                disabled={locked}
                onClick={() => {
                  setSelected(idx);
                  playSelectClick();
                  vibrate(8);
                }}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                  isCorrect
                    ? 'border-emerald-500 bg-emerald-50 text-ink'
                    : isWrong
                    ? 'border-danger bg-danger-soft text-ink'
                    : isSelected
                    ? 'border-ink bg-ink text-white'
                    : 'border-hairline bg-canvas/50 text-ink hover:border-ink-3 hover:bg-white'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                    isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isWrong
                      ? 'bg-danger text-white'
                      : isSelected
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white text-ink-2'
                  }`}
                >
                  {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : isWrong ? <XCircle className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                {latex ? (
                  <span dangerouslySetInnerHTML={{ __html: renderTex(latex) }} />
                ) : (
                  <span dangerouslySetInnerHTML={{ __html: renderTex(question.options[idx]) }} />
                )}
              </button>
            );
          })}
        </div>

        {!locked ? (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={!hasInput}
              onClick={() => handleLock(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-hero transition hover:bg-indigo-700 disabled:opacity-40 disabled:shadow-none"
            >
              Check Answer
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-ink/90"
            >
              {isLast ? 'Finish Practice' : 'Next Question'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Breakdown */}
      <AnimatePresence>
        {locked && currentAnswer && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="space-y-3"
          >
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-3 ${
                currentAnswer.outcome === 'correct' ? 'bg-emerald-50 text-emerald-700' : 'bg-danger-soft text-danger'
              }`}
            >
              {currentAnswer.outcome === 'correct' ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
              <span className="text-sm font-bold">
                {currentAnswer.outcome === 'correct' ? 'Correct · +10 XP' : currentAnswer.outcome === 'unanswered' ? 'Timed out · +2 XP' : 'Incorrect · +2 XP'}
              </span>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-card">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">
                Full Breakdown
              </div>

              <div
                className="question-safe rounded-xl bg-canvas p-4 text-sm text-ink"
                dangerouslySetInnerHTML={{ __html: renderTex(question.solution_latex) }}
              />

              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-hairline bg-white p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Concept
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink"><span dangerouslySetInnerHTML={{ __html: renderTex(question.concept) }} /></p>
                </div>
                <div className="rounded-xl border border-hairline bg-white p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-danger">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Trap
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink"><span dangerouslySetInnerHTML={{ __html: renderTex(question.trap) }} /></p>
                </div>
                <div className="rounded-xl border border-hairline bg-white p-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                    <Zap className="h-3.5 w-3.5" />
                    Shortcut
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink"><span dangerouslySetInnerHTML={{ __html: renderTex(question.shortcut) }} /></p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}