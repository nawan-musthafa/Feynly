import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Radio, Play } from 'lucide-react';
import { getTier } from '../utils/elo';
import { playMatchFound, startMatchmakingMusic, stopMatchmakingMusic } from '../utils/audio';

const CANDIDATES = [
  { name: 'Aarav_K', elo: 1475, match: 86 },
  { name: 'Meera_07', elo: 1492, match: 72 },
  { name: 'Rohan_JEE', elo: 1510, match: 65 },
  { name: 'Sneha_K', elo: 1483, match: 79 },
  { name: 'Kabir_N', elo: 1468, match: 88 },
  { name: 'Ishita_R', elo: 1502, match: 71 },
  { name: 'Vivaan_P', elo: 1489, match: 74 },
];

interface MatchmakingOverlayProps {
  subjectLabel: string;
  playerElo: number;
  onCancel: () => void;
  onFoundGhost: () => void;
}

const SEARCH_MS = 10000;   // 10 seconds before showing ghost prompt

export function MatchmakingOverlay({ subjectLabel, playerElo, onCancel, onFoundGhost }: MatchmakingOverlayProps) {
  const [elapsed, setElapsed] = useState(0);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const tier = getTier(playerElo).name;
  const windowRange = 150 + elapsed * 50;
  const remaining = Math.max(0, Math.ceil((SEARCH_MS - elapsed * 1000) / 1000));

  useEffect(() => {
    startMatchmakingMusic();
    return () => stopMatchmakingMusic();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed(p => p + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setCandidateIdx(i => (i + 1) % CANDIDATES.length), 1100);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (elapsed >= 10 && !showPrompt) {
      setShowPrompt(true);
      stopMatchmakingMusic();
    }
  }, [elapsed, showPrompt]);

  const candidate = CANDIDATES[candidateIdx];
  const handleGhostYes = () => {
    playMatchFound();
    onFoundGhost();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#06070B] text-white"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#151837_0%,#06070B_65%)]" />
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden>
        <filter id="mm-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.7 0 0 0 0 0.7 0 0 0 0 0.9 0 0 0 0.6 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#mm-noise)" />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {[0, 1, 2, 3, 4].map(i => (
          <motion.div key={i} className="absolute rounded-full border border-indigo-500/40"
            initial={{ width: 220, height: 220, opacity: 0 }}
            animate={{ width: 900, height: 900, opacity: [0.6, 0] }}
            transition={{ duration: 2.6, delay: i * 0.45, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-400 to-transparent"
        animate={{ top: ['-5%', '105%'] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      />

      <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 font-editorial text-sm font-bold text-white">F</span>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-white/80">
            Ranked 1v1 · {subjectLabel}
          </div>
        </div>
        <button type="button" onClick={onCancel}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          aria-label="Cancel">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-8">
        <div className="relative mb-10 flex items-center justify-center">
          <motion.div
            className="absolute h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border border-indigo-400/50 bg-black/60 backdrop-blur-xl sm:h-52 sm:w-52">
            <motion.div className="absolute inset-0 rounded-full border border-indigo-400/30"
              animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
              <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-indigo-400 shadow-[0_0_12px_4px_rgba(99,102,241,0.6)]" />
            </motion.div>
            <div className="font-mono text-5xl font-extrabold tabular-nums text-white sm:text-6xl">
              00:{String(elapsed).padStart(2, '0')}
            </div>
            <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
              <Radio className="h-3 w-3 animate-pulse" />
              Scanning
            </div>
          </div>
        </div>

        <motion.h2 className="text-center font-editorial text-3xl font-bold tracking-tight text-white sm:text-4xl"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Finding an opponent
        </motion.h2>
        <p className="mt-2 text-center text-sm text-indigo-200/80">
          Searching near <strong className="font-mono text-indigo-300">{playerElo}</strong> Elo · {tier}
        </p>

        <div className="mt-8 h-16 w-full max-w-xs">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-white/40">
            <span>Evaluating candidates</span>
            <span>±{windowRange} Elo</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={candidateIdx}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/30 text-xs font-bold text-indigo-200">
                  {candidate.name[0]}
                </span>
                <div>
                  <div className="text-xs font-bold text-white">{candidate.name}</div>
                  <div className="font-mono text-[10px] text-white/50">{candidate.elo} Elo</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-bold text-emerald-400">{candidate.match}%</div>
                <div className="font-mono text-[9px] uppercase text-white/40">match</div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2">
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono text-xs font-bold text-indigo-200">
            {remaining > 0 ? `Ghost option in ${remaining}s` : 'No live opponent found'}
          </span>
        </div>

        <button type="button" onClick={onCancel}
          className="mt-6 rounded-xl bg-white/10 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-white/20">
          Cancel
        </button>
      </div>

      <AnimatePresence>
        {showPrompt && (
          <motion.div
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-indigo-400/30 bg-[#0f1220] p-6 text-white shadow-2xl"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/30 blur-3xl" />
              <div className="relative">
                <div className="mb-3 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  Ghost fallback available
                </div>
                <h3 className="font-editorial text-2xl font-bold text-white">No live opponent right now</h3>
                <p className="mt-2 text-sm text-white/70">
                  We found a calibrated ghost matched to your <strong className="text-indigo-300">{playerElo}</strong> Elo.
                  It answers at your difficulty and pace — perfect for a fair duel. Play it now?
                </p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button type="button" onClick={onCancel}
                    className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-white/80 transition hover:bg-white/10">
                    Keep searching later
                  </button>
                  <button type="button" onClick={handleGhostYes}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-indigo-500">
                    <Play className="h-3.5 w-3.5" />
                    Play vs Ghost
                  </button>
                </div>
                <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-wider text-white/40">
                  Ghost counts as a real match · Elo applies · You can forfeit (Elo loss applies)
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
