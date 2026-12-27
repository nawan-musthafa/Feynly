import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogoIntro } from './components/LogoIntro';
import { Header } from './components/Header';
import { Drawer } from './components/Drawer';
import { Sidebar } from './components/Sidebar';
import { Lobby } from './components/Lobby';
import { SubjectPicker } from './components/SubjectPicker';
import { MatchmakingOverlay } from './components/MatchmakingOverlay';
import { DuelArena } from './components/DuelArena';
import { PostMatchReview } from './components/PostMatchReview';
import { ChapterBrowser } from './components/ChapterBrowser';
import { ChapterPractice } from './components/ChapterPractice';
import { MistakeVault } from './components/MistakeVault';
import { ProfileView } from './components/ProfileView';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { EloHierarchy } from './components/EloHierarchy';
import { SyllabusView } from './components/SyllabusView';
import { FocusHeader } from './components/FocusHeader';
import { QuizExitModal } from './components/QuizExitModal';
import { getQuestionById, getQuestionsBySubject, QUESTIONS } from './data/questions';
import { loadUserState, saveUserState } from './utils/storage';
import {
  buildPlayerState,
  calculateDuelEloUpdate,
  computeDuelTimeSec,
  determineWinner,
  getTier,
  getTodayKey,
  scoreAnswer,
  subjectIdToKey,
  subjectLabel,
  pickQuestionsByElo,
} from './utils/elo';
import { createGhostOpponent } from './utils/ghost';
import { computeCombatEffect, applyCombatToHp } from './utils/duelCombat';
import { GHOST_ELO_MULTIPLIER, MAX_HP } from './utils/config';
import { setAudioMuted, vibrate, startMenuMusic, stopMenuMusic, ensureAudioUnlocked, playHit, playRecoil, playHeal, playKO } from './utils/audio';
import { XP_REWARDS, getLevelProgress } from './utils/levels';
import type {
  ActiveDuel,
  ActivePractice,
  DuelAnswer,
  DuelSummary,
  MistakeEntry,
  Question,
  Route,
  SubjectId,
  UserState,
} from './types/feynly';

const EASE = [0.16, 1, 0.3, 1] as const;

const VALID_ROUTES: Route[] = [
  'intro', 'hub', 'ranked-subject', 'duel', 'review',
  'levelup-subject', 'levelup-chapters', 'levelup-practice',
  'vault', 'profile', 'syllabus',
];

function routeFromHash(): { route: Route; params: string[] } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  const route = parts[0] || 'intro';
  return { route: (VALID_ROUTES.includes(route as Route) ? route : 'intro') as Route, params: parts.slice(1) };
}

function navigate(r: Route, params: string[] = []) {
  window.location.hash = `#/${r}${params.length ? '/' + params.join('/') : ''}`;
}

const MENU_ROUTES: Route[] = ['hub', 'vault', 'profile', 'syllabus', 'ranked-subject', 'levelup-subject', 'levelup-chapters'];

