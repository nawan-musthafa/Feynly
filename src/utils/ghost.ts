import type { GhostOpponent, Question } from '../types/feynly';
import { getQuestionTimeSec, getTier, scoreAnswer } from './elo';

const NAMES = ['Aarav', 'Ishita', 'Kabir', 'Sneha', 'Arjun', 'Meera', 'Rohan', 'Diya', 'Vivaan', 'Ananya', 'Nikhil', 'Fathima', 'Aditya', 'Riya'];

const STYLES = [
  { label: 'Fast and aggressive', speed: 0.75, accuracy: -70 },
  { label: 'Calm and steady', speed: 1, accuracy: 0 },
  { label: 'Slow but careful', speed: 1.25, accuracy: 70 },
];

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** Bell-shaped noise, roughly -1.5..1.5 */
const noise = () => Math.random() + Math.random() + Math.random() - 1.5;

export function createGhostOpponent(questions: Question[], userElo: number): GhostOpponent {
  const elo = Math.round(clamp(userElo + noise() * 90, 500, 2600));
  const style = STYLES[Math.floor(Math.random() * STYLES.length)];
  const handle = `${NAMES[Math.floor(Math.random() * NAMES.length)]}${Math.floor(10 + Math.random() * 89)}`;
  // 0 = beginner, 1 = top of the ladder
  const skill = clamp((elo - 600) / 1800, 0, 1);
  let momentum = 0;

  const answers = questions.map((q) => {
    const form = elo + style.accuracy + momentum + noise() * 80;
    const pCorrect = clamp(1 / (1 + Math.pow(10, (q.difficulty_rating - form) / 400)), 0.08, 0.96);
    const skips = Math.random() < 0.1 * (1 - skill) && q.difficulty === 'Hard';
    const correct = !skips && Math.random() < pCorrect;

    const pace = getQuestionTimeSec(q.difficulty);
    const stretch = clamp(1 + (q.difficulty_rating - elo) / 900, 0.6, 1.5);
    const reading = Math.min(20, 4 + q.question_latex.length / 18) * (1.2 - skill * 0.5);
    let time = reading + pace * (0.62 - skill * 0.32) * style.speed * stretch * (1 + noise() * 0.25);
    // Weak players rush a guess when lost; strong ones keep checking
    if (!correct && !skips) time *= Math.random() < 0.6 - skill * 0.4 ? 0.55 : 1.3;
    time = Math.round(clamp(time, 8, pace * 1.3));

    momentum = correct ? Math.min(60, momentum + 25) : -30;

    if (q.type === 'numerical_integer') {
      const value = Number(q.answer);
      return scoreAnswer(q, null, time, skips ? null : correct ? value : value + 1 + Math.floor(Math.random() * 3));
    }
    const wrong = [0, 1, 2, 3].filter((i) => i !== Number(q.answer));
    const pick = skips ? null : correct ? Number(q.answer) : wrong[Math.floor(Math.random() * wrong.length)];
    return scoreAnswer(q, pick, time);
  });

  return {
    handle,
    elo,
    style: style.label,
    tier: getTier(elo).name,
    answers,
    marks: answers.reduce((s, a) => s + a.marksDelta, 0),
    wrong: answers.filter((a) => a.outcome === 'incorrect').length,
    totalTime: +answers.reduce((s, a) => s + a.timeTakenSec, 0).toFixed(2),
    thinkTimes: answers.map((a) => a.timeTakenSec),
  };
}
