// Synthesized sound for The Brass Study: clicks, dial ticks, unlock clunks, keypad beeps,
// the music-box tune and a win chime. No audio files — WebAudio only.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, when, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + when;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playClick() { tone(660, 0, 0.07, 'triangle', 0.08); }
export function playTick() { tone(1180, 0, 0.05, 'square', 0.05); }
export function playBeep(digit) { tone(520 + digit * 40, 0, 0.09, 'sine', 0.1); }
export function playPickup() { tone(880, 0, 0.1, 'triangle', 0.1); tone(1320, 0.07, 0.12, 'triangle', 0.08); }
export function playUnlock() {
  tone(180, 0, 0.16, 'square', 0.14);
  tone(120, 0.08, 0.2, 'square', 0.12);
  tone(980, 0.18, 0.14, 'triangle', 0.1);
}
export function playDeny() { tone(160, 0, 0.18, 'sawtooth', 0.09); tone(140, 0.12, 0.2, 'sawtooth', 0.08); }
export function playScrew() { tone(300, 0, 0.06, 'square', 0.06); tone(340, 0.07, 0.06, 'square', 0.06); tone(390, 0.14, 0.08, 'square', 0.06); }
export function playMatch() { tone(2400, 0, 0.05, 'sawtooth', 0.05); tone(180, 0.06, 0.3, 'sine', 0.05); }

// The music-box tune is itself a clue: four low notes, then one high — 4, then 1.
export function playMusicBox() {
  const low = 523.25;   // C5
  const high = 1046.5;  // C6
  for (let i = 0; i < 4; i++) tone(low, i * 0.34, 0.3, 'sine', 0.12);
  tone(high, 4 * 0.34 + 0.18, 0.55, 'sine', 0.13);
  tone(low * 2, 4 * 0.34 + 0.7, 0.4, 'sine', 0.06);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.11));
  tone(1318.5, 0.62, 0.6, 'sine', 0.09);
}
