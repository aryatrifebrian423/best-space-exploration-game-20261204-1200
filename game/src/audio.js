// Starfall Frontier — synthesized sound, WebAudio only, no audio files.
// Every effect is a short oscillator envelope: thrust hum, scan ping,
// discovery chime, alarm, coin tick and the win fanfare.

let ctx = null;
let master = null;

export function ensureAudio(muted) {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    } catch (e) {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (muted && master) master.gain.value = 0;
  else if (master) master.gain.value = 0.16;
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || !master) return;
  try {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.5, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) { /* audio is cosmetic; never break the game */ }
}

export function sfxThrust() { tone(70, 0.12, 'sawtooth', 0.12, 110); }
export function sfxScan() { tone(880, 0.35, 'sine', 0.4, 1760); setTimeout(() => tone(1320, 0.3, 'sine', 0.25, 2200), 90); }
export function sfxDiscovery() {
  tone(523, 0.18, 'triangle', 0.5);
  setTimeout(() => tone(659, 0.18, 'triangle', 0.5), 110);
  setTimeout(() => tone(784, 0.3, 'triangle', 0.5), 220);
}
export function sfxClick() { tone(1200, 0.05, 'square', 0.15); }
export function sfxCoin() { tone(1567, 0.09, 'sine', 0.35); setTimeout(() => tone(2093, 0.14, 'sine', 0.3), 70); }
export function sfxAlarm() { tone(220, 0.25, 'square', 0.3, 180); setTimeout(() => tone(220, 0.25, 'square', 0.3, 180), 300); }
export function sfxHop() { tone(180, 0.5, 'sawtooth', 0.25, 720); }
export function sfxWin() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.45), i * 140));
}
export function sfxLose() {
  [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.35), i * 160));
}
