import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Rocket, Sparkles } from 'lucide-react';

const EVENTS = [
  { who: 'Aarav_K', action: 'won a Physics duel', detail: '+24 Elo', icon: 'sword', color: 'emerald' },
  { who: 'Meera_07', action: 'reached Sharp tier', detail: 'promotion', icon: 'trophy', color: 'indigo' },
  { who: 'Rohan_JEE', action: 'cleared 3 chapters', detail: '+45 XP', icon: 'rocket', color: 'amber' },
  { who: 'Sneha_K', action: 'won a Maths duel', detail: '+18 Elo', icon: 'sword', color: 'emerald' },
  { who: 'Kabir_N', action: 'hit a 10-day streak', detail: 'milestone', icon: 'sparkle', color: 'amber' },
  { who: 'Ishita_R', action: 'reached Top Ranker', detail: 'promotion', icon: 'trophy', color: 'indigo' },
  { who: 'Vivaan_P', action: 'won a Chemistry duel', detail: '+22 Elo', icon: 'sword', color: 'emerald' },
];

const ICONS = {
  sword: TrendingUp,
  trophy: Sparkles,
  rocket: Rocket,
  sparkle: Sparkles,
};

const COLORS = {
  emerald: 'text-emerald-600 bg-emerald-50',
  indigo: 'text-indigo-600 bg-indigo-50',
  amber: 'text-amber-600 bg-amber-50',
};

export function ActivityTicker() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const cycle = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setIndex((i) => (i + 1) % EVENTS.length);
        setVisible(true);
      }, 400);
    }, 3000);
    return () => window.clearInterval(cycle);
  }, []);

  const e = EVENTS[index];
  const Icon = ICONS[e.icon as keyof typeof ICONS];
  const colorClass = COLORS[e.color as keyof typeof COLORS];

  return (
    <div className="relative h-full min-h-[200px] overflow-hidden rounded-2xl bg-white p-5 shadow-card">
      <div className="mb-3 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-3">Live on Ladder</span>
      </div>

      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="flex items-start gap-3"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClass}`}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-ink">{e.who}</div>
              <div className="mt-0.5 text-xs text-ink-2">{e.action}</div>
              <div className="mt-1.5 inline-block rounded-md bg-canvas px-2 py-0.5 font-mono text-[10px] font-bold text-ink-2">
                {e.detail}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fake rolling stats at bottom */}
      <div className="absolute bottom-4 left-5 right-5 border-t border-hairline pt-3">
        <div className="flex items-center justify-between font-mono text-[10px] text-ink-3">
          <span>184 online now</span>
          <span className="font-bold text-ink-2">42 duels this hour</span>
        </div>
      </div>
    </div>
  );
}
