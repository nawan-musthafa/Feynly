import type { Difficulty, DuelAnswer, PlayerDuelState, Question, SubjectId } from '../types/feynly';

export const TIERS = [
  { name: 'Aspirant', min: 0, max: 600 },
  { name: 'Challenger', min: 600, max: 800 },
  { name: 'Contender', min: 800, max: 1000 },
  { name: 'Ranker', min: 1000, max: 1200 },
  { name: 'Sharp', min: 1200, max: 1400 },
  { name: 'Top Ranker', min: 1400, max: 1600 },
  { name: 'Elite', min: 1600, max: 1800 },
  { name: 'Prodigy', min: 1800, max: 2000 },
  { name: 'Topper', min: 2000, max: 2200 },
  { name: 'Legend', min: 2200, max: Infinity },
] as const;

export function getTier(elo: number) {
  for (const t of TIERS) if (elo >= t.min && elo < t.max) return t;
  return TIERS[TIERS.length - 1];
}

export function getNextTier(elo: number) {
  const idx = TIERS.findIndex((t) => elo >= t.min && elo < t.max);
  return TIERS[idx + 1] ?? null;
}

export function getTierProgress(elo: number) {
  const current = getTier(elo);
  const next = getNextTier(elo);
  if (!next) return { pct: 100, toNext: 0, current, next: null };
  const span = next.min - current.min;
  const pct = Math.min(100, Math.max(0, ((elo - current.min) / span) * 100));
  return { pct, toNext: Math.max(0, next.min - elo), current, next };
}

export function getMarksWeight(difficulty: Difficulty): number {
  return difficulty === 'Easy' ? 2 : difficulty === 'Medium' ? 3 : 4;
}

export function getQuestionTimeSec(difficulty: Difficulty): number {
  return difficulty === 'Easy' ? 60 : difficulty === 'Medium' ? 90 : 120;
}

export function computeDuelTimeSec(questions: Question[]): number {
  const sum = questions.reduce((acc, q) => acc + getQuestionTimeSec(q.difficulty), 0);
  return Math.max(300, Math.min(480, sum));
}

export function scoreAnswer(
  q: Question,
  selectedIndex: number | null,
  timeTakenSec: number,
  numericAnswer?: number | null
): DuelAnswer {
  if (q.type === 'numerical_integer') {
    if (numericAnswer === null || numericAnswer === undefined || Number.isNaN(numericAnswer)) {
      return { questionId: q.id, selectedIndex: null, numericAnswer: null, outcome: 'unanswered', timeTakenSec, marksDelta: 0 };
    }
    const expected = Number(q.answer);
    const tol = q.tolerance ?? 0.01;
    const isCorrect = Math.abs(numericAnswer - expected) <= tol;
    return {
      questionId: q.id, selectedIndex: null, numericAnswer,
      outcome: isCorrect ? 'correct' : 'incorrect',
      timeTakenSec,
      marksDelta: isCorrect ? getMarksWeight(q.difficulty) : -1,
    };
  }
  if (selectedIndex === null) {
    return { questionId: q.id, selectedIndex: null, outcome: 'unanswered', timeTakenSec, marksDelta: 0 };
  }
  const isCorrect = selectedIndex === Number(q.answer);
  return {
    questionId: q.id, selectedIndex,
    outcome: isCorrect ? 'correct' : 'incorrect',
    timeTakenSec,
    marksDelta: isCorrect ? getMarksWeight(q.difficulty) : -1,
  };
}

export function buildPlayerState(answers: DuelAnswer[]): PlayerDuelState {
  return answers.reduce<PlayerDuelState>(
    (acc, a) => ({
      answers: [...acc.answers, a],
      marks: acc.marks + a.marksDelta,
      wrong: acc.wrong + (a.outcome === 'incorrect' ? 1 : 0),
      totalTime: +(acc.totalTime + a.timeTakenSec).toFixed(2),
    }),
    { answers: [], marks: 0, wrong: 0, totalTime: 0 }
  );
}

