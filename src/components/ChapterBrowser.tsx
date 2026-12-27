import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Atom, FlaskConical, Sigma } from 'lucide-react';
import type { Question, SubjectId } from '../types/feynly';
import { SUBJECT_META, subjectIdToKey } from '../utils/elo';
import { SYLLABUS_CHAPTERS } from '../data/syllabus';
import { SubjectArt } from './SubjectArt';
import { playSelectClick } from '../utils/audio';

const EASE = [0.16, 1, 0.3, 1] as const;

interface ChapterInfo {
  chapter: string;
  questionCount: number;
  easy: number;
  medium: number;
  hard: number;
}

interface ChapterBrowserProps {
  subject: SubjectId;
  questions: Question[];
  clearedChapters: Set<string>;
  onBack: () => void;
  onPickChapter: (chapter: string) => void;
}

export function ChapterBrowser({ subject, questions, clearedChapters, onBack, onPickChapter }: ChapterBrowserProps) {
  const meta = SUBJECT_META[subject];
  const subjectKey = subjectIdToKey(subject);
  const SubjectIcon = subject === 'physics' ? Atom : subject === 'chemistry' ? FlaskConical : Sigma;
  const symbolMap = new Map(SYLLABUS_CHAPTERS.map(c => [c.chapter, c.symbol]));

  const chapters: ChapterInfo[] = useMemo(() => {
    const byChapter = new Map<string, Question[]>();
    for (const q of questions) {
      if (q.subject !== subjectKey) continue;
      if (!byChapter.has(q.chapter)) byChapter.set(q.chapter, []);
      byChapter.get(q.chapter)!.push(q);
    }
    return Array.from(byChapter.entries()).map(([chapter, qs]) => ({
      chapter,
      questionCount: qs.length,
      easy: qs.filter((q) => q.difficulty === 'Easy').length,
      medium: qs.filter((q) => q.difficulty === 'Medium').length,
      hard: qs.filter((q) => q.difficulty === 'Hard').length,
    }));
  }, [questions, subjectKey]);

  return (
    <motion.main
      className="mx-auto max-w-xl px-4 pb-12 pt-5"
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
        Back
      </button>

      {/* Subject hero */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-white shadow-card">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 scale-110 blur-md">
            <SubjectArt subject={subjectKey} className="h-full w-full" />
          </div>
          <div className="absolute inset-0 hidden dark:block dark:bg-black/50" />
        </div>
        <div className="relative p-5">
          <div className={`flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${meta.deep}`}>
            <SubjectIcon className="h-3.5 w-3.5" />
            {meta.label} · Level Up
          </div>
          <h1 className="mt-1 font-editorial text-2xl font-bold tracking-tight text-ink">
            {chapters.length} chapter{chapters.length === 1 ? '' : 's'}
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-2">
            Practice at your own pace · +10 XP per correct answer
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {chapters.map((ch, i) => {
          const isCleared = clearedChapters.has(ch.chapter);
          const total = ch.questionCount;
          return (
            <motion.button
              key={ch.chapter}
              type="button"
              onClick={() => {
                playSelectClick();
                onPickChapter(ch.chapter);
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.05 + i * 0.04 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-white p-4 text-left shadow-card transition-shadow hover:shadow-lift"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    isCleared ? 'bg-emerald-50 text-emerald-600' : `${meta.soft} ${meta.deep}`
                  }`}
                >
                  {symbolMap.get(ch.chapter) ?? (isCleared ? '✓' : '•')}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-ink">{ch.chapter}</div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-ink-3">
                    <span>{total} question{total === 1 ? '' : 's'}</span>
                    {ch.easy > 0 && <span className="text-emerald-600">· {ch.easy} easy</span>}
                    {ch.medium > 0 && <span className="text-indigo-600">· {ch.medium} med</span>}
                    {ch.hard > 0 && <span className="text-danger">· {ch.hard} hard</span>}
                  </div>
                </div>
              </div>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5 ${isCleared ? 'bg-emerald-50 text-emerald-600' : 'bg-canvas text-ink-2'}`}>
                <ArrowRight className="h-4 w-4" />
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.main>
  );
}
