import React, { useEffect, useState } from 'react';
import { playIntro } from '../utils/audio';
import { motion } from 'framer-motion';

const CYAN = '#00D9F5';
const INK = '#0B1B2B';
const EASE = [0.16, 1, 0.3, 1] as const;

const WORD: { ch: string; cyan: boolean }[] = [
  { ch: 'F', cyan: false },
  { ch: 'e', cyan: false },
  { ch: 'y', cyan: false },
  { ch: 'n', cyan: false },
  { ch: 'l', cyan: true },
  { ch: 'y', cyan: true },
  { ch: '.', cyan: true },
];

export const LogoIntro: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  // Browsers only allow sound after a tap, so ask for one on a fresh visit
  const [started, setStarted] = useState(() => navigator.userActivation?.hasBeenActive ?? false);
  useEffect(() => {
    if (!started) return;
    playIntro();
    const timer = window.setTimeout(onComplete, 2500);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onComplete();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete, started]);

  if (!started) return (
    <button type="button" autoFocus onClick={() => setStarted(true)} className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3" style={{ background: '#FAF7F2', color: INK }}>
      <span className="text-5xl font-extrabold tracking-tight">Feyn<span style={{ color: CYAN }}>ly.</span></span>
      <span className="animate-pulse font-mono text-[11px] uppercase tracking-[0.3em] opacity-60">Tap to begin</span>
    </button>
  );

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center" style={{ backgroundColor: "#FAF7F2" }}
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        filter: 'blur(10px)',
        scale: 1.02,
        transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] },
      }}
      onClick={onComplete}
      role="button"
      tabIndex={-1}
      aria-label="Feynly. Click or press any key to continue."
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute h-[480px] w-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(0,217,245,0.14) 0%, rgba(0,217,245,0) 62%)',
        }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.3, ease: EASE }}
      />

      <motion.div
        className="relative w-[min(88vw,400px)]"
        style={{ aspectRatio: '400 / 320' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <svg
          viewBox="0 0 400 320"
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <motion.circle
            cx="200"
            cy="150"
            fill="none"
            stroke={CYAN}
            strokeWidth="1.5"
            initial={{ r: 120, opacity: 0 }}
            animate={{ r: [120, 155, 175], opacity: [0, 0.3, 0] }}
            transition={{ delay: 1.35, duration: 1.1, ease: 'easeOut' }}
          />

          <motion.path
            d="M 100.2 83.4 A 120 120 0 0 1 299.8 83.4"
            stroke={CYAN}
            strokeWidth="12"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
          />
          <motion.g
            style={{ transformOrigin: '200px 150px', transformBox: 'view-box' }}
            initial={{ rotate: -112.6, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.1 }}
          >
            <circle cx="299.8" cy="83.4" r="14" fill={CYAN} />
          </motion.g>

          <motion.path
            d="M 298.9 218 A 120 120 0 0 1 101.1 218"
            stroke={CYAN}
            strokeWidth="12"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.3 }}
          />
          <motion.g
            style={{ transformOrigin: '200px 150px', transformBox: 'view-box' }}
            initial={{ rotate: -111, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            transition={{ duration: 0.85, ease: EASE, delay: 0.3 }}
          >
            <circle cx="101.1" cy="218" r="14" fill={CYAN} />
          </motion.g>
        </svg>

        {/* Wordmark as HTML — full blur/scale/y dissolve */}
        <div className="absolute inset-0 flex items-center justify-center pb-[8%]">
          <div
            className="flex select-none items-baseline"
            style={{
              fontSize: 'min(18vw, 4.9rem)',
              lineHeight: 1,
              fontFamily: '"Plus Jakarta Sans Variable", system-ui, sans-serif',
              fontWeight: 800,
              letterSpacing: '-0.045em',
            }}
            aria-label="Feynly."
          >
            {WORD.map((item, i) => (
              <motion.span
                key={i}
                className="inline-block"
                style={{ color: item.cyan ? CYAN : INK }}
                initial={{ opacity: 0, y: 22, filter: 'blur(14px)', scale: 0.85 }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                transition={{ delay: 0.75 + i * 0.06, duration: 0.7, ease: EASE }}
              >
                {item.ch}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.p
        className="mt-6 font-mono text-[10px] uppercase tracking-[0.32em] text-ink-muted"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.55, duration: 0.5, ease: EASE }}
      >
        Learning Made Fun Again!
      </motion.p>
    </motion.div>
  );
};