export interface DuelOutcome {
  playerWon: boolean;
  isDraw: boolean;
  reason: 'hp' | 'marks' | 'wrong' | 'time' | 'draw-window' | 'forfeit' | 'ko' | 'double-ko';
  label: string;
}

export function determineWinner(
  player: PlayerDuelState,
  opponent: PlayerDuelState,
  playerHp = 100,
  opponentHp = 100
): DuelOutcome {
  // 1. Both standing: more HP wins
  if (playerHp > 0 && opponentHp > 0 && playerHp !== opponentHp) {
    const won = playerHp > opponentHp;
    return { playerWon: won, isDraw: false, reason: 'ko', label: won ? 'More health left' : 'Rival had more health' };
  }
  // KO check
  if (playerHp <= 0 && opponentHp > 0) {
    return { playerWon: false, isDraw: false, reason: 'ko', label: 'Knocked out' };
  }
  if (opponentHp <= 0 && playerHp > 0) {
    return { playerWon: true, isDraw: false, reason: 'ko', label: 'Knockout!' };
  }
  if (playerHp <= 0 && opponentHp <= 0) {
    return { playerWon: false, isDraw: true, reason: 'double-ko', label: 'Double K.O.' };
  }
  // 2. Higher HP wins
  if (playerHp !== opponentHp) {
    const playerWon = playerHp > opponentHp;
    return {
      playerWon,
      isDraw: false,
      reason: 'hp',
      label: playerWon ? 'Higher HP' : 'Lower HP',
    };
  }
  // 3. Marks
  if (player.marks !== opponent.marks) {
    const playerWon = player.marks > opponent.marks;
    return {
      playerWon,
      isDraw: false,
      reason: 'marks',
      label: playerWon ? 'Higher weighted marks' : 'Opponent led on weighted marks',
    };
  }
  // 4. Fewer wrong
  if (player.wrong !== opponent.wrong) {
    const playerWon = player.wrong < opponent.wrong;
    return {
      playerWon,
      isDraw: false,
      reason: 'wrong',
      label: playerWon ? 'Fewer wrong answers' : 'Opponent had fewer wrong answers',
    };
  }
  // 5. Time
  const diff = Math.abs(player.totalTime - opponent.totalTime);
  if (diff < 3) {
    return {
      playerWon: false,
      isDraw: true,
      reason: 'draw-window',
      label: 'Dead heat within 3s — Draw',
    };
  }
  const playerWon = player.totalTime < opponent.totalTime;
  return {
    playerWon,
    isDraw: false,
    reason: 'time',
    label: playerWon ? 'Lower total time' : 'Opponent finished faster',
  };
}

export function getDynamicK(placementMatches: number, elo: number): number {
  if (elo >= 1800) return 12;       // protect top of ladder
  if (placementMatches < 10) return 48;   // fast calibration
  if (placementMatches < 20) return 32;
  if (placementMatches < 50) return 28;
  if (placementMatches < 100) return 24;
  return 20;
}

export function expectedScore(rA: number, rB: number): number {
  return 1 / (1 + Math.pow(10, (rB - rA) / 400));
}

export interface EloFormulaOptions {
  winStreakBefore?: number;
  lossStreakBefore?: number;
  tierPromotionBonus?: boolean;   // true if this match moves user into a higher tier for the first time
}

