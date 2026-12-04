// Synthesized sound: short Web Audio tones for tile presses, accepted
// words, weakness strikes and chamber clears. No audio files, no
// network — every sound is a small oscillator envelope.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!audioContext && typeof window !== 'undefined' && window.AudioContext) {
    audioContext = new window.AudioContext();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function playTone(frequency, seconds, type = 'triangle', gainValue = 0.08, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playTilePress(stepIndex) {
  playTone(440 + stepIndex * 40, 0.07, 'triangle', 0.05);
}

export function playWordAccepted(weaknessHit) {
  playTone(523, 0.12, 'triangle', 0.09);
  playTone(659, 0.12, 'triangle', 0.09, 0.07);
  if (weaknessHit) playTone(1047, 0.22, 'sine', 0.12, 0.14);
}

export function playWordRejected() {
  playTone(196, 0.16, 'sawtooth', 0.05);
}

export function playChamberClear() {
  [523, 659, 784, 1047].forEach((f, i) => playTone(f, 0.2, 'triangle', 0.1, i * 0.1));
}

export function playChamberFailed() {
  [392, 330, 262].forEach((f, i) => playTone(f, 0.2, 'sine', 0.09, i * 0.12));
}
