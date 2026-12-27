export type SubjectId = 'physics' | 'chemistry' | 'mathematics';
export type QuestionSubject = 'Physics' | 'Chemistry' | 'Mathematics';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type QuestionType = 'single_mcq' | 'numerical_integer';
export type Route = 'intro' | 'hub' | 'ranked-subject' | 'duel' | 'review' | 'levelup-subject' | 'levelup-chapters' | 'levelup-practice' | 'vault' | 'profile' | 'syllabus';

export interface Question {
  id: string;
  exam: string;
  year: number;
  shift: string;
  display_tag: string;
  subject: QuestionSubject;
  chapter: string;
  subtopic?: string;
  difficulty: Difficulty;
  difficulty_rating: number;
  type: QuestionType;
  question_latex: string;
  options: [string, string, string, string];
  option_latex?: [string, string, string, string];
  diagram_url?: string;
  answer: number | string;
  tolerance?: number;
  solution_latex: string;
  concept: string;
  trap: string;
  shortcut: string;
  verified: boolean;
}

export interface DuelAnswer {
  questionId: string;
  selectedIndex: number | null;
  numericAnswer?: number | null;
  outcome: 'correct' | 'incorrect' | 'unanswered';
  timeTakenSec: number;
  marksDelta: number;
  // Combat (added with HP mechanic)
  damageDealt?: number;      // damage dealt to opponent
  selfRecoil?: number;       // self HP damage (wrong/skip)
  lifesteal?: number;        // self HP heal (blazing + hard correct)
  damageTaken?: number;      // damage taken from opponent this round
}

export interface PlayerDuelState {
  answers: DuelAnswer[];
  marks: number;
  wrong: number;
  totalTime: number;
}

export interface GhostOpponent {
  handle: string;
  elo: number;
  tier: string;
  answers: DuelAnswer[];
  marks: number;
  wrong: number;
  totalTime: number;
  thinkTimes: number[];
  style?: string;
}

export interface ActiveDuel {
  endsAt?: number;
  id: string;
  subject: SubjectId;
  questionIds: string[];
  totalTimeSec: number;
  startedAt: number;
  currentIndex: number;
  remainingSec: number;
  player: PlayerDuelState;
  ghost: GhostOpponent;
  questionStartAt: number;
  lockedCurrent: boolean;
  selectedOption: number | null;
  numericInput?: string;
  // HP combat
  playerHp: number;
  ghostHp: number;
  ghostStruck?: number; // rival answers already applied
}

export interface DuelSummary {
  id: string;
  subject: SubjectId;
  questionIds: string[];
  player: PlayerDuelState;
  ghost: GhostOpponent;
  isDraw: boolean;
  playerWon: boolean;
  tieBreakerReason: string;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  tierBefore: string;
  tierAfter: string;
  xpGained: number;
  completedAt: number;
  // Combat
  finalPlayerHp: number;
  finalGhostHp: number;
  isGhost: boolean;
  ghostEloDiscount: number;
  koWinner: 'player' | 'ghost' | null;
  roundsPlayed: number;
}

export interface MistakeEntry {
  questionId: string;
  wrongCount: number;
  attempts: number;
  cleared: boolean;
  lastWrongAt: number;
  subject: QuestionSubject;
  chapter: string;
}

export interface MatchHistoryItem {
  id: string;
  subject: SubjectId;
  opponent: string;
  playerMarks: number;
  opponentMarks: number;
  outcome: 'win' | 'loss' | 'draw';
  eloDelta: number;
  completedAt: number;
}

export interface ActivePractice {
  endsAt?: number;
  chapter: string;
  subject: SubjectId;
  questionIds: string[];
  currentIndex: number;
  answers: DuelAnswer[];
  xpEarned: number;
  fromVault?: boolean;
}

export interface UserState {
  version: 3;
  handle: string | null;
  avatar?: string;
  elo: number;
  placementMatches: number;
  xp: number;
  streak: { current: number; lastPlayedDate: string };
  lastLoginDate: string;
  audioMuted: boolean;
  activeDuel: ActiveDuel | null;
  lastDuel: DuelSummary | null;
  activePractice: ActivePractice | null;
  mistakeVault: MistakeEntry[];
  matchHistory: MatchHistoryItem[];
  totalDuels: number;
  winStreak?: number;
  lossStreak?: number;
  introSeen: boolean;
}