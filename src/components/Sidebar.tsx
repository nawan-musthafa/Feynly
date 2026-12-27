import { AccountButton } from '../online/supabase';
import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Home, Swords, Rocket, Bookmark, User, Trophy, Sparkles, Volume2, VolumeX, ChevronRight, BookOpen } from 'lucide-react';
import type { Route, UserState } from '../types/feynly';
import { getTier, getTierProgress } from '../utils/elo';
import { getLevelProgress } from '../utils/levels';
import { StreakFlames } from './StreakFlames';
import { FeynlyWordmark } from './FeynlyLogo';

interface SidebarProps {
  state: UserState;
  activeRoute: Route;
  onNavigate: (r: Route) => void;
  onToggleMute: () => void;
  onOpenHierarchy: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Sidebar({ state, activeRoute, onNavigate, onToggleMute, onOpenHierarchy, theme, onToggleTheme }: SidebarProps) {
  const [logoOk, setLogoOk] = useState(true);
  const tier = getTier(state.elo).name;
  const tierProg = getTierProgress(state.elo);
  const levelProg = getLevelProgress(state.xp);

  return (
    <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:z-40 md:w-64 md:flex-col border-r border-hairline bg-white shadow-[2px_0_12px_-6px_rgba(0,0,0,0.08)] overflow-hidden">
      {/* Brand — bigger rounded logo */}
      <button
        type="button"
        onClick={() => onNavigate('hub')}
        className="flex shrink-0 items-center justify-center border-b border-hairline px-4 py-4 transition hover:bg-canvas/50"
      >
        {logoOk ? (
          <>
            <img
              src="/logo.svg"
              alt="Feynly"
              onError={(e) => {
                if (e.currentTarget.src.endsWith('/logo.svg')) {
                  e.currentTarget.src = '/logo.png';
                } else {
                  setLogoOk(false);
                }
              }}
              className="h-20 max-w-[208px] w-auto object-contain rounded-2xl dark:hidden"
            />
            <img
              src="/altlogo.svg"
              alt="Feynly"
              onError={(e) => {
                if (e.currentTarget.src.endsWith('/altlogo.svg')) {
                  e.currentTarget.src = '/altlogo.png';
                } else {
                  setLogoOk(false);
                }
              }}
              className="h-20 max-w-[208px] w-auto object-contain rounded-2xl hidden dark:block"
            />
          </>
        ) : (
          <FeynlyWordmark height={44} />
        )}
      </button>

      {/* Nav */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <NavItem icon={<Home className="h-4 w-4" />} label="Home" active={activeRoute === 'hub'} onClick={() => onNavigate('hub')} />
        <NavItem icon={<Swords className="h-4 w-4" />} label="Play Ranked 1v1" highlight active={activeRoute === 'ranked-subject' || activeRoute === 'duel' || activeRoute === 'review'} onClick={() => onNavigate('ranked-subject')} />
        <NavItem icon={<Rocket className="h-4 w-4" />} label="Level Up" active={activeRoute === 'levelup-subject' || activeRoute === 'levelup-chapters' || activeRoute === 'levelup-practice'} onClick={() => onNavigate('levelup-subject')} />
        <NavItem icon={<BookOpen className="h-4 w-4" />} label="Syllabus & Weightage" active={activeRoute === 'syllabus'} onClick={() => onNavigate('syllabus')} />
        <NavItem icon={<Bookmark className="h-4 w-4" />} label="Mistake Vault" active={activeRoute === 'vault'} onClick={() => onNavigate('vault')} />
        <NavItem icon={<User className="h-4 w-4" />} label="Profile" active={activeRoute === 'profile'} onClick={() => onNavigate('profile')} />
        <AccountButton />
      </nav>

      {/* Bottom stats */}
      <div className="shrink-0 space-y-3 border-t border-hairline p-4">
        {/* Elo — clickable opens hierarchy */}
        <button
          type="button"
          onClick={onOpenHierarchy}
          className="group w-full rounded-xl bg-canvas p-3 text-left transition hover:bg-hairline"
        >
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
            <span>Elo · tap for ladder</span>
            <Trophy className="h-3 w-3 text-indigo-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-extrabold tabular-nums text-ink">{state.elo}</span>
            <span className="text-xs font-semibold text-ink-2">{state.placementMatches < 10 ? 'Prov' : tier}</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${tierProg.pct}%` }} />
          </div>
        </button>

        {/* Level */}
        <div className="rounded-xl bg-canvas p-3">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
            <span>Level</span>
            <Sparkles className="h-3 w-3 text-amber-500" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-extrabold tabular-nums text-ink">{levelProg.level}</span>
            <span className="text-xs font-semibold text-ink-2">{levelProg.into}/{levelProg.span} XP</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all" style={{ width: `${levelProg.pct}%` }} />
          </div>
        </div>

        {/* Streak with flames */}
        <div className="rounded-xl bg-canvas p-3">
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-3">
            <span>Streak · {state.streak.current}d</span>
          </div>
          <StreakFlames streak={state.streak.current} size="xs" />
        </div>

        {/* Footer row */}
        <div className="pt-1">
          <span className="font-mono text-[10px] font-semibold text-ink-3">{state.handle ?? 'Guest'}</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-bold transition ${
                state.audioMuted
                  ? 'bg-canvas text-ink-2 hover:bg-hairline'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
              aria-label={state.audioMuted ? 'Turn music on' : 'Turn music off'}
            >
              {state.audioMuted ? <><VolumeX className="h-3.5 w-3.5" /> Off</> : <><Volume2 className="h-3.5 w-3.5" /> On</>}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-canvas px-2 py-2 text-[11px] font-bold text-ink-2 transition hover:bg-hairline"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <><Sun className="h-3.5 w-3.5" /> Light</> : <><Moon className="h-3.5 w-3.5" /> Dark</>}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active, onClick, highlight }: { icon: React.ReactNode; label: string; active?: boolean; onClick: () => void; highlight?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
        highlight
          ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          : active
          ? 'bg-ink text-white'
          : 'text-ink-2 hover:bg-canvas hover:text-ink'
      }`}
    >
      <span className="flex items-center gap-3">
        {icon}
        <span>{label}</span>
      </span>
      {active && <ChevronRight className="h-3.5 w-3.5 opacity-70" />}
    </button>
  );
}