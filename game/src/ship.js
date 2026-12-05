// Starfall Frontier — the survey ship Kestrel: thrust, drift and hops.
// The ship flies with real momentum: thrust adds velocity, space never
// slows you down, and a hop is a committed burn between worlds.

import { spendFuel, logLine } from './state.js';
import { sfxThrust, sfxHop } from './audio.js';

export const SHIP = {
  ACCEL: 260,       // px/s^2 of thrust
  MAX_SPEED: 320,   // px/s
  HOP_SPEED: 900,   // px/s while hopping
  TURN: 5.2,        // rad/s
};

export function updateShip(state, input, dt) {
  const ship = state.ship;
  if (state.screen !== 'map') return;

  // Manual thrust with WASD / arrows.
  let ax = 0;
  let ay = 0;
  if (input.keys.has('w') || input.keys.has('ArrowUp')) ay -= 1;
  if (input.keys.has('s') || input.keys.has('ArrowDown')) ay += 1;
  if (input.keys.has('a') || input.keys.has('ArrowLeft')) ax -= 1;
  if (input.keys.has('d') || input.keys.has('ArrowRight')) ax += 1;

  if (ship.hopping) {
    // A hop is a scripted burn: fly straight at the target world.
    ship.hopT += dt;
    const dx = ship.hopTo.x - ship.x;
    const dy = ship.hopTo.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const step = SHIP.HOP_SPEED * dt;
    if (dist <= step || ship.hopT > 6) {
      ship.x = ship.hopTo.x;
      ship.y = ship.hopTo.y;
      ship.vx = 0;
      ship.vy = 0;
      ship.hopping = false;
      ship.targetX = null;
      ship.targetY = null;
      arriveAtWorld(state, ship.hopTo);
    } else {
      ship.x += (dx / dist) * step;
      ship.y += (dy / dist) * step;
      ship.angle = Math.atan2(dy, dx);
      spawnThrustParticles(state, ship, dt);
    }
    return;
  }

  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    ship.vx += (ax / len) * SHIP.ACCEL * dt;
    ship.vy += (ay / len) * SHIP.ACCEL * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.thrusting = true;
    spawnThrustParticles(state, ship, dt);
    if (Math.random() < 0.3) sfxThrust();
  } else {
    ship.thrusting = false;
  }

  // Drift: cap speed, never damp it. Space is honest.
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP.MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP.MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Soft bounds: the charted frontier is 1280x800 of playfield.
  ship.x = Math.max(24, Math.min(1256, ship.x));
  ship.y = Math.max(120, Math.min(776, ship.y));
}

function spawnThrustParticles(state, ship, dt) {
  const backX = ship.x - Math.cos(ship.angle) * 14;
  const backY = ship.y - Math.sin(ship.angle) * 14;
  for (let i = 0; i < 2; i++) {
    state.particles.push({
      x: backX + (Math.random() - 0.5) * 6,
      y: backY + (Math.random() - 0.5) * 6,
      vx: -Math.cos(ship.angle) * 90 + (Math.random() - 0.5) * 40,
      vy: -Math.sin(ship.angle) * 90 + (Math.random() - 0.5) * 40,
      life: 0.5, maxLife: 0.5, size: 2 + Math.random() * 2,
      color: Math.random() < 0.5 ? '#ffb347' : '#7fe7ff',
    });
  }
}

// Start a fuelled hop to a world. Returns true if the hop began.
export function startHop(state, world) {
  const ship = state.ship;
  if (ship.hopping || state.screen !== 'map') return false;
  const dist = Math.hypot(world.x - ship.x, world.y - ship.y);
  let cost = Math.max(4, Math.round(dist / 28));
  if (state.upgrades.thrusters) cost = Math.max(3, Math.round(cost * 0.75));
  if (state.fuel < cost) {
    state.message = { text: `Not enough fuel to reach ${world.name} — needs ${cost}, have ${Math.floor(state.fuel)}.`, until: Date.now() + 2600 };
    logLine(state, `Hop to ${world.name} refused — fuel ${Math.floor(state.fuel)} < ${cost}.`, 'warn');
    return false;
  }
  spendFuel(state, cost, `hop to ${world.name} (${Math.round(dist)} km)`);
  ship.hopping = true;
  ship.hopT = 0;
  ship.hopFrom = { x: ship.x, y: ship.y };
  ship.hopTo = world;
  state.hops += 1;
  sfxHop();
  logLine(state, `Burning for ${world.name} — ${cost} fuel, ${Math.round(dist)} km.`, 'info');
  return true;
}

function arriveAtWorld(state, world) {
  logLine(state, `Arrived at ${world.name} (${world.kind}). Press L to land and survey.`, 'info');
  state.message = { text: `Arrived: ${world.name} — press L to land and survey`, until: Date.now() + 3000 };
}

export function nearestWorld(state, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const w of state.worlds || []) {
    const d = Math.hypot(w.x - state.ship.x, w.y - state.ship.y);
    if (d < bestD) { best = w; bestD = d; }
  }
  return best;
}
