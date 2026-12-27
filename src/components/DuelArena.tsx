import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DuelHud, type BattleNote } from './DuelHud';
import { MAX_HP } from '../utils/config';
import { renderTex } from '../utils/renderTex';
import type { ActiveDuel, Question } from '../types/feynly';
import { getMarksWeight } from '../utils/elo';
import { playCorrect, playWrong, playLockThud, playSelectClick, playTimerTick, vibrate } from '../utils/audio';
import { Clock, ArrowRight, SkipForward } from 'lucide-react';

interface DuelArenaProps {
  duel: ActiveDuel;
  questions: Question[];
  onSelectOption: (idx: number) => void;
  onNumericChange: (val: string) => void;
  onLockAnswer: (idx: number | null, numericVal?: number | null) => void;
  onNextQuestion: () => void;
  onTick: (remainingSec: number) => void;
  onExit: () => void;
}

export function DuelArena({
  duel,
  questions,
  onSelectOption,
  onNumericChange,
  onLockAnswer,
  onNextQuestion,
  onExit,
}: DuelArenaProps) {
  const [selected, setSelected] = useState<number | null>(duel.selectedOption);
  const [numericVal, setNumericVal] = useState<string>(duel.numericInput ?? '');
  const [locked, setLocked] = useState(duel.lockedCurrent);

  const question = questions[duel.currentIndex];
  const isLast = duel.currentIndex + 1 >= questions.length;
  const weight = getMarksWeight(question.difficulty);

  useEffect(() => {
    if (duel.remainingSec <= 30 && duel.remainingSec > 0 && !locked) playTimerTick();
  }, [duel.remainingSec, locked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (question.type === 'single_mcq' && ['1', '2', '3', '4'].includes(e.key) && !locked) {
        const idx = Number(e.key) - 1;
        setSelected(idx);
        onSelectOption(idx);
        playSelectClick();
        vibrate(8);
      } else if (e.key === 'Enter') {
        if (!locked) {
          if (question.type === 'single_mcq' && selected !== null) {
            onLockAnswer(selected);
            setLocked(true);
            playLockThud();
            vibrate([12, 30, 12]);
          } else if (question.type === 'numerical_integer' && numericVal.trim() !== '') {
            onLockAnswer(null, Number(numericVal));
            setLocked(true);
            playLockThud();
            vibrate([12, 30, 12]);
          }
        } else {
          setSelected(null);
          setNumericVal('');
          setLocked(false);
          onNextQuestion();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, selected, numericVal, question.type, onLockAnswer, onNextQuestion, onSelectOption]);

  const handleLock = () => {
    if (locked) return;
    if (question.type === 'single_mcq' && selected === null) return;
    if (question.type === 'numerical_integer' && numericVal.trim() === '') return;
    onLockAnswer(
      question.type === 'single_mcq' ? selected : null,
      question.type === 'numerical_integer' ? Number(numericVal) : null
    );
    setLocked(true);
    playLockThud();
    vibrate([12, 30, 12]);
  };

  const handleNext = () => {
    setSelected(null);
    setNumericVal('');
    setLocked(false);
    onNextQuestion();
  };

  const minutes = Math.floor(duel.remainingSec / 60);
  const seconds = duel.remainingSec % 60;
  const lowTime = duel.remainingSec <= 30;

  const playerHp = duel.playerHp ?? MAX_HP;
  const ghostHp = duel.ghostHp ?? MAX_HP;
  const isKO = playerHp <= 0 || ghostHp <= 0;
  const ghostName = duel.ghost.handle;
  const last = duel.player.answers[duel.currentIndex];
  let streak = 0;
  for (let i = duel.player.answers.length - 1; i >= 0 && duel.player.answers[i].outcome === 'correct'; i--) streak++;

  const struck = (duel.ghostStruck ?? 0) > duel.currentIndex;
  const elapsed = (Date.now() - duel.questionStartAt) / 1000;
  const ghostTime = duel.ghost.answers[duel.currentIndex]?.timeTakenSec ?? 0;
  const status = struck ? `${ghostName} has locked in`
    : elapsed < ghostTime * 0.25 ? `${ghostName} is reading…`
    : elapsed < ghostTime * 0.8 ? `${ghostName} is working it out…`
    : `${ghostName} is about to answer…`;

  const [note, setNote] = useState<BattleNote | null>(null);

  // Reward or warning as soon as the player's answer is scored
  useEffect(() => {
    if (!last) return;
    const id = `me${duel.currentIndex}`;
    if (last.outcome === 'correct') {
      playCorrect();
      setNote({ id, tone: 'good', text: `${streak > 1 ? `${streak} in a row` : 'Correct'} · ${last.damageDealt} damage` });
    } else {
      playWrong();
      setNote({ id, tone: 'bad', text: `${last.outcome === 'incorrect' ? 'Wrong' : 'Skipped'} · −${last.selfRecoil} health` });
    }
  }, [duel.player.answers.length]);

  // Rival's answer landing, on the rival's own clock
  useEffect(() => {
    const i = (duel.ghostStruck ?? 0) - 1;
    const a = duel.ghost.answers[i];
    if (!a) return;
    setNote({ id: `rival${i}`, tone: 'warn', text: a.outcome === 'correct' ? `${ghostName} strikes you` : `${ghostName} missed` });
  }, [duel.ghostStruck]);

  return (
    <main className="arena">
      <div className="mx-auto max-w-2xl px-4 py-4">
      {/* Top bar */}
      <div className="arena-top mb-4 flex items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-[10px] font-bold text-white">
            {question.display_tag}
          </span>
          <span className="text-xs font-bold text-ink-2">{question.subject}</span>
          <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[10px] font-bold text-ink-2">
            {question.difficulty} · +{weight}/-1
          </span>
        </div>
        <div className={`flex items-center gap-1.5 font-mono text-base font-extrabold tabular-nums ${lowTime ? 'text-danger' : 'text-ink'}`}>
          <Clock className="h-4 w-4" />
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <DuelHud youLabel="You" youHp={playerHp} rivalLabel={ghostName} rivalHp={ghostHp}
        status={`${duel.ghost.style ?? 'Ghost'} · ${status}`} note={note} />

      <section className="rounded-2xl bg-white p-5 shadow-card sm:p-6">
        <div className="mb-3 font-mono text-[11px] font-semibold text-ink-3">
          Question {duel.currentIndex + 1} of {questions.length} · {question.chapter}
        </div>

        <div
          className="question-safe text-base font-semibold leading-relaxed text-ink sm:text-lg"
          dangerouslySetInnerHTML={{ __html: renderTex(question.question_latex, false) }}
        />

        {question.type === 'numerical_integer' ? (
          <div className="mt-5">
            <label className="mb-1.5 block font-mono text-[10px] font-bold uppercase tracking-wider text-ink-3">
              Numerical answer
            </label>
            <input
              type="number"
              inputMode="decimal"
              disabled={locked}
              value={numericVal}
              onChange={(e) => {
                setNumericVal(e.target.value);
                onNumericChange(e.target.value);
              }}
              placeholder="Enter integer..."
              className={`${locked && last ? (last.outcome === 'correct' ? 'opt-right' : 'opt-wrong') : ''} w-full rounded-xl border-2 border-hairline bg-canvas px-4 py-3 font-mono text-lg font-bold text-ink outline-none focus:border-indigo-500`}
            />
            {locked && <p className="mt-2 text-sm font-bold text-emerald-600">Correct answer: {question.answer}</p>}
          </div>
        ) : (
          <div className="mt-5 grid gap-2.5">
            {question.options.map((_, idx) => {
              const isSelected = selected === idx;
              const latex = question.option_latex?.[idx];
              const mark = !locked || !last ? '' : idx === Number(question.answer) ? 'opt-right' : isSelected ? 'opt-wrong' : '';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setSelected(idx);
                    onSelectOption(idx);
                    playSelectClick();
                    vibrate(8);
                  }}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all active:scale-[0.99] ${mark} ${
                    isSelected
                      ? 'border-ink bg-ink text-white'
                      : 'border-hairline bg-canvas/50 text-ink hover:border-ink-3 hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                      isSelected ? 'bg-indigo-500 text-white' : 'bg-white text-ink-2'
                    }`}
                  >
                    {idx + 1}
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
        )}

        {/* Bottom bar */}
        {!locked && !isKO ? (
          <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="hidden font-mono text-[10px] text-ink-3 sm:inline">[1–4] select · [Enter] lock</span>
              <button
                type="button"
                onClick={() => {
                  onLockAnswer(null, null);
                  setLocked(true);
                  playLockThud();
                }}
                className="inline-flex items-center gap-1 font-semibold text-ink-3 transition hover:text-ink"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Skip
              </button>
            </div>
            <button
              type="button"
              disabled={question.type === 'single_mcq' ? selected === null : numericVal.trim() === ''}
              onClick={handleLock}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-hero transition hover:bg-indigo-700 disabled:opacity-40 disabled:shadow-none"
            >
              Lock Answer
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
            <button type="button" onClick={onExit} className="text-xs font-semibold text-ink-3 transition hover:text-danger">
              Leave Duel
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-ink/90"
            >
              {isLast || isKO ? 'View Results' : 'Next Question'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>
    {isKO && (
        <motion.div
          initial={{ opacity: 0, scale: 1.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16 }}
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
        >
          <div className="text-7xl font-black text-red-500 drop-shadow-2xl sm:text-9xl">K.O.</div>
        </motion.div>
      )}
      </div>
    </main>
  );
}