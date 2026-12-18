import { Platform } from 'react-native';

type Osc = {
  type: string;
  frequency: { setValueAtTime: (v: number, t: number) => void };
  connect: (n: unknown) => unknown;
  start: (t: number) => void;
  stop: (t: number) => void;
};

type GainNodeLike = {
  gain: {
    setValueAtTime: (v: number, t: number) => void;
    exponentialRampToValueAtTime: (v: number, t: number) => void;
  };
  connect: (n: unknown) => unknown;
};

type AudioCtxLike = {
  currentTime: number;
  state: string;
  destination: unknown;
  resume: () => Promise<void> | void;
  createOscillator: () => Osc;
  createGain: () => GainNodeLike;
};

let ctx: AudioCtxLike | null = null;

function getCtx(): AudioCtxLike | null {
  if (Platform.OS !== 'web') return null;
  try {
    const g = globalThis as unknown as {
      AudioContext?: new () => AudioCtxLike;
      webkitAudioContext?: new () => AudioCtxLike;
    };
    const AC = g.AudioContext ?? g.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') {
      try {
        const p = ctx.resume();
        if (p) p.catch(() => undefined);
      } catch {
        return ctx;
      }
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  c: AudioCtxLike,
  freq: number,
  start: number,
  dur: number,
  type: string,
  gain: number,
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  g.gain.setValueAtTime(0.0001, c.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, c.currentTime + start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + dur + 0.03);
}

export function playCoinLand(index: number) {
  const c = getCtx();
  if (!c) return;
  const base = 1320 + index * 130;
  tone(c, base * 0.5, 0.002, 0.05, 'triangle', 0.03);
  tone(c, base, 0, 0.075, 'triangle', 0.055);
  tone(c, base * 1.48, 0.004, 0.16, 'sine', 0.042);
  tone(c, base * 2.71, 0.006, 0.115, 'sine', 0.028);
  tone(c, base * 4.08, 0.01, 0.062, 'sine', 0.014);
}

export function playCoinReward() {
  const c = getCtx();
  if (!c) return;
  tone(c, 1174.66, 0, 0.085, 'triangle', 0.06);
  tone(c, 1567.98, 0.055, 0.125, 'triangle', 0.065);
  tone(c, 2093, 0.095, 0.18, 'sine', 0.05);
  tone(c, 2793.83, 0.125, 0.28, 'sine', 0.04);
  tone(c, 4186.01, 0.16, 0.2, 'sine', 0.018);
  tone(c, 587.33, 0, 0.07, 'triangle', 0.028);
}

export function playDiamond() {
  const c = getCtx();
  if (!c) return;
  tone(c, 1568, 0, 0.12, 'sine', 0.075);
  tone(c, 2093, 0.05, 0.16, 'sine', 0.07);
  tone(c, 2637, 0.1, 0.22, 'triangle', 0.06);
  tone(c, 3520, 0.16, 0.28, 'sine', 0.045);
}

export function playCardSnap() {
  const c = getCtx();
  if (!c) return;
  tone(c, 520, 0, 0.055, 'triangle', 0.055);
  tone(c, 880, 0.018, 0.08, 'sine', 0.045);
}

export function playMarblePop() {
  const c = getCtx();
  if (!c) return;
  tone(c, 760, 0, 0.06, 'sine', 0.065);
  tone(c, 1180, 0.05, 0.09, 'triangle', 0.055);
  tone(c, 1620, 0.11, 0.14, 'sine', 0.035);
}

export function playGiftChime() {
  const c = getCtx();
  if (!c) return;
  tone(c, 1318.5, 0, 0.11, 'sine', 0.06);
  tone(c, 1661.2, 0.07, 0.14, 'sine', 0.055);
  tone(c, 2093, 0.15, 0.24, 'triangle', 0.05);
}

export function playDeal() {
  const c = getCtx();
  if (!c) return;
  tone(c, 620, 0, 0.035, 'triangle', 0.03);
  tone(c, 760, 0.045, 0.035, 'triangle', 0.032);
  tone(c, 680, 0.09, 0.035, 'triangle', 0.03);
  tone(c, 840, 0.135, 0.04, 'triangle', 0.034);
  tone(c, 1180, 0.16, 0.12, 'sine', 0.025);
}

export function playDealTick(index = 0) {
  const c = getCtx();
  if (!c) return;
  const base = 640 + (index % 5) * 58;
  tone(c, base, 0, 0.028, 'triangle', 0.04);
  tone(c, base * 1.92, 0.004, 0.022, 'sine', 0.02);
}

export function playSelect() {
  const c = getCtx();
  if (!c) return;
  tone(c, 980, 0, 0.04, 'sine', 0.04);
  tone(c, 1470, 0.012, 0.05, 'sine', 0.022);
}

export function playStep(index = 0, back = false) {
  const c = getCtx();
  if (!c) return;
  const base = back ? 400 - index * 10 : 500 + index * 22;
  tone(c, base, 0, 0.032, 'triangle', 0.04);
  tone(c, base * 2.02, 0.003, 0.018, 'sine', 0.016);
}

export function playLand() {
  const c = getCtx();
  if (!c) return;
  tone(c, 300, 0, 0.06, 'sine', 0.055);
  tone(c, 620, 0.02, 0.075, 'triangle', 0.036);
}

export function playEnter() {
  const c = getCtx();
  if (!c) return;
  tone(c, 520, 0, 0.055, 'triangle', 0.05);
  tone(c, 780, 0.05, 0.09, 'sine', 0.04);
  tone(c, 1170, 0.09, 0.09, 'sine', 0.024);
}

export function playCapture() {
  const c = getCtx();
  if (!c) return;
  tone(c, 190, 0, 0.16, 'sine', 0.085);
  tone(c, 130, 0.018, 0.22, 'triangle', 0.075);
  tone(c, 520, 0.04, 0.09, 'triangle', 0.05);
  tone(c, 390, 0.12, 0.12, 'triangle', 0.042);
  tone(c, 260, 0.2, 0.16, 'sine', 0.036);
}

export function playSwap() {
  const c = getCtx();
  if (!c) return;
  tone(c, 660, 0, 0.075, 'triangle', 0.045);
  tone(c, 880, 0.07, 0.08, 'triangle', 0.045);
  tone(c, 1320, 0.14, 0.13, 'sine', 0.034);
}

export function playSpecial() {
  const c = getCtx();
  if (!c) return;
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((f, i) => {
    tone(c, f, i * 0.055, 0.14, 'triangle', 0.045);
    tone(c, f * 2, i * 0.055 + 0.01, 0.1, 'sine', 0.02);
  });
}

export function playSafe() {
  const c = getCtx();
  if (!c) return;
  tone(c, 783.99, 0, 0.12, 'sine', 0.055);
  tone(c, 987.77, 0.06, 0.14, 'triangle', 0.05);
  tone(c, 1318.5, 0.12, 0.2, 'sine', 0.04);
}

export function playHome() {
  const c = getCtx();
  if (!c) return;
  const notes = [659.25, 830.61, 987.77, 1318.5, 1661.2];
  notes.forEach((f, i) => {
    tone(c, f, i * 0.055, 0.2, 'triangle', 0.05);
    tone(c, f * 2, i * 0.055 + 0.012, 0.14, 'sine', 0.022);
  });
  tone(c, 415.3, 0, 0.22, 'sine', 0.035);
}

export function playBurn() {
  const c = getCtx();
  if (!c) return;
  tone(c, 380, 0, 0.07, 'sine', 0.05);
  tone(c, 250, 0.055, 0.12, 'triangle', 0.048);
  tone(c, 170, 0.12, 0.12, 'sine', 0.036);
}

export function playInvalid() {
  const c = getCtx();
  if (!c) return;
  tone(c, 196, 0, 0.07, 'triangle', 0.05);
  tone(c, 165, 0.085, 0.095, 'triangle', 0.05);
}

export function playTurn() {
  const c = getCtx();
  if (!c) return;
  tone(c, 523.25, 0, 0.09, 'sine', 0.045);
  tone(c, 783.99, 0.085, 0.16, 'triangle', 0.048);
  tone(c, 1046.5, 0.15, 0.14, 'sine', 0.024);
}

export function playVictory() {
  const c = getCtx();
  if (!c) return;
  const melody: [number, number][] = [
    [523.25, 0],
    [659.25, 0.12],
    [783.99, 0.24],
    [1046.5, 0.36],
    [1318.5, 0.5],
    [1567.98, 0.64],
  ];
  melody.forEach(([f, t]) => {
    tone(c, f, t, 0.26, 'triangle', 0.058);
    tone(c, f * 2, t + 0.01, 0.2, 'sine', 0.026);
  });
  [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(c, f, 0.82, 0.75, 'triangle', 0.04));
  tone(c, 261.63, 0.82, 0.8, 'sine', 0.05);
}

export function playDefeat() {
  const c = getCtx();
  if (!c) return;
  const melody: [number, number][] = [
    [440, 0],
    [392, 0.18],
    [329.63, 0.36],
    [261.63, 0.56],
  ];
  melody.forEach(([f, t]) => {
    tone(c, f, t, 0.3, 'triangle', 0.052);
    tone(c, f / 2, t, 0.32, 'sine', 0.036);
  });
}
