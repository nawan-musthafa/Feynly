let ctx: AudioContext | null = null;
let muted = false;

interface MusicState {
  masterGain: GainNode;
  interval: number;
  active: boolean;
  step: number;
}
let musicState: MusicState | null = null;

interface MatchmakingMusicState {
  masterGain: GainNode;
  nodes: AudioScheduledSourceNode[];
  intervals: number[];
  active: boolean;
}
let matchmakingState: MatchmakingMusicState | null = null;

// ─── Your own files in public/audio/ (synth fallback if a file is missing) ───
const loops: Partial<Record<'menu' | 'ranked', HTMLAudioElement>> = {};
const VOLUME = { menu: 0.25, ranked: 0.14 };

function sfx(name: string, fallback: () => void, volume = 0.45) {
  if (muted || typeof Audio === 'undefined') return;
  const a = new Audio(`/audio/${name}.mp3`);
  a.volume = volume;
  a.play().catch(fallback);
}

function startLoop(name: 'menu' | 'ranked', fallback?: () => void) {
  if (muted || loops[name]) return;
  const el = new Audio(`/audio/${name}.mp3`);
  el.loop = true;
  el.volume = VOLUME[name];
  loops[name] = el;
  el.play().catch((e: DOMException) => {
    if (loops[name] !== el) return;
    if (e.name === 'NotAllowedError') delete loops[name]; // retried on next tap
    else fallback?.();
  });
}

function stopLoop(name: 'menu' | 'ranked') {
  loops[name]?.pause();
  delete loops[name];
}

export const startRankedMusic = () => startLoop('ranked');
export const stopRankedMusic = () => stopLoop('ranked');
export const startMenuMusic = () => startLoop('menu', startSynthMenu);
export function stopMenuMusic() { stopLoop('menu'); stopSynthMenu(); }
export const playIntro = () => sfx('intro', () => [523.25, 783.99, 1046.5, 1568].forEach((f, i) => tone(f, 0.7, 'sine', 0.05, i * 0.16)), 0.7);

export function setAudioMuted(v: boolean) {
  muted = v;
  if (v) { stopLoop('menu'); stopLoop('ranked'); }
  if (musicState && ctx) {
    try { musicState.masterGain.gain.linearRampToValueAtTime(v ? 0 : 0.22, ctx.currentTime + 0.2); } catch {}
  }
  if (matchmakingState && ctx) {
    try { matchmakingState.masterGain.gain.linearRampToValueAtTime(v ? 0 : 0.35, ctx.currentTime + 0.2); } catch {}
  }
}
export function isAudioMuted() { return muted; }

function getCtx(): AudioContext | null {
  if (muted) return null;
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function ensureAudioUnlocked() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function tone(freq: number, duration: number, type: OscillatorType = 'sine', gainPeak = 0.06, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playSelectClick() { tone(520, 0.045, 'triangle', 0.05); }
export function playLockThud() { sfx('lock', () => { tone(140, 0.09, 'sine', 0.08); tone(220, 0.05, 'triangle', 0.03, 0.01); }); }
export function playTimerTick() { tone(880, 0.025, 'square', 0.02); }
export function playRankUp() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.09)); }
export function playLossTone() { tone(220, 0.28, 'sine', 0.07); tone(164.8, 0.32, 'sine', 0.05, 0.1); }
export function playCorrect() { sfx('correct', () => { tone(880, 0.12, 'triangle', 0.08); tone(1174.66, 0.18, 'triangle', 0.06, 0.06); }); }
export function playWrong() { sfx('wrong', () => { tone(160, 0.18, 'sawtooth', 0.04); tone(120, 0.25, 'sine', 0.05, 0.04); }); }
export function playVictoryFanfare() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.28, 'triangle', 0.07, i * 0.09)); tone(1568, 0.5, 'triangle', 0.08, 0.5); }
export function playLevelUp() { [659.25, 783.99, 1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, 0.32, 'triangle', 0.075, i * 0.075)); }
export function playMatchFound() {
  const c = getCtx();
  if (!c) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, i * 0.08));
  const noise = c.createBufferSource();
  const buffer = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length / 3));
  noise.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(4000, c.currentTime);
  const g = c.createGain();
  g.gain.setValueAtTime(0.18, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.5);
  noise.connect(filter).connect(g).connect(c.destination);
  noise.start(c.currentTime);
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(pattern); } catch {}
  }
}

// ─── Uplifting light menu music ───
const MENU_CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88],   // Cmaj7
  [220.0, 261.63, 329.63, 392.0],    // Am7
  [174.61, 220.0, 261.63, 329.63],   // Fmaj7
  [196.0, 246.94, 293.66, 392.0],    // G6
];

function startSynthMenu() {
  if (muted) return;
  if (musicState?.active) return;
  ensureAudioUnlocked();
  const c = getCtx();
  if (!c) return;

  const masterGain = c.createGain();
  masterGain.gain.setValueAtTime(0, c.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.22, c.currentTime + 1.2);
  masterGain.connect(c.destination);

  let step = 0;
  const playStep = () => {
    const chordIdx = Math.floor(step / 8) % MENU_CHORDS.length;
    const chord = MENU_CHORDS[chordIdx];
    const noteIdx = step % 4;
    const octaveUp = step % 8 >= 4 ? 2 : 1;
    const freq = chord[noteIdx] * octaveUp;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.07, c.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.45);
    osc.connect(g).connect(masterGain);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.5);

    if (step % 8 === 0) {
      const bass = c.createOscillator();
      const bg = c.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(chord[0] / 2, c.currentTime);
      bg.gain.setValueAtTime(0, c.currentTime);
      bg.gain.linearRampToValueAtTime(0.06, c.currentTime + 0.05);
      bg.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2);
      bass.connect(bg).connect(masterGain);
      bass.start(c.currentTime);
      bass.stop(c.currentTime + 1.25);
    }
    step++;
  };

  playStep();
  const interval = window.setInterval(playStep, 360);
  musicState = { masterGain, interval, active: true, step };
}

