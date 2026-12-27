import type { Difficulty, DuelAnswer } from '../types/feynly';

export type TimingTier = 'blazing' | 'fast' | 'normal' | 'slow' | 'crawling' | 'timeout';

export interface CombatEffect {
  damageDealt: number;
  selfRecoil: number;
  lifesteal: number;
  timingTier: TimingTier;
  ratio: number;
}

export const COMBAT = {
  BASE_DAMAGE: {
    blazing: 28,
    fast: 22,
    normal: 16,
    slow: 10,
    crawling: 6,
    timeout: 0,
  } as Record<TimingTier, number>,
  WRONG_RECOIL: 10,
  SKIP_RECOIL: 5,
  LIFESTEAL: 6,
  DIFFICULTY_MULT: {
    Easy: 0.8,
    Medium: 1.0,
    Hard: 1.2,
  } as Record<Difficulty, number>,
  BLAZING_RATIO: 0.4,
  FAST_RATIO: 0.7,
  NORMAL_RATIO: 1.1,
  SLOW_RATIO: 1.6,
};

/**
 * Computes HP combat effect for one answer.
 * - correct → damage to opponent scaled by (speed × difficulty), plus lifesteal on blazing+hard
 * - incorrect → self recoil (no damage to opponent)
 * - unanswered/timeout → smaller self recoil
 */
export function computeCombatEffect(
  outcome: DuelAnswer['outcome'],
  timeTakenSec: number,
  avgSolveTimeSec: number,
  difficulty: Difficulty
): CombatEffect {
  if (outcome === 'unanswered') {
    return {
      damageDealt: 0,
      selfRecoil: COMBAT.SKIP_RECOIL,
      lifesteal: 0,
      timingTier: 'timeout',
      ratio: 999,
    };
  }
  if (outcome === 'incorrect') {
    return {
      damageDealt: 0,
      selfRecoil: COMBAT.WRONG_RECOIL,
      lifesteal: 0,
      timingTier: 'normal',
      ratio: 1,
    };
  }

  const ratio = timeTakenSec / Math.max(avgSolveTimeSec, 5);
  let timingTier: TimingTier = 'normal';
  if (ratio < COMBAT.BLAZING_RATIO) timingTier = 'blazing';
  else if (ratio < COMBAT.FAST_RATIO) timingTier = 'fast';
  else if (ratio < COMBAT.NORMAL_RATIO) timingTier = 'normal';
  else if (ratio < COMBAT.SLOW_RATIO) timingTier = 'slow';
  else timingTier = 'crawling';

  const base = COMBAT.BASE_DAMAGE[timingTier];
  const damageDealt = Math.round(base * COMBAT.DIFFICULTY_MULT[difficulty]);

  const lifesteal =
    timingTier === 'blazing' && difficulty === 'Hard' ? COMBAT.LIFESTEAL : 0;

  return { damageDealt, selfRecoil: 0, lifesteal, timingTier, ratio };
}

/** Apply combat effects to HP (clamped to [0, 100]) */
export function applyCombatToHp(
  currentHp: number,
  selfRecoil: number,
  incomingDamage: number,
  lifesteal: number,
  maxHp = 100
): number {
  const next = currentHp - selfRecoil - incomingDamage + lifesteal;
  return Math.max(0, Math.min(maxHp, Math.round(next)));
}
