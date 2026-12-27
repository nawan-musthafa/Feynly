import { Trophy, Sparkles } from 'lucide-react';
import { getTier } from '../utils/elo';
import { getLevelProgress } from '../utils/levels';

interface FocusHeaderProps {
  elo: number;
  placementMatches: number;
  xp: number;
}

export function FocusHeader({ elo, placementMatches, xp }: FocusHeaderProps) {
  const tier = getTier(elo).name;
  const level = getLevelProgress(xp);
  return (
    <div className="sticky top-0 z-30 border-b border-hairline bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center justify-end gap-2 px-4 py-2.5">
        <div className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          <span className="font-mono text-xs font-bold tabular-nums text-indigo-700">Lv {level.level}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1">
          <Trophy className="h-3 w-3 text-brass" />
          <span className="font-mono text-xs font-bold tabular-nums text-white">{elo}</span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-white/60">{placementMatches < 10 ? 'Prov' : tier}</span>
        </div>
      </div>
    </div>
  );
}
