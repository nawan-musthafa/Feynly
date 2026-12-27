import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Flame, Swords, Sprout } from 'lucide-react';
import type { SubjectId, UserState } from '../types/feynly';
import { SUBJECT_META, subjectIdToKey } from '../utils/elo';
import { QUESTIONS } from '../data/questions';
import { playSelectClick } from '../utils/audio';

const SUBJECTS: SubjectId[] = ['physics', 'chemistry', 'mathematics'];
const GLYPH: Record<SubjectId, string> = { physics: 'Φ', chemistry: '⌬', mathematics: '∑' };

interface SubjectPickerProps {
  mode: 'ranked' | 'levelup';
  state: UserState;
  onBack: () => void;
  onPick: (subject: SubjectId) => void;
}

export function SubjectPicker({ mode, state, onBack, onPick }: SubjectPickerProps) {
  const ranked = mode === 'ranked';

  return (
    <main className={ranked ? 'pick-ranked' : 'pick-level'}>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 lg:py-10">
        <button type="button" onClick={onBack} className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold opacity-70 hover:opacity-100">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <header className={ranked ? 'mb-8 text-center' : 'mb-8'}>
          <div className="pick-kicker">
            {ranked ? <><Swords className="h-3.5 w-3.5" /> Ranked 1v1</> : <><Sprout className="h-3.5 w-3.5" /> Level Up</>}
          </div>
          <h1 className="mt-2 font-editorial text-4xl font-bold tracking-tight">{ranked ? 'Choose your battlefield' : 'What will you grow today?'}</h1>
          <p className="mt-2 text-sm opacity-70">{ranked ? 'Five questions. One rival. Your rating is on the line.' : 'No rival, no rating. Just you and one chapter at a time.'}</p>
          {ranked && (
            <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-amber-300/40 px-4 py-1.5 font-mono text-xs font-bold text-amber-200">
              <span>{state.elo} Elo</span>
              <span className="inline-flex items-center gap-1"><Flame className="h-3.5 w-3.5" /> {state.winStreak ?? 0} win streak</span>
            </div>
          )}
        </header>

        <div className={ranked ? 'grid gap-4 md:grid-cols-3' : 'space-y-3'}>
          {SUBJECTS.map((sid, i) => {
            const meta = SUBJECT_META[sid];
            const key = subjectIdToKey(sid);
            const all = new Set(QUESTIONS.filter((q) => q.subject === key).map((q) => q.chapter));
            const done = new Set(state.mistakeVault.filter((v) => v.cleared && v.subject === key && all.has(v.chapter)).map((v) => v.chapter)).size;
            const pct = all.size ? Math.round((done / all.size) * 100) : 0;
            return (
              <motion.button key={sid} type="button" onClick={() => { playSelectClick(); onPick(sid); }}
                initial={{ opacity: 0, y: ranked ? 40 : 0, x: ranked ? 0 : -24 }} animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }} whileTap={{ scale: 0.98 }}
                className={`${ranked ? 'banner' : 'grow-row'} is-${sid} group`}>
                {ranked ? (
                  <>
                    <span className="banner-glyph" aria-hidden>{GLYPH[sid]}</span>
                    <span className="relative mt-auto block font-editorial text-3xl font-bold">{meta.label}</span>
                    <span className="relative mt-1 block text-xs text-white/70">{meta.tagline}</span>
                    <span className="banner-cta">Enter duel <Swords className="h-4 w-4" /></span>
                  </>
                ) : (
                  <>
                    <span className="grow-ring" style={{ '--p': pct } as React.CSSProperties}><b>{GLYPH[sid]}</b></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-extrabold">{meta.label}</span>
                      <span className="block text-xs opacity-60">{meta.tagline}</span>
                      <span className="mt-1 block font-mono text-[11px] font-bold">{done} of {all.size} chapters cleared</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
