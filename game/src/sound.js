// sound.js — tiny procedural chimes, no audio files.
// A found difference plucks a rising note of the pentatonic scale, so a
// streak literally climbs; a miss thuds; the clock ticks when low.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function playFind(streak) {
  const note = SCALE[Math.min(streak, SCALE.length - 1)];
  tone(note, 0, 0.5, 'triangle', 0.2);
  tone(note * 2, 0.02, 0.35, 'sine', 0.07);
}

export function playMiss() {
  tone(146.83, 0, 0.28, 'sawtooth', 0.08);
  tone(110, 0.03, 0.32, 'triangle', 0.12);
}

export function playHint() {
  tone(1567.98, 0, 0.4, 'sine', 0.1);
  tone(2093, 0.12, 0.45, 'sine', 0.08);
}

export function playTick() { tone(987.77, 0, 0.07, 'square', 0.035); }

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.13, 0.7, 'triangle', 0.18));
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.2, 0.55, 'triangle', 0.14));
}
