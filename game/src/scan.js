// Starfall Frontier — the scan pulse.
// A scan answers: it pings outward from the Kestrel, reveals nearby
// worlds on the chart, and reports what each one holds. Deep Scanner
// doubles the reach and reveals two worlds per ping.

import { logLine } from './state.js';
import { WORLDS } from './config.js';
import { sfxScan } from './audio.js';

export const SCAN = {
  BASE_RANGE: 320,
  COST: 2, // fuel per scan
};

export function fireScan(state) {
  if (state.screen !== 'map') return;
  if (state.fuel < SCAN.COST) {
    state.message = { text: 'Not enough fuel to scan — tanks nearly dry.', until: Date.now() + 2400 };
    return;
  }
  state.fuel -= SCAN.COST;
  state.scans += 1;
  const range = state.upgrades.scanner ? SCAN.BASE_RANGE * 2 : SCAN.BASE_RANGE;
  state.scanPulse = { x: state.ship.x, y: state.ship.y, r: 10, maxR: range, speed: 520 };
  sfxScan();
  logLine(state, `Scan pulse fired — range ${range} km.`, 'scan');

  // Worlds inside the pulse are revealed with their resource read.
  const revealed = [];
  for (const w of WORLDS) {
    const d = Math.hypot(w.x - state.ship.x, w.y - state.ship.y);
    if (d <= range && !state.scanned[w.id]) {
      state.scanned[w.id] = true;
      revealed.push(w);
    }
  }
  const limit = state.upgrades.scanner ? 2 : 1;
  for (const w of revealed.slice(0, limit)) {
    const res = Object.keys(w.resources).join(', ');
    logLine(state, `Scan: ${w.name} (${w.kind}) — signals: ${res}.`, 'scan');
  }
  if (revealed.length > limit) {
    logLine(state, `Scan: ${revealed.length - limit} more contact(s) — upgrade the scanner to read them all.`, 'scan');
  }
  if (revealed.length === 0) {
    logLine(state, 'Scan: nothing new in range. Fly further out.', 'scan');
  }
}

export function updateScanPulse(state, dt) {
  const p = state.scanPulse;
  if (!p) return;
  p.r += p.speed * dt;
  if (p.r >= p.maxR) state.scanPulse = null;
}

// Worlds the scanner has revealed — the chart only shows these until scanned.
export function revealedWorlds(state) {
  return WORLDS.filter((w) => state.scanned[w.id] || state.surveyed[w.id]);
}

export function unscannedCount(state) {
  return WORLDS.filter((w) => !state.scanned[w.id] && !state.surveyed[w.id]).length;
}
