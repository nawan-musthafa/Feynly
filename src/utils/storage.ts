import type { UserState } from '../types/feynly';
import { getTodayKey } from './elo';

const KEY = 'feynly:user:v3';

const DEFAULT_STATE: UserState = {
  version: 3,
  handle: null,
  elo: 1000,
  placementMatches: 0,
  xp: 0,
  streak: { current: 0, lastPlayedDate: '' },
  lastLoginDate: '',
  audioMuted: false,
  activeDuel: null,
  lastDuel: null,
  activePractice: null,
  mistakeVault: [],
  matchHistory: [],
  totalDuels: 0,
  winStreak: 0,
  lossStreak: 0,
  introSeen: false,
};

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<UserState>;
    if (parsed.version !== 3) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

export function getDailyLoginXp(state: UserState): number {
  const today = getTodayKey();
  if (state.lastLoginDate === today) return 0;
  return 5; // XP_REWARDS.DAILY_LOGIN
}
