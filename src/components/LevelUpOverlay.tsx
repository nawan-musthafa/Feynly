import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import { Confetti } from './Confetti';
import { playLevelUp } from '../utils/audio';

interface LevelUpOverlayProps {
  level: number;
  xp: number;
  onDone: () => void;
}

export function LevelUpOverlay({ level, xp, onDone }: LevelUpOverlayProps) {
  useEffect(() => {
    playLevelUp();
    const t = window.setTimeout(onDone, 3200);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onDone}
      >
        <Confetti active count={80} />

        <motion.div
          className="relative flex flex-col items-center text-center"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.1 }}
        >
          {/* Glow ring */}
          <motion.div
            className="absolute inset-0 -m-12 rounded-full bg-amber-500/30 blur-3xl"
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />

          <motion.div
            className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-2xl"
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.2 }}
          >
            <Sparkles className="h-10 w-10 text-white" />
          </motion.div>

          <motion.div
            className="mt-6 font-mono text-sm font-bold uppercase tracking-[0.3em] text-amber-300"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            Level Up
          </motion.div>

          <motion.div
            className="mt-1 font-editorial text-7xl font-extrabold text-white"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 16, delay: 0.6 }}
          >
            {level}
          </motion.div>

          <motion.div
            className="mt-3 flex items-center gap-1.5 text-xs font-medium text-white/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
          >
            <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
            {xp} XP earned
            <Star className="h-3 w-3 fill-amber-300 text-amber-300" />
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
