export const XP_REWARDS = {
  DAILY_LOGIN: 5,
  DUEL_WIN: 75,
  DUEL_DRAW: 40,
  DUEL_LOSS: 20,
  PRACTICE_CORRECT: 10,
  PRACTICE_WRONG: 2,
} as const;

/** Level thresholds: 50 * n * (n-1) for n>=1. L1=0, L2=100, L3=300, L4=600, L5=1000... */
export function thresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  return 50 * level * (level - 1);
}

export function getLevel(xp: number): number {
  let level = 1;
  while (thresholdForLevel(level + 1) <= xp) level++;
  return level;
}

export function getLevelProgress(xp: number) {
  const level = getLevel(xp);
  const current = thresholdForLevel(level);
  const next = thresholdForLevel(level + 1);
  const span = next - current;
  const into = xp - current;
  const pct = Math.min(100, (into / span) * 100);
  return { level, current, next, into, span, pct, toNext: next - xp };
}