export default function App() {
  // ── Theme management ──
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    return (localStorage.getItem('feynly:theme') as 'light' | 'dark') || 'light';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('feynly:theme', theme); } catch {}
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [route, setRoute] = useState<Route>(() => routeFromHash().route);
  const [, setRouteParams] = useState<string[]>(() => routeFromHash().params);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [matchmaking, setMatchmaking] = useState<{ subject: SubjectId } | null>(null);
  const [levelUpSubject, setLevelUpSubject] = useState<SubjectId | null>(null);
  const [levelUpInfo, setLevelUpInfo] = useState<{ level: number; xp: number } | null>(null);
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const pendingExitRef = useRef<(() => void) | null>(null);
  const allowQuizExitRef = useRef(false);
  const routeRef = useRef(route);
  routeRef.current = route;
  const stateRef = useRef(state);
  stateRef.current = state;

  const isQuizRoute = (route === 'duel' && !!state.activeDuel) || (route === 'levelup-practice' && !!state.activePractice);
  const isQuizRef = useRef(isQuizRoute);
  isQuizRef.current = isQuizRoute;

  useEffect(() => { saveUserState(state); }, [state]);
  useEffect(() => { setAudioMuted(state.audioMuted); }, [state.audioMuted]);

  // Close hierarchy when navigating to another section
  useEffect(() => {
    setShowHierarchy(false);
  }, [route]);

  // Daily login XP
  useEffect(() => {
    const today = getTodayKey();
    if (state.lastLoginDate !== today) {
      setState((prev) => ({
        ...prev,
        xp: prev.xp + XP_REWARDS.DAILY_LOGIN,
        lastLoginDate: today,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Level detection
  const lastLevelRef = useRef(getLevelProgress(loadUserState().xp).level);
  useEffect(() => {
    const newLevel = getLevelProgress(state.xp).level;
    if (newLevel > lastLevelRef.current) {
      lastLevelRef.current = newLevel;
      setLevelUpInfo({ level: newLevel, xp: state.xp });
    }
  }, [state.xp]);

  // Menu music
  useEffect(() => {
    if (matchmaking) {
      stopMenuMusic();
      return;
    }
    if (isQuizRoute) {
      stopMenuMusic();
      return;
    }
    if (MENU_ROUTES.includes(route) && !state.audioMuted) {
      startMenuMusic();
    } else {
      stopMenuMusic();
    }
    return () => { stopMenuMusic(); };
  }, [route, state.audioMuted, matchmaking, isQuizRoute]);

  // Unlock audio on first interaction
  useEffect(() => {
    const unlock = () => {
      ensureAudioUnlocked();
      if (!stateRef.current.audioMuted && !isQuizRef.current && MENU_ROUTES.includes(routeRef.current)) {
        startMenuMusic();
      }
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Hash routing with quiz-exit guard
  useEffect(() => {
    const onHash = () => {
      const { route: next, params } = routeFromHash();
      if (isQuizRef.current && !allowQuizExitRef.current && next !== routeRef.current) {
        // restore current URL without adding history entry
        history.replaceState(null, '', `${window.location.pathname}#/${routeRef.current}`);
        setExitModalOpen(true);
        return;
      }
      if (next === 'duel' && !stateRef.current.activeDuel) { navigate('hub'); return; }
      if (next === 'review' && !stateRef.current.lastDuel) { navigate('hub'); return; }
      setRoute(next);
      setRouteParams(params);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Browser refresh/close guard during quiz
  useEffect(() => {
    if (!isQuizRoute) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isQuizRoute]);

  const requestExit = (action: () => void) => {
    if (!isQuizRef.current) { action(); return; }
    pendingExitRef.current = action;
    setExitModalOpen(true);
  };

  const confirmExit = () => {
    setExitModalOpen(false);
    allowQuizExitRef.current = true;
    const action = pendingExitRef.current;
    pendingExitRef.current = null;
    if (action) action();
    window.setTimeout(() => { allowQuizExitRef.current = false; }, 500);
  };

  const cancelExit = () => {
    setExitModalOpen(false);
    pendingExitRef.current = null;
  };

  const handleIntroComplete = useCallback(() => {
    setState((prev) => ({ ...prev, introSeen: true }));
    navigate('hub');
  }, []);

  const handleReset = () => {
    try { localStorage.removeItem('feynly:user:v3'); } catch {}
    window.location.hash = '#/hub';
    window.location.reload();
  };

  // ─── Ranked ───
  const handlePickRankedSubject = (subject: SubjectId) => setMatchmaking({ subject });

  const handleGhostFound = () => {
    if (!matchmaking) return;
    const { subject } = matchmaking;
    const pool = getQuestionsBySubject(subject);
    const picked = pickQuestionsByElo(pool, state.elo, 5);
    if (picked.length === 0) { setMatchmaking(null); return; }
    const totalTimeSec = computeDuelTimeSec(picked);
    const ghost = createGhostOpponent(picked, state.elo);
    const active: ActiveDuel = {
      id: `duel_${Date.now()}`, subject,
      questionIds: picked.map((q) => q.id),
      totalTimeSec, startedAt: Date.now(), currentIndex: 0, remainingSec: totalTimeSec,
      player: { answers: [], marks: 0, wrong: 0, totalTime: 0 },
      ghost, questionStartAt: Date.now(), lockedCurrent: false, selectedOption: null, numericInput: '',
      playerHp: MAX_HP,
      ghostHp: MAX_HP,
    };
    setState((prev) => ({ ...prev, activeDuel: active }));
    setMatchmaking(null);
    navigate('duel');
  };

  const handleSelectOption = (idx: number) => setState((prev) => (prev.activeDuel ? { ...prev, activeDuel: { ...prev.activeDuel, selectedOption: idx } } : prev));
  const handleNumericChange = (val: string) => setState((prev) => (prev.activeDuel ? { ...prev, activeDuel: { ...prev.activeDuel, numericInput: val } } : prev));
  const handleTick = useCallback((remainingSec: number) => setState((prev) => (prev.activeDuel ? { ...prev, activeDuel: { ...prev.activeDuel, remainingSec } } : prev)), []);

  const handleLockAnswer = (selectedIdx: number | null, numericVal?: number | null) => {
    const duel = state.activeDuel;
    if (!duel) return;
    const q = getQuestionById(duel.questionIds[duel.currentIndex]);
    if (!q) return;
    const timeTaken = Math.max(1, Math.round((Date.now() - duel.questionStartAt) / 1000));
    const ans = scoreAnswer(q, selectedIdx, timeTaken, numericVal);

    const playerCombat = computeCombatEffect(ans.outcome, timeTaken, q.avgSolveTimeSec, q.difficulty);
    const ghostAns = duel.ghost.answers[duel.currentIndex];
    const ghostCombat = ghostAns
      ? computeCombatEffect(ghostAns.outcome, ghostAns.timeTakenSec, q.avgSolveTimeSec, q.difficulty)
      : { damageDealt: 0, selfRecoil: 0, lifesteal: 0, timingTier: 'timeout' as const, ratio: 999 };

    const newPlayerHp = applyCombatToHp(duel.playerHp ?? MAX_HP, playerCombat.selfRecoil, ghostCombat.damageDealt, playerCombat.lifesteal, MAX_HP);
    const newGhostHp = applyCombatToHp(duel.ghostHp ?? MAX_HP, ghostCombat.selfRecoil, playerCombat.damageDealt, ghostCombat.lifesteal, MAX_HP);

    const enhancedAns: DuelAnswer = {
      ...ans,
      damageDealt: playerCombat.damageDealt,
      selfRecoil: playerCombat.selfRecoil,
      lifesteal: playerCombat.lifesteal,
      damageTaken: ghostCombat.damageDealt,
    };

    const playerState = buildPlayerState([...duel.player.answers, enhancedAns]);

    if (playerCombat.damageDealt > 0) playHit();
    if (playerCombat.selfRecoil > 0 || ghostCombat.damageDealt > 0) playRecoil();
    if (playerCombat.lifesteal > 0) playHeal();

    setState((prev) => prev.activeDuel ? { ...prev, activeDuel: { ...prev.activeDuel, player: playerState, lockedCurrent: true, selectedOption: selectedIdx, playerHp: newPlayerHp, ghostHp: newGhostHp } } : prev);
  };

  const handleNextQuestion = () => {
    const duel = state.activeDuel;
    if (!duel) return;
    const hp = duel.playerHp ?? MAX_HP;
    const ghostHp = duel.ghostHp ?? MAX_HP;
    const isLast = duel.currentIndex + 1 >= duel.questionIds.length;
    const isKO = hp <= 0 || ghostHp <= 0;
    if (!isLast && !isKO) {
      setState((prev) => prev.activeDuel ? { ...prev, activeDuel: { ...prev.activeDuel, currentIndex: prev.activeDuel.currentIndex + 1, questionStartAt: Date.now(), lockedCurrent: false, selectedOption: null, numericInput: '' } } : prev);
    } else {
      finalizeDuel();
    }
  };

  const finalizeDuel = () => {
    const duel = state.activeDuel;
    if (!duel) return;
    const questions = duel.questionIds.map((id) => getQuestionById(id)).filter((q): q is Question => Boolean(q));
    const answers: DuelAnswer[] = questions.map((q, i) => duel.player.answers[i] ?? { questionId: q.id, selectedIndex: null, outcome: 'unanswered', timeTakenSec: 0, marksDelta: 0 });
    const player = buildPlayerState(answers);
    const outcome = determineWinner(player, duel.ghost);
    const eloBefore = state.elo;
    const eloUpdate = calculateDuelEloUpdate(eloBefore, duel.ghost.elo, state.placementMatches, outcome, { winStreakBefore: state.winStreak ?? 0, lossStreakBefore: state.lossStreak ?? 0 });
    const tierBefore = getTier(eloBefore).name;
    const tierAfter = getTier(eloUpdate.eloAfter).name;
    const xpGained = outcome.isDraw ? XP_REWARDS.DUEL_DRAW : outcome.playerWon ? XP_REWARDS.DUEL_WIN : XP_REWARDS.DUEL_LOSS;
    vibrate([25, 50, 25]);
    const wrongQuestions = questions.filter((_, i) => answers[i]?.outcome === 'incorrect');
    const correctQuestions = questions.filter((_, i) => answers[i]?.outcome === 'correct');
    const today = getTodayKey();
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const wasYesterday = state.streak.lastPlayedDate === yesterday.toISOString().slice(0, 10);

    const summary: DuelSummary = {
      id: duel.id, subject: duel.subject, questionIds: duel.questionIds, player, ghost: duel.ghost,
      isDraw: outcome.isDraw, playerWon: outcome.playerWon, tieBreakerReason: outcome.label,
      eloBefore, eloAfter: eloUpdate.eloAfter, eloDelta: eloUpdate.eloDelta,
      tierBefore, tierAfter, xpGained, completedAt: Date.now(),
    };

    setState((prev) => {
      const updatedVault = prev.mistakeVault.map((v) => ({ ...v }));
      for (const cq of correctQuestions) {
        const existing = updatedVault.find((v) => v.questionId === cq.id);
        if (existing) { existing.attempts += 1; existing.cleared = true; }
      }
      for (const q of wrongQuestions) {
        const existing = updatedVault.find((v) => v.questionId === q.id);
        if (existing) { existing.wrongCount += 1; existing.attempts += 1; existing.cleared = false; existing.lastWrongAt = Date.now(); }
        else { updatedVault.push({ questionId: q.id, wrongCount: 1, attempts: 1, cleared: false, lastWrongAt: Date.now(), subject: q.subject, chapter: q.chapter }); }
      }
      return {
        ...prev,
        elo: eloUpdate.eloAfter,
        placementMatches: prev.placementMatches + 1,
        xp: prev.xp + xpGained,
        streak: {
          current: prev.streak.lastPlayedDate !== today ? (wasYesterday || !prev.streak.lastPlayedDate ? prev.streak.current + 1 : 1) : prev.streak.current,
          lastPlayedDate: today,
        },
        activeDuel: null,
        lastDuel: summary,
        mistakeVault: updatedVault,
        matchHistory: [
          { id: duel.id, subject: duel.subject, opponent: duel.ghost.handle, playerMarks: player.marks, opponentMarks: duel.ghost.marks, outcome: (outcome.isDraw ? 'draw' : outcome.playerWon ? 'win' : 'loss') as 'win' | 'loss' | 'draw', eloDelta: eloUpdate.eloDelta, completedAt: Date.now() },
          ...prev.matchHistory,
        ].slice(0, 50),
        totalDuels: prev.totalDuels + 1,
        winStreak: outcome.playerWon ? (prev.winStreak ?? 0) + 1 : 0,
        lossStreak: !outcome.playerWon && !outcome.isDraw ? (prev.lossStreak ?? 0) + 1 : 0,
      };
    });
    allowQuizExitRef.current = true;
    navigate('review');
    window.setTimeout(() => { allowQuizExitRef.current = false; }, 500);
  };


  const handleDuelForfeit = () => {
    const duel = state.activeDuel;
    if (!duel) {
      navigate('hub');
      return;
    }
    // Treat forfeit as a loss (Elo penalty applies)
    const outcome = { playerWon: false, isDraw: false, reason: 'forfeit' as const, label: 'Forfeit' };
    const eloUpdate = calculateDuelEloUpdate(
      state.elo,
      duel.ghost.elo,
      state.placementMatches,
      outcome,
      { winStreakBefore: state.winStreak ?? 0, lossStreakBefore: state.lossStreak ?? 0 }
    );
    const xpGained = XP_REWARDS.DUEL_LOSS;

    const wrongQuestions = duel.player.answers
      .map((a, i) => ({ a, q: getQuestionById(duel.questionIds[i]) }))
      .filter(x => x.a.outcome === 'incorrect' && x.q)
      .map(x => x.q!);

    setState(prev => {
      const updatedVault = prev.mistakeVault.map(v => ({ ...v }));
      for (const q of wrongQuestions) {
        const existing = updatedVault.find(v => v.questionId === q.id);
        if (existing) { existing.wrongCount += 1; existing.attempts += 1; existing.lastWrongAt = Date.now(); }
        else { updatedVault.push({ questionId: q.id, wrongCount: 1, attempts: 1, cleared: false, lastWrongAt: Date.now(), subject: q.subject, chapter: q.chapter }); }
      }
      return {
        ...prev,
        elo: eloUpdate.eloAfter,
        placementMatches: prev.placementMatches + 1,
        xp: prev.xp + xpGained,
        activeDuel: null,
        mistakeVault: updatedVault,
        matchHistory: [
          {
            id: duel.id,
            subject: duel.subject,
            opponent: duel.ghost.handle,
            playerMarks: duel.player.marks,
            opponentMarks: duel.ghost.marks,
            outcome: 'loss' as const,
            eloDelta: eloUpdate.eloDelta,
            completedAt: Date.now(),
          },
          ...prev.matchHistory,
        ].slice(0, 50),
        totalDuels: prev.totalDuels + 1,
        winStreak: 0,
        lossStreak: (prev.lossStreak ?? 0) + 1,
      };
    });
    allowQuizExitRef.current = true;
    navigate('hub');
    window.setTimeout(() => { allowQuizExitRef.current = false; }, 500);
  };

  const handleRematch = () => {
    const duel = state.lastDuel;
    if (!duel) return;
    setMatchmaking({ subject: duel.subject });
    navigate('hub');
  };

  // ─── Level Up ───
  const handlePickLevelUpSubject = (subject: SubjectId) => { setLevelUpSubject(subject); navigate('levelup-chapters'); };

  const handlePickChapter = (chapter: string) => {
    if (!levelUpSubject) return;
    const questions = QUESTIONS.filter((q) => q.subject === subjectIdToKey(levelUpSubject) && q.chapter === chapter);
    const active: ActivePractice = { chapter, subject: levelUpSubject, questionIds: questions.map((q) => q.id), currentIndex: 0, answers: [], xpEarned: 0 };
    setState((prev) => ({ ...prev, activePractice: active }));
    navigate('levelup-practice');
  };

  const handlePracticeAnswer = (answer: DuelAnswer) => {
    setState((prev) => {
      if (!prev.activePractice) return prev;
      const xpDelta = answer.outcome === 'correct' ? XP_REWARDS.PRACTICE_CORRECT : XP_REWARDS.PRACTICE_WRONG;
      return { ...prev, xp: prev.xp + xpDelta, activePractice: { ...prev.activePractice, answers: [...prev.activePractice.answers, answer], xpEarned: prev.activePractice.xpEarned + xpDelta } };
    });
  };

  const handlePracticeNext = () => {
    const practice = state.activePractice;
    if (!practice) return;
    if (practice.currentIndex + 1 < practice.questionIds.length) {
      setState((prev) => prev.activePractice ? { ...prev, activePractice: { ...prev.activePractice, currentIndex: prev.activePractice.currentIndex + 1 } } : prev);
    } else {
      const today = getTodayKey();
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
      const wasYesterday = state.streak.lastPlayedDate === yesterday.toISOString().slice(0, 10);
      const isSingleDrill = practice.questionIds.length === 1;
      setState((prev) => ({ ...prev, activePractice: null, streak: { current: prev.streak.lastPlayedDate !== today ? (wasYesterday || !prev.streak.lastPlayedDate ? prev.streak.current + 1 : 1) : prev.streak.current, lastPlayedDate: today } }));
      allowQuizExitRef.current = true;
      navigate(isSingleDrill ? 'vault' : 'levelup-chapters');
      window.setTimeout(() => { allowQuizExitRef.current = false; }, 500);
    }
  };

  const handlePracticeExit = () => {
    const isSingleDrill = (stateRef.current.activePractice?.questionIds.length ?? 0) === 1;
    requestExit(() => {
      setState((prev) => ({ ...prev, activePractice: null }));
      navigate(isSingleDrill ? 'vault' : 'hub');
    });
  };

  const activeQuestions = useMemo(() => state.activeDuel ? state.activeDuel.questionIds.map(getQuestionById).filter((q): q is Question => Boolean(q)) : [], [state.activeDuel]);
  const activePracticeQuestions = useMemo(() => state.activePractice ? state.activePractice.questionIds.map(getQuestionById).filter((q): q is Question => Boolean(q)) : [], [state.activePractice]);
  const clearedChapters = useMemo(() => { const s = new Set<string>(); for (const e of state.mistakeVault) if (e.cleared) s.add(e.chapter); return s; }, [state.mistakeVault]);
  const levelUpQuestions = useMemo(() => levelUpSubject ? QUESTIONS.filter((q) => q.subject === subjectIdToKey(levelUpSubject)) : QUESTIONS, [levelUpSubject]);
  const rankSubjectLabel = matchmaking ? subjectLabel(matchmaking.subject) : '';

  // ─── Focus mode render (only quiz + Elo + Level) ───
  if (isQuizRoute) {
    return (
      <div className="min-h-screen bg-canvas text-ink">
        <FocusHeader elo={state.elo} placementMatches={state.placementMatches} xp={state.xp} />
        <AnimatePresence mode="wait">
          {route === 'duel' && state.activeDuel && activeQuestions.length > 0 && (
            <motion.div key="duel" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
              <DuelArena
                duel={state.activeDuel}
                questions={activeQuestions}
                onSelectOption={handleSelectOption}
                onNumericChange={handleNumericChange}
                onLockAnswer={handleLockAnswer}
                onNextQuestion={handleNextQuestion}
                onTick={handleTick}
                onExit={() => requestExit(() => handleDuelForfeit())}
              />
            </motion.div>
          )}
          {route === 'levelup-practice' && state.activePractice && activePracticeQuestions.length > 0 && (
            <motion.div key="practice" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
              <ChapterPractice
                practice={state.activePractice}
                questions={activePracticeQuestions}
                onAnswer={handlePracticeAnswer}
                onNext={handlePracticeNext}
                onExit={handlePracticeExit}
              />
            </motion.div>
          )}
        </AnimatePresence>
        <QuizExitModal
          open={exitModalOpen}
          title={route === 'duel' ? 'Duel in progress' : 'Practice in progress'}
          subtitle="You’re in the middle of a quiz. If you leave now, this round’s answers will be lost and your Elo/level will not include them."
          onCancel={cancelExit}
          onConfirm={confirmExit}
        />
      </div>
    );
  }

  // ─── Normal mode render ───
  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="orb-1 absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-200/30 blur-2xl" />
        <div className="orb-2 absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-emerald-200/25 blur-2xl" />
        <div className="orb-3 absolute right-1/4 top-1/3 h-80 w-80 rounded-full bg-pink-200/20 blur-2xl" />
      </div>

      {/* Fixed desktop sidebar */}
      <Sidebar
        state={state}
        activeRoute={route}
        onNavigate={(r) => navigate(r)}
        onToggleMute={() => setState((p) => ({ ...p, audioMuted: !p.audioMuted }))}
        onOpenHierarchy={() => setShowHierarchy(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Main column with left padding for fixed sidebar */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col md:pl-64">
        {/* Mobile header */}
        <div className="md:hidden">
          <Header onOpenDrawer={() => setDrawerOpen(true)} />
        </div>

        <AnimatePresence mode="wait">
          {route === 'intro' && <LogoIntro key="intro" onComplete={handleIntroComplete} />}

          {route !== 'intro' && (
            <motion.div key="shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="flex-1">
              <Drawer
                open={drawerOpen}
                audioMuted={state.audioMuted}
                handle={state.handle}
                elo={state.elo}
                placementMatches={state.placementMatches}
                xp={state.xp}
                streak={state.streak.current}
                onClose={() => setDrawerOpen(false)}
                onNavigate={(to) => navigate(to as Route)}
                onToggleMute={() => setState((prev) => ({ ...prev, audioMuted: !prev.audioMuted }))}
                onReset={handleReset}
                onOpenHierarchy={() => { setDrawerOpen(false); setShowHierarchy(true); }}
                theme={theme}
                onToggleTheme={toggleTheme}
              />

              {matchmaking && (
                <MatchmakingOverlay
                  subjectLabel={rankSubjectLabel}
                  playerElo={state.elo}
                  onCancel={() => setMatchmaking(null)}
                  onFoundGhost={handleGhostFound}
                />
              )}
              {levelUpInfo && <LevelUpOverlay level={levelUpInfo.level} xp={levelUpInfo.xp} onDone={() => setLevelUpInfo(null)} />}
              {showHierarchy && <EloHierarchy currentElo={state.elo} onClose={() => setShowHierarchy(false)} />}

              <AnimatePresence mode="wait">
                {route === 'hub' && (
                  <motion.div key="hub" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <Lobby
                      state={state}
                      onPlayRanked={() => navigate('ranked-subject')}
                      onPlayLevelUp={() => navigate('levelup-subject')}
                      onOpenVault={() => navigate('vault')}
                      onOpenProfile={() => navigate('profile')}
                      onPickSubject={handlePickRankedSubject}
                      onOpenHierarchy={() => setShowHierarchy(true)}
                      onOpenSyllabus={() => navigate('syllabus')}
                    />
                  </motion.div>
                )}
                {route === 'ranked-subject' && (
                  <motion.div key="ranked-subject" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <SubjectPicker mode="ranked" onBack={() => navigate('hub')} onPick={handlePickRankedSubject} />
                  </motion.div>
                )}
                {route === 'review' && state.lastDuel && (
                  <motion.div key="review" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <PostMatchReview
                      summary={state.lastDuel}
                      questions={state.lastDuel.questionIds.map(getQuestionById).filter((q): q is Question => Boolean(q))}
                      onRematch={handleRematch}
                      onReturnLobby={() => navigate('hub')}
                    />
                  </motion.div>
                )}
                {route === 'levelup-subject' && (
                  <motion.div key="levelup-subject" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <SubjectPicker mode="levelup" onBack={() => navigate('hub')} onPick={handlePickLevelUpSubject} />
                  </motion.div>
                )}
                {route === 'levelup-chapters' && levelUpSubject && (
                  <motion.div key="levelup-chapters" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <ChapterBrowser
                      subject={levelUpSubject}
                      questions={levelUpQuestions}
                      clearedChapters={clearedChapters}
                      onBack={() => navigate('levelup-subject')}
                      onPickChapter={handlePickChapter}
                    />
                  </motion.div>
                )}
                {route === 'syllabus' && (
                  <motion.div key="syllabus" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <SyllabusView state={state} onBack={() => navigate('hub')} />
                  </motion.div>
                )}
                {route === 'vault' && (
                  <motion.div key="vault" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <MistakeVault
                      entries={state.mistakeVault}
                      questions={QUESTIONS}
                      onBack={() => navigate('hub')}
                      onDrillQuestion={(q) => {
                        const subjectId = q.subject === 'Physics' ? 'physics' : q.subject === 'Chemistry' ? 'chemistry' : 'mathematics';
                        const activePractice: ActivePractice = { chapter: q.chapter, subject: subjectId, questionIds: [q.id], currentIndex: 0, answers: [], xpEarned: 0 };
                        setState((prev) => ({ ...prev, activePractice }));
                        navigate('levelup-practice');
                      }}
                    />
                  </motion.div>
                )}
                {route === 'profile' && (
                  <motion.div key="profile" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                    <ProfileView state={state} onBack={() => navigate('hub')} onOpenHierarchy={() => setShowHierarchy(true)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
