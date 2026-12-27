import { AccountButton } from '../online/supabase';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { X, Home, Bookmark, User, Volume2, VolumeX, Rocket, Swords, RotateCcw, Trophy, Sparkles, BookOpen } from 'lucide-react';
import { getTier, getTierProgress } from '../utils/elo';
import { getLevelProgress } from '../utils/levels';
import { StreakFlames } from './StreakFlames';

interface DrawerProps {
  open: boolean;
  audioMuted: boolean;
  handle: string | null;
  elo: number;
  placementMatches: number;
  xp: number;
  streak: number;
  onClose: () => void;
  onNavigate: (to: 'hub' | 'ranked-subject' | 'levelup-subject' | 'vault' | 'profile' | 'syllabus') => void;
  onToggleMute: () => void;
  onReset: () => void;
  onOpenHierarchy: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function Drawer({ open, audioMuted, handle, elo, placementMatches, xp, streak, onClose, onNavigate, onToggleMute, onReset, onOpenHierarchy, theme, onToggleTheme }: DrawerProps) {
  const tier = getTier(elo).name;
  const tierProg = getTierProgress(elo);
  const levelProg = getLevelProgress(xp);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-80 flex-col bg-white shadow-lift"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <div>
                <div className="font-editorial text-lg font-bold text-ink">{handle ?? 'Guest'}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-ink-3">
                  {elo} Elo · Level {levelProg.level}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas text-ink-2 transition hover:bg-hairline"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 gap-2 border-b border-hairline p-4">
              {/* Elo — clickable */}
              <button
                type="button"
                onClick={() => { onOpenHierarchy(); }}
                className="rounded-xl bg-canvas p-3 text-left transition hover:bg-hairline"
              >
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
                  <span>Elo</span>
                  <Trophy className="h-3 w-3 text-indigo-600" />
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-lg font-extrabold tabular-nums text-ink">{elo}</span>
                  <span className="text-[10px] font-semibold text-ink-2">{placementMatches < 10 ? 'Prov' : tier}</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${tierProg.pct}%` }} />
                </div>
              </button>

              {/* Level */}
              <div className="rounded-xl bg-canvas p-3">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
                  <span>Level</span>
                  <Sparkles className="h-3 w-3 text-amber-500" />
                </div>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="font-mono text-lg font-extrabold tabular-nums text-ink">{levelProg.level}</span>
                  <span className="text-[10px] font-semibold text-ink-2">{levelProg.into}/{levelProg.span}</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" style={{ width: `${levelProg.pct}%` }} />
                </div>
              </div>
            </div>

            <div className="border-b border-hairline px-4 pb-3">
              <AccountButton />
            </div>

            {/* Streak */}
            <div className="border-b border-hairline px-4 py-3">
              <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
                <span>Streak · {streak} day{streak === 1 ? '' : 's'}</span>
              </div>
              <StreakFlames streak={streak} size="sm" />
            </div>

            {/* Nav */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              <NavItem icon={<Home className="h-4 w-4" />} label="Home" onClick={() => { onNavigate('hub'); onClose(); }} />
              <NavItem icon={<Swords className="h-4 w-4" />} label="Play Ranked 1v1" highlight onClick={() => { onNavigate('ranked-subject'); onClose(); }} />
              <NavItem icon={<Rocket className="h-4 w-4" />} label="Level Up" onClick={() => { onNavigate('levelup-subject'); onClose(); }} />
              <NavItem icon={<BookOpen className="h-4 w-4" />} label="Syllabus & Weightage" onClick={() => { onNavigate('syllabus'); onClose(); }} />
              <NavItem icon={<Bookmark className="h-4 w-4" />} label="Mistake Vault" onClick={() => { onNavigate('vault'); onClose(); }} />
              <NavItem icon={<User className="h-4 w-4" />} label="Profile" onClick={() => { onNavigate('profile'); onClose(); }} />
            </nav>

            {/* Footer */}
            <div className="space-y-1 border-t border-hairline px-3 py-3">
              <button
                type="button"
                onClick={onToggleMute}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-ink-2 transition hover:bg-canvas"
              >
                <span className="flex items-center gap-3">
                  {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  <span>{audioMuted ? 'Music off' : 'Music on'}</span>
                </span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${audioMuted ? 'bg-canvas text-ink-3' : 'bg-indigo-600 text-white'}`}>
                  {audioMuted ? 'OFF' : 'ON'}
                </span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-ink-2 transition hover:bg-canvas"
              >
                <span className="flex items-center gap-3">
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>Theme · {theme === 'dark' ? 'Dark' : 'Light'}</span>
                </span>
                <span className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-bold text-ink-3">
                  {theme === 'dark' ? 'ON' : 'OFF'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all progress? This cannot be undone.')) {
                    onReset();
                    onClose();
                  }
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-danger transition hover:bg-danger-soft"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset progress</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function NavItem({ icon, label, onClick, highlight }: { icon: React.ReactNode; label: string; onClick: () => void; highlight?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
        highlight
          ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          : 'text-ink hover:bg-canvas'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}