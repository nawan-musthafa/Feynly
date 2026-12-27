import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ShieldAlert } from 'lucide-react';

interface QuizExitModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function QuizExitModal({ open, title, subtitle, onCancel, onConfirm }: QuizExitModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onCancel}
          />
          <motion.div
            className="fixed inset-0 z-[61] flex items-center justify-center p-4"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-lift">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-danger-soft blur-2xl" />
              <div className="relative p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
                  <ShieldAlert className="h-6 w-6" />
                </div>
                <h2 className="font-editorial text-xl font-bold text-ink">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{subtitle}</p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-canvas px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-hairline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Keep going
                  </button>
                  <button
                    type="button"
                    onClick={onConfirm}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-danger px-4 py-2.5 text-sm font-extrabold text-white shadow-card transition hover:bg-danger/90"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Quit quiz
                  </button>
                </div>
                <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-wider text-ink-3">
                  Your Elo and level progress will be saved, but this round’s answers will be lost.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
