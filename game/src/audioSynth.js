// All sound is synthesized with Web Audio: kentongan drum, bike bell,
// flashlight click, sarung whoosh, capture whistle. No audio files.
let ctx = null;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSound(game, name) {
  if (game.muted) return;
  if (name === 'kentongan') { // hollow wooden tok-tok-tok
    [0, 0.14, 0.28].forEach((w) => tone(620, 0.09, 'triangle', 0.22, w, 340));
  } else if (name === 'bell') {
    [0, 0.11, 0.22].forEach((w) => tone(2093, 0.14, 'sine', 0.1, w));
  } else if (name === 'torch') {
    tone(1400, 0.06, 'square', 0.05);
    tone(880, 0.16, 'sine', 0.08, 0.05, 1320);
  } else if (name === 'net') {
    tone(300, 0.22, 'sawtooth', 0.05, 0, 900);
  } else if (name === 'hit') {
    tone(180, 0.14, 'triangle', 0.18, 0, 90);
  } else if (name === 'miss') {
    tone(500, 0.18, 'sine', 0.07, 0, 240);
  } else if (name === 'capture') { // referee whistle + warga cheer arpeggio
    tone(2350, 0.28, 'square', 0.06);
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0.1 + i * 0.1));
  } else if (name === 'move') {
    tone(340, 0.07, 'sine', 0.05, 0, 420);
  } else if (name === 'select') {
    tone(740, 0.06, 'sine', 0.06);
  } else if (name === 'alarm-warga') {
    [392, 494, 587].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, i * 0.09));
  }
}
