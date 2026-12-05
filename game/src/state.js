// Starfall Frontier — central game state.
// One plain object holds everything the screens read: ship, cargo, log,
// clock, survey progress and the threat ledger. No module keeps its own
// copy of the truth; renderers and systems all read this state.

import { EXPEDITION_DAYS, START_FUEL, START_CREDITS, RESOURCE_KEYS, WORLDS } from './config.js';

export const SCREENS = {
  TITLE: 'title',
  MAP: 'map',
  SURVEY: 'survey',
  SHOP: 'shop',
  CODEX: 'codex',
  WIN: 'win',
  LOSE: 'lose',
};

export function newGame(seed) {
  const state = {
    seed,
    screen: SCREENS.TITLE,
    prevScreen: SCREENS.MAP,
    day: 1,
    sol: 0, // fractional progress through the current day
    fuel: START_FUEL,
    maxFuel: START_FUEL,
    credits: START_CREDITS,
    score: 0,
    cargo: {},
    surveyed: {}, // world id -> true
    scanned: {}, // world id -> true (scan revealed it)
    selectedWorld: null,
    surveyWorld: null,
    surveyStep: 0, // which survey site is active (0..2)
    upgrades: {},
    log: [], // {day, text, kind}
    events: [], // event history for the log panel
    threatsSurvived: 0,
    hops: 0,
    scans: 0,
    ship: {
      x: 300, y: 300, vx: 0, vy: 0, angle: -Math.PI / 2,
      thrusting: false, targetX: null, targetY: null, hopping: false,
      hopT: 0, hopFrom: null, hopTo: null,
    },
    scanPulse: null, // {x, y, r, maxR}
    particles: [],
    flashes: [], // floating score text
    paused: false,
    muted: false,
    message: null, // {text, until}
    eventCooldown: 0,
    stats: { fuelBurned: 0, creditsEarned: 0, discoveries: 0 },
    demo: false,
  };
  for (const k of RESOURCE_KEYS) state.cargo[k] = 0;
  logLine(state, 'Expedition log opened. The Kestrel leaves dock on Day 1.', 'info');
  logLine(state, 'Chart all 9 worlds before Day 30 ends. Fuel is life.', 'info');
  return state;
}

export function logLine(state, text, kind) {
  state.log.unshift({ day: state.day, text, kind: kind || 'info' });
  if (state.log.length > 40) state.log.length = 40;
}

export function addCargo(state, resources, source) {
  for (const [key, n] of Object.entries(resources)) {
    state.cargo[key] = (state.cargo[key] || 0) + n;
  }
  const parts = Object.entries(resources)
    .map(([k, n]) => `${n} ${k}`)
    .join(', ');
  logLine(state, `Cargo +${parts} — ${source}`, 'cargo');
}

export function spendFuel(state, amount, reason) {
  const before = state.fuel;
  state.fuel = Math.max(0, state.fuel - amount);
  state.stats.fuelBurned += before - state.fuel;
  if (amount > 0) logLine(state, `Fuel −${Math.round(amount)} — ${reason}`, 'fuel');
  return state.fuel;
}

export function earnCredits(state, amount, reason) {
  state.credits += amount;
  state.stats.creditsEarned += amount;
  state.score += amount;
  if (amount !== 0) {
    logLine(state, `Credits ${amount > 0 ? '+' : ''}${amount} — ${reason}`, amount > 0 ? 'credits' : 'loss');
  }
}

export function advanceDay(state, days, reason) {
  state.day += days;
  state.sol = 0;
  logLine(state, `Day ${state.day} — ${reason}`, 'time');
  if (state.day > EXPEDITION_DAYS) {
    endExpedition(state, false);
  }
}

export function endExpedition(state, won) {
  if (state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE) return;
  if (won) {
    const dayBonus = (EXPEDITION_DAYS - state.day + 1) * 25;
    state.score += dayBonus;
    logLine(state, `FRONTIER CHARTED — all 9 worlds surveyed. Day bonus +${dayBonus}.`, 'win');
    state.screen = SCREENS.WIN;
  } else {
    const reason = state.fuel <= 0
      ? 'The Kestrel drifts, tanks dry, in the dark between stars.'
      : 'Day 30 ends with worlds still uncharted. The frontier keeps its secrets.';
    logLine(state, `EXPEDITION LOST — ${reason}`, 'lose');
    state.screen = SCREENS.LOSE;
  }
}

export function worldsSurveyedCount(state) {
  return WORLDS.filter((w) => state.surveyed[w.id]).length;
}

export function allWorldsSurveyed(state) {
  return worldsSurveyedCount(state) === WORLDS.length;
}

export function cargoValue(state) {
  return state.credits;
}
