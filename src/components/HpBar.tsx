import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface HpBarProps { current: number; max: number; side: 'player' | 'opponent'; label: string }

export function HpBar({ current, max, side, label }: HpBarProps) {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  const prev = useRef(current);
  const [change, setChange] = useState<{ amount: number; n: number } | null>(null);

  useEffect(() => {
    const amount = current - prev.current;
    prev.current = current;
    if (!amount) return;
    setChange({ amount, n: Date.now() });
    const t = window.setTimeout(() => setChange(null), 1400);
    return () => window.clearTimeout(t);
  }, [current]);

  return (
    <div className={`hp ${side === 'opponent' ? 'hp-rival' : ''} ${pct <= 30 ? 'hp-low' : ''}`}>
      <div className="hp-name">
        <span className="truncate">{label}</span>
        <b>{current}</b>
      </div>
      <div className="hp-track" role="meter" aria-label={`${label} health`} aria-valuenow={current} aria-valuemin={0} aria-valuemax={max}>
        <i className="hp-drain" style={{ width: `${pct}%` }} />
        <i className="hp-fill" style={{ width: `${pct}%` }} />
      </div>
      <AnimatePresence>
        {change && (
          <motion.span key={change.n} className={`hp-chip ${change.amount < 0 ? 'is-loss' : 'is-gain'}`}
            initial={{ opacity: 0, y: -4, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}>
            {change.amount > 0 ? '+' : '−'}{Math.abs(change.amount)}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
