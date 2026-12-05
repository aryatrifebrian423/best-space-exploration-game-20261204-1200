// Starfall Frontier — the three named threats.
// Threats are not random numbers: each has a home, a behaviour and a
// tell, and the log names them when they strike.

import { THREATS, WORLDS } from './config.js';
import { logLine } from './state.js';

// Where each threat lives on the map, for rendering and warnings.
export function threatPositions() {
  return [
    { threat: THREATS[0], x: 880, y: 420, radius: 90, note: 'Reaver patrol lanes — hops through the belt pay a toll' },
    { threat: THREATS[1], x: 300, y: 300, radius: 150, note: 'Ashen Storm front — drifting across Ember Reach' },
    { threat: THREATS[2], x: 640, y: 470, radius: 60, note: 'Leviathan nesting ground — approach The Maw with care' },
  ];
}

// A hop whose straight line crosses a threat zone risks an encounter.
export function hopCrossesThreat(from, to) {
  const crossed = [];
  for (const t of threatPositions()) {
    if (segmentCircle(from.x, from.y, to.x, to.y, t.x, t.y, t.radius)) {
      crossed.push(t.threat);
    }
  }
  return crossed;
}

function segmentCircle(x1, y1, x2, y2, cx, cy, r) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((cx - x1) * dx + (cy - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = x1 + t * dx;
  const py = y1 + t * dy;
  return Math.hypot(px - cx, py - cy) < r;
}

// Warn the player when the ship drifts into a threat zone.
export function checkThreatZones(state) {
  if (state.screen !== 'map') return;
  const ship = state.ship;
  for (const t of threatPositions()) {
    const d = Math.hypot(ship.x - t.x, ship.y - t.y);
    if (d < t.radius && !state['warned_' + t.threat.id]) {
      state['warned_' + t.threat.id] = true;
      logLine(state, `WARNING — ${t.threat.name}: ${t.note}.`, 'threat');
      state.message = { text: `Warning: ${t.threat.name} zone`, until: Date.now() + 3000 };
    } else if (d > t.radius + 40) {
      state['warned_' + t.threat.id] = false;
    }
  }
}

export function worldById(id) {
  return WORLDS.find((w) => w.id === id);
}
