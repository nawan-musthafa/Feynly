import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HpBar } from './HpBar';
import { MAX_HP } from '../utils/config';

export interface BattleNote { id: string; tone: 'good' | 'bad' | 'warn'; text: string }

interface DuelHudProps {
  youLabel: string;
  youHp: number;
  rivalLabel: string;
  rivalHp: number;
  status: string;
  note: BattleNote | null;
}

/** One place for health, rival status and every battle popup */
export function DuelHud({ youLabel, youHp, rivalLabel, rivalHp, status, note }: DuelHudProps) {
  const [shown, setShown] = useState<BattleNote | null>(null);
  useEffect(() => {
    setShown(note);
    if (!note) return;
    const t = window.setTimeout(() => setShown(null), 1800);
    return () => window.clearTimeout(t);
  }, [note?.id]);

  return (
    <div className="duel-hud">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <HpBar side="player" label={youLabel} current={youHp} max={MAX_HP} />
        <span className="font-editorial text-xs font-bold text-amber-200/70">VS</span>
        <HpBar side="opponent" label={rivalLabel} current={rivalHp} max={MAX_HP} />
      </div>
      <p className="mt-5 text-center text-[11px] font-semibold text-amber-100/60" aria-live="polite">{status}</p>
      <div className="pointer-events-none absolute inset-x-0 top-full flex justify-center pt-2" role="status">
        <AnimatePresence mode="wait">
          {shown && (
            <motion.span key={shown.id} className={`battle-note is-${shown.tone}`}
              initial={{ opacity: 0, y: -8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}>
              {shown.text}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
