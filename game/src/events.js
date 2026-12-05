// Starfall Frontier — random events on the long dark between worlds.
// Every hop has a chance to throw something at the Kestrel: a flare, a
// raider toll, a tumbling field, or — rarely — a gift. Events are drawn
// from the seeded RNG so a seeded run replays the same frontier.

import { EVENTS } from './config.js';
import { logLine, spendFuel, earnCredits, endExpedition } from './state.js';
import { sfxAlarm, sfxCoin } from './audio.js';

export function maybeTriggerEvent(state, rng) {
  if (state.screen !== 'map' || state.ship.hopping) return;
  state.eventCooldown -= 1;
  if (state.eventCooldown > 0) return;
  if (rng() > 0.22) return; // ~22% per hop-window check
  const ev = EVENTS[Math.floor(rng() * EVENTS.length)];
  applyEvent(state, ev);
  state.eventCooldown = 3;
}

export function applyEvent(state, ev) {
  const shielded = ev.id === 'reavers' && state.upgrades.shield && !state.shieldUsed;
  if (shielded) {
    state.shieldUsed = true;
    state.threatsSurvived += 1;
    state.score += 120;
    logLine(state, `EVENT — ${ev.name}: Shield Plating holds the raiders off. No toll paid.`, 'threat');
    sfxAlarm();
    return;
  }
  if (ev.fuel < 0) spendFuel(state, -ev.fuel, ev.name);
  if (ev.fuel > 0) {
    state.fuel = Math.min(state.maxFuel, state.fuel + ev.fuel);
    logLine(state, `Fuel +${ev.fuel} — ${ev.name}.`, 'fuel');
  }
  if (ev.credits !== 0) earnCredits(state, ev.credits, ev.name);
  if (ev.id === 'reavers' || ev.id === 'storm') {
    state.threatsSurvived += 1;
    state.score += 120;
    sfxAlarm();
  } else if (ev.credits > 0) {
    sfxCoin();
  }
  logLine(state, `EVENT — ${ev.name}: ${ev.text}`, 'event');
  state.events.push({ day: state.day, name: ev.name });
  if (state.fuel <= 0) {
    // Stranded: the expedition ends here.
    endExpedition(state, false);
  }
}