export function calculateDuelEloUpdate(
  userElo: number,
  opponentElo: number,
  placementMatches: number,
  outcome: DuelOutcome,
  options: EloFormulaOptions = {}
): { eloAfter: number; eloDelta: number; streakBonusApplied: number; promotionBonus: number } {
  const { winStreakBefore = 0, lossStreakBefore = 0 } = options;
  const K = getDynamicK(placementMatches, userElo);
  const E = expectedScore(userElo, opponentElo);
  const S = outcome.isDraw ? 0.5 : outcome.playerWon ? 1 : 0;
  let raw = K * (S - E);

  // Retention multipliers
  let streakBonusApplied = 0;
  if (outcome.playerWon && !outcome.isDraw) {
    if (winStreakBefore >= 5) streakBonusApplied = 0.4;
    else if (winStreakBefore >= 3) streakBonusApplied = 0.25;
    else if (lossStreakBefore >= 2) streakBonusApplied = 0.15;   // comeback bonus
    raw = raw * (1 + streakBonusApplied);
  } else if (!outcome.playerWon && !outcome.isDraw) {
    // Losses soften slightly on a streak — keeps users from tilt-quitting
    if (lossStreakBefore >= 2) raw = raw * 0.85;
  }

  // One-time promotion bonus
  let promotionBonus = 0;
  const tierBefore = getTier(userElo).min;
  const tierAfter = getTier(Math.max(100, Math.min(3000, userElo + Math.round(raw)))).min;
  if (tierAfter > tierBefore) {
    promotionBonus = 5;
  }

  const delta = Math.round(raw) + promotionBonus;
  return {
    eloAfter: Math.max(100, Math.min(3000, userElo + delta)),
    eloDelta: delta,
    streakBonusApplied,
    promotionBonus,
  };
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function subjectLabel(s: SubjectId): string {
  if (s === 'physics') return 'Physics';
  if (s === 'chemistry') return 'Chemistry';
  return 'Mathematics';
}

export function subjectIdToKey(s: SubjectId): 'Physics' | 'Chemistry' | 'Mathematics' {
  if (s === 'physics') return 'Physics';
  if (s === 'chemistry') return 'Chemistry';
  return 'Mathematics';
}

export function subjectKeyToId(s: 'Physics' | 'Chemistry' | 'Mathematics'): SubjectId {
  if (s === 'Physics') return 'physics';
  if (s === 'Chemistry') return 'chemistry';
  return 'mathematics';
}

export const SUBJECT_META: Record<SubjectId, { label: string; tagline: string; color: string; bg: string; soft: string; deep: string }> = {
  physics: { label: 'Physics', tagline: 'Motion, forces, fields', color: 'text-phys', bg: 'bg-phys', soft: 'bg-phys-soft', deep: 'text-phys-deep' },
  chemistry: { label: 'Chemistry', tagline: 'Atoms, bonds, reactions', color: 'text-chem', bg: 'bg-chem', soft: 'bg-chem-soft', deep: 'text-chem-deep' },
  mathematics: { label: 'Mathematics', tagline: 'Calculus, algebra, geometry', color: 'text-math', bg: 'bg-math', soft: 'bg-math-soft', deep: 'text-math-deep' },
};


/**
 * Picks questions closest to the user's Elo for adaptive difficulty.
 * - 1 easy (confidence), 2 medium (target), 2 hard (growth) if pool allows
 * - Falls back to nearest difficulty if pool is small
 */
export function pickQuestionsByElo(pool: Question[], targetElo: number, count = 5): Question[] {
  if (pool.length <= count) return [...pool].sort(() => Math.random() - 0.5);

  const shuffle = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const easy   = pool.filter(q => q.difficulty_rating <= targetElo - 180);
  const medium = pool.filter(q => Math.abs(q.difficulty_rating - targetElo) <= 180);
  const hard   = pool.filter(q => q.difficulty_rating >= targetElo + 180);

  const picks: Question[] = [];
  picks.push(...shuffle(easy).slice(0, 1));
  picks.push(...shuffle(medium).slice(0, 2));
  picks.push(...shuffle(hard).slice(0, 2));

  // Fill remaining with nearest difficulty
  if (picks.length < count) {
    const used = new Set(picks.map(q => q.id));
    const remaining = pool
      .filter(q => !used.has(q.id))
      .sort((a, b) => Math.abs(a.difficulty_rating - targetElo) - Math.abs(b.difficulty_rating - targetElo));
    picks.push(...remaining.slice(0, count - picks.length));
  }

  return shuffle(picks).slice(0, count);
}