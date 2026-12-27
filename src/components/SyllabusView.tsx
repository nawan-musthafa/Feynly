import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { SYLLABUS_CHAPTERS } from '../data/syllabus';
import type { SubjectId, UserState } from '../types/feynly';
import { SUBJECT_META } from '../utils/elo';

const EASE = [0.16, 1, 0.3, 1] as const;
const SUBJECTS: ('Physics' | 'Chemistry' | 'Mathematics')[] = ['Physics', 'Chemistry', 'Mathematics'];

interface SyllabusViewProps {
  state: UserState;
  onBack: () => void;
}

export function SyllabusView({ state, onBack }: SyllabusViewProps) {
  const [exam, setExam] = useState<'main' | 'advanced'>('main');
  const [subjectIdx, setSubjectIdx] = useState(0);
  const [direction, setDirection] = useState(0);

  const clearedChapters = useMemo(() => {
    const set = new Set<string>();
    for (const e of state.mistakeVault) if (e.cleared) set.add(e.chapter);
    return set;
  }, [state.mistakeVault]);

  const currentSubject = SUBJECTS[subjectIdx];

  const chapters = useMemo(() => {
    return SYLLABUS_CHAPTERS
      .filter((c) => c.subject === currentSubject)
      .map((c) => ({ ...c, weight: exam === 'main' ? c.mainWeight : c.advancedWeight }))
      .filter((c) => c.weight > 0)
      .sort((a, b) => b.weight - a.weight);
  }, [currentSubject, exam]);

  const maxWeight = Math.max(1, ...chapters.map((c) => c.weight));
  const totalWeight = chapters.reduce((s, c) => s + c.weight, 0);
  const clearedCount = chapters.filter((c) => clearedChapters.has(c.chapter)).length;
  const masteryPct = chapters.length > 0 ? Math.round((clearedCount / chapters.length) * 100) : 0;

  const changeSubject = (nextIdx: number, dir: number) => {
    const wrapped = (nextIdx + SUBJECTS.length) % SUBJECTS.length;
    setDirection(dir);
    setSubjectIdx(wrapped);
  };

  const sid: SubjectId =
    currentSubject === 'Physics' ? 'physics' : currentSubject === 'Chemistry' ? 'chemistry' : 'mathematics';
  const meta = SUBJECT_META[sid];

  return (
    <motion.main
      className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      {/* Hero */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-[#161a26] to-[#0b0d14] p-6 text-white shadow-card sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
            <BookOpen className="h-3.5 w-3.5" />
            Full JEE Main + Advanced Syllabus
          </div>
          <h1 className="mt-2 font-editorial text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Every chapter. Every mark.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            Slide between Physics, Chemistry, and Mathematics. Weightage, difficulty, and your mastery in one place.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-hairline bg-white p-1 shadow-card">
          {(['main', 'advanced'] as const).map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setExam(e)}
              className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${
                exam === e ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink'
              }`}
            >
              JEE {e === 'main' ? 'Main' : 'Advanced'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeSubject(subjectIdx - 1, -1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card text-ink-2 transition hover:text-ink"
            aria-label="Previous subject"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {SUBJECTS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => changeSubject(i, i > subjectIdx ? 1 : -1)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                currentSubject === s ? 'bg-indigo-600 text-white shadow-card' : 'bg-white text-ink-2 shadow-card hover:text-ink'
              }`}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            onClick={() => changeSubject(subjectIdx + 1, 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card text-ink-2 transition hover:text-ink"
            aria-label="Next subject"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Carousel */}
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSubject + exam}
            custom={direction}
            initial={{ x: direction >= 0 ? 60 : -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction >= 0 ? -60 : 60, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {/* Subject header */}
            <div className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline bg-white p-4 shadow-card`}>
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${meta.bg}`} />
                <div>
                  <h2 className="font-editorial text-xl font-bold text-ink">{currentSubject}</h2>
                  <div className="font-mono text-[10px] text-ink-3">
                    {chapters.length} chapters · approx. {totalWeight}% weight
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-3">Mastery</div>
                  <div className="font-mono text-lg font-extrabold text-ink">{masteryPct}%</div>
                </div>
                <div className="h-2 w-28 overflow-hidden rounded-full bg-canvas">
                  <div className={`h-full rounded-full ${meta.bg}`} style={{ width: `${masteryPct}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {chapters.map((ch, idx) => {
                const cleared = clearedChapters.has(ch.chapter);
                const pct = Math.min(100, Math.round((ch.weight / maxWeight) * 100));
                return (
                  <motion.div
                    key={ch.chapter}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: Math.min(0.35, idx * 0.02), ease: EASE }}
                    className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <div className={`absolute left-0 top-0 h-full w-1 ${meta.bg}`} />
                    <div className="flex items-start gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${meta.soft} ${meta.deep}`}>
                        {ch.symbol}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-bold leading-snug text-ink">{ch.chapter}</div>
                          {cleared && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />}
                        </div>
                        <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-ink-3">
                          <span className="rounded bg-canvas px-1.5 py-0.5 font-bold text-ink-2">
                            {ch.weight}% weight
                          </span>
                          <span className={ch.difficulty === 'Hard' ? 'text-danger' : ch.difficulty === 'Medium' ? 'text-amber-600' : 'text-emerald-600'}>
                            {ch.difficulty}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas">
                          <motion.div
                            className={`h-full rounded-full ${meta.bg}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="mt-6 flex justify-center gap-1.5">
        {SUBJECTS.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => changeSubject(i, i > subjectIdx ? 1 : -1)}
            className={`h-2 rounded-full transition-all ${
              i === subjectIdx ? 'w-6 bg-indigo-600' : 'w-2 bg-ink-4'
            }`}
            aria-label={`Go to ${s}`}
          />
        ))}
      </div>
    </motion.main>
  );
}