function stopSynthMenu() {
  if (!musicState) return;
  window.clearInterval(musicState.interval);
  if (ctx) {
    try { musicState.masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.35); } catch {}
    window.setTimeout(() => { try { musicState?.masterGain.disconnect(); } catch {} }, 450);
  }
  musicState = null;
}

// ─── Suspenseful matchmaking music ───
export function startMatchmakingMusic() {
  if (muted) return;
  if (matchmakingState?.active) return;
  ensureAudioUnlocked();
  const c = getCtx();
  if (!c) return;

  const masterGain = c.createGain();
  masterGain.gain.setValueAtTime(0, c.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.35, c.currentTime + 0.7);
  masterGain.connect(c.destination);

  const nodes: AudioScheduledSourceNode[] = [];
  const intervals: number[] = [];

  const heartbeat = () => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(36, c.currentTime + 0.3);
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.55, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.55);
    osc.connect(g).connect(masterGain);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + 0.6);
  };
  heartbeat();
  intervals.push(window.setInterval(heartbeat, 1500));

  const drone1 = c.createOscillator();
  const drone2 = c.createOscillator();
  const droneGain = c.createGain();
  const droneFilter = c.createBiquadFilter();
  drone1.type = 'sawtooth';
  drone2.type = 'sawtooth';
  drone1.frequency.setValueAtTime(110, c.currentTime);
  drone2.frequency.setValueAtTime(110.8, c.currentTime);
  droneFilter.type = 'lowpass';
  droneFilter.frequency.setValueAtTime(380, c.currentTime);
  droneGain.gain.setValueAtTime(0, c.currentTime);
  droneGain.gain.linearRampToValueAtTime(0.09, c.currentTime + 1.2);
  drone1.connect(droneFilter);
  drone2.connect(droneFilter);
  droneFilter.connect(droneGain).connect(masterGain);
  drone1.start();
  drone2.start();
  nodes.push(drone1, drone2);

  const sweep = c.createOscillator();
  const sweepGain = c.createGain();
  const sweepFilter = c.createBiquadFilter();
  sweep.type = 'sawtooth';
  sweep.frequency.setValueAtTime(220, c.currentTime);
  sweep.frequency.exponentialRampToValueAtTime(880, c.currentTime + 5.5);
  sweepFilter.type = 'bandpass';
  sweepFilter.frequency.setValueAtTime(400, c.currentTime);
  sweepFilter.frequency.exponentialRampToValueAtTime(1400, c.currentTime + 5.5);
  sweepFilter.Q.setValueAtTime(4, c.currentTime);
  sweepGain.gain.setValueAtTime(0, c.currentTime);
  sweepGain.gain.linearRampToValueAtTime(0.13, c.currentTime + 1);
  sweep.connect(sweepFilter).connect(sweepGain).connect(masterGain);
  sweep.start();
  nodes.push(sweep);

  const tick = () => {
    const noise = c.createBufferSource();
    const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 0.05), c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.3;
    noise.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6000, c.currentTime);
    const g = c.createGain();
    g.gain.setValueAtTime(0.14, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
    noise.connect(filter).connect(g).connect(masterGain);
    noise.start(c.currentTime);
    noise.stop(c.currentTime + 0.06);
  };
  tick();
  intervals.push(window.setInterval(tick, 500));

  matchmakingState = { masterGain, nodes, intervals, active: true };
}

export function stopMatchmakingMusic() {
  if (!matchmakingState) return;
  const { masterGain, nodes, intervals } = matchmakingState;
  const c = ctx;
  if (c) {
    try { masterGain.gain.linearRampToValueAtTime(0, c.currentTime + 0.35); } catch {}
    window.setTimeout(() => {
      nodes.forEach((n) => { try { n.stop(); } catch {} });
      try { masterGain.disconnect(); } catch {}
    }, 400);
  }
  intervals.forEach((i) => window.clearInterval(i));
  matchmakingState = null;
}
// ─── Combat sounds ───
export function playHit() {
  // sharp thump — damage dealt
  tone(320, 0.06, 'square', 0.08);
  tone(180, 0.08, 'sine', 0.06, 0.02);
}

export function playRecoil() {
  // deeper, harsher — damage taken
  tone(160, 0.12, 'sawtooth', 0.07);
  tone(90, 0.16, 'sine', 0.06, 0.05);
}

export function playHeal() {
  // rising two-tone — lifesteal
  tone(660, 0.1, 'triangle', 0.06);
  tone(880, 0.12, 'triangle', 0.05, 0.08);
}

export function playKO() {
  // big impact
  tone(80, 0.4, 'sine', 0.14);
  tone(120, 0.25, 'square', 0.08, 0.05);
  tone(240, 0.18, 'triangle', 0.06, 0.1);
}
