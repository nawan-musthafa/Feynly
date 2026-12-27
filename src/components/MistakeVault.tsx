import { useMemo, useState } from 'react';
import { renderTex } from '../utils/renderTex';
import { ArrowLeft, Bookmark, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import type { MistakeEntry, Question } from '../types/feynly';
import { SYLLABUS_CHAPTERS } from '../data/syllabus';

interface MistakeVaultProps {
  entries: MistakeEntry[];
  questions: Question[];
  onBack: () => void;
  onDrill: (list: Question[]) => void;
}

const SUBJECTS = ['All', 'Physics', 'Chemistry', 'Mathematics'] as const;

export function MistakeVault({ entries, questions, onBack, onDrill }: MistakeVaultProps) {
  const [filter, setFilter] = useState<'all' | 'unresolved' | 'cleared'>('unresolved');
  const [subjectFilter, setSubjectFilter] = useState<(typeof SUBJECTS)[number]>('All');
  const [inspected, setInspected] = useState<Question | null>(null);

  const chapterSymbols = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of SYLLABUS_CHAPTERS) map.set(c.chapter, c.symbol);
    return map;
  }, []);

  const items = useMemo(() => {
    return entries
      .map((entry) => ({ entry, question: questions.find((q) => q.id === entry.questionId) }))
      .filter((x): x is { entry: MistakeEntry; question: Question } => Boolean(x.question))
      .filter(({ entry }) => (filter === 'unresolved' ? !entry.cleared : filter === 'cleared' ? entry.cleared : true))
      .filter(({ entry }) => (subjectFilter === 'All' ? true : entry.subject === subjectFilter));
  }, [entries, questions, filter, subjectFilter]);

  const total = entries.length;
  const cleared = entries.filter((e) => e.cleared).length;
  const unresolved = total - cleared;

  // Open mistakes, most-missed first, capped so a session stays short
  const open = (subject: string) => entries
    .filter((e) => !e.cleared && (subject === 'All' || e.subject === subject))
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .map((e) => questions.find((q) => q.id === e.questionId))
    .filter((q): q is Question => Boolean(q))
    .slice(0, 15);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: total };
    for (const s of ['Physics', 'Chemistry', 'Mathematics']) {
      c[s] = entries.filter((e) => e.subject === s).length;
    }
    return c;
  }, [entries, total]);

  return (
    <main className="mx-auto max-w-3xl px-4 pb-14 pt-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="mb-5">
        <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">Mastery Loop</div>
        <h1 className="mt-1 font-editorial text-2xl font-bold text-ink">Mistake Vault</h1>
        <p className="mt-1.5 text-sm text-ink-2">Missed ranked questions land here automatically for re-drilling. No timer.</p>
      </div>

      {/* Solve by subject */}
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        {(['Physics', 'Chemistry', 'Mathematics'] as const).map((s) => {
          const list = open(s);
          return (
            <div key={s} className={`vault-card is-${s.toLowerCase()} ${subjectFilter === s ? 'is-on' : ''}`}>
              <button type="button" onClick={() => setSubjectFilter(subjectFilter === s ? 'All' : s)} className="w-full text-left text-ink" aria-pressed={subjectFilter === s}>
                <span className="block text-sm font-bold">{s}</span>
                <span className="mt-1 block font-mono text-3xl font-extrabold tabular-nums">{entries.filter((e) => !e.cleared && e.subject === s).length}</span>
                <span className="block text-[11px] opacity-70">to fix · {counts[s] ?? 0} saved</span>
              </button>
              <button type="button" disabled={!list.length} onClick={() => onDrill(list)} className="vault-solve">
                {list.length ? `Solve ${list.length}` : 'All clear'}
              </button>
            </div>
          );
        })}
      </div>
      <button type="button" disabled={!unresolved} onClick={() => onDrill(open('All'))} className="mb-5 w-full rounded-2xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-hero disabled:opacity-40">
        Solve mixed set ({Math.min(unresolved, 15)}) · {cleared} already cleared
      </button>

      {/* Status filters */}
      <div className="mb-4 flex gap-2">
        {(['all', 'unresolved', 'cleared'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
              filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-ink-2 shadow-card hover:text-ink'
            }`}
          >
            {f === 'all' ? `All (${total})` : f === 'unresolved' ? `Unresolved (${unresolved})` : `Cleared (${cleared})`}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-ink-3 shadow-card">
          <Bookmark className="mx-auto mb-2 h-5 w-5" />
          {total === 0 ? 'No mistakes logged yet. Missed ranked duel questions appear here.' : 'No items match this filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(({ entry, question }) => {
            const symbol = chapterSymbols.get(question.chapter) ?? '•';
            const subjectColor =
              entry.subject === 'Physics' ? 'bg-phys-soft text-phys-deep' :
              entry.subject === 'Chemistry' ? 'bg-chem-soft text-chem-deep' :
              'bg-math-soft text-math-deep';
            return (
              <div
                key={entry.questionId}
                className="relative overflow-hidden rounded-2xl bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className={`absolute left-0 top-0 h-full w-1 ${
                  entry.cleared ? 'bg-emerald-500' : 'bg-danger'
                }`} />
                <div className="flex items-start gap-3 pl-2">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${subjectColor}`}>
                    {symbol}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-ink">{question.chapter}</span>
                      <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${subjectColor}`}>
                        {entry.subject}
                      </span>
                      {entry.cleared ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          Cleared
                        </span>
                      ) : (
                        <span className="rounded-full bg-danger-soft px-2 py-0.5 font-mono text-[9px] font-bold text-danger">
                          Missed {entry.wrongCount}×
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[10px] text-ink-3">
                      {question.display_tag} · {question.difficulty}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      {entry.cleared ? (
                        <button
                          type="button"
                          onClick={() => setInspected(question)}
                          className="text-xs font-bold text-ink-2 underline decoration-ink-4 hover:text-ink"
                        >
                          View solution
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDrill([question])}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 font-mono text-[11px] font-extrabold text-white transition hover:bg-indigo-700"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Re-Drill
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {inspected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onClick={() => setInspected(null)}>
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-indigo-600">
                <Sparkles className="h-3.5 w-3.5" />
                {inspected.chapter}
              </span>
              <button type="button" onClick={() => setInspected(null)} className="text-xs font-bold text-ink-2 hover:text-ink">
                Close
              </button>
            </div>
            <div
              className="question-safe text-sm text-ink"
              dangerouslySetInnerHTML={{ __html: renderTex(inspected.solution_latex) }}
            />
          </div>
        </div>
      )}
    </main>
  );
}