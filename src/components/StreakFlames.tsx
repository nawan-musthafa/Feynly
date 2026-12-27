import { Flame } from 'lucide-react';

interface StreakFlamesProps {
  streak: number;
  size?: 'xs' | 'sm' | 'md';
}

const SIZES = {
  xs: { box: 'h-4 w-4', icon: 'h-2.5 w-2.5' },
  sm: { box: 'h-5 w-5', icon: 'h-3 w-3' },
  md: { box: 'h-6 w-6', icon: 'h-3.5 w-3.5' },
};

export function StreakFlames({ streak, size = 'sm' }: StreakFlamesProps) {
  const s = SIZES[size];
  return (
    <div className="flex gap-1">
      {Array.from({ length: 7 }, (_, i) => {
        const lit = i < Math.min(streak, 7);
        const isToday = i === Math.min(streak, 7) - 1 && lit;
        return (
          <div
            key={i}
            className={`flex ${s.box} items-center justify-center rounded-full transition-all ${
              lit
                ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                : 'bg-canvas text-ink-4'
            } ${isToday ? 'flame-active' : ''}`}
          >
            <Flame className={`${s.icon} ${lit ? 'fill-white' : ''}`} />
          </div>
        );
      })}
    </div>
  );
}
