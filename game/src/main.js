// Starfall Frontier — entry point: game loop, screen flow, clicks and keys.
// Wires every system together and owns the ?shot= demo states the maker
// uses for screenshots: each one renders a real, playable game state.

import { CANVAS_W, CANVAS_H, WORLDS, SYSTEMS, UPGRADES } from './config.js';
import { newGame, SCREENS, logLine, endExpedition } from './state.js';
import { createInput, consumePressed, consumeClicks } from './input.js';
import { updateShip, startHop } from './ship.js';
import { fireScan, updateScanPulse } from './scan.js';
import { canLand, landOnWorld, surveySite, leaveSurvey } from './planets.js';
import { maybeTriggerEvent } from './events.js';
import { checkThreatZones } from './threats.js';
import { buyUpgrade } from './upgrades.js';
import { updateParticles } from './particles.js';
import { drawMap } from './render.js';
import { drawHud, hopCostText } from './hud.js';
import { drawTitle, drawSurvey, drawShop, drawCodex, drawEnd, drawPaused } from './screens.js';
import { makeRng } from './rng.js';
import { ensureAudio, sfxClick, sfxWin, sfxLose } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const input = createInput(canvas);
const rng = makeRng(0x5f411);
let state = newGame(0x5f411);
state.worlds = WORLDS;

// Demo states for screenshots (?shot=cover|survey|shop|victory).
// Each builds a real mid-game state with the game's own systems, so the
// screenshots are renders of the game, not mock-ups.
function setupDemo(kind) {
  state.demo = true;
  if (kind === 'cover') {
    state.screen = SCREENS.MAP;
    state.day = 14;
    state.fuel = 62;
    state.maxFuel = 140;
    state.credits = 840;
    state.score = 2840;
    state.hops = 11;
    state.scans = 6;
    state.cargo = { helium3: 9, titanium: 7, xenocrystals: 5, waterIce: 11, relicData: 3 };
    state.upgrades = { tanks: true, scanner: true };
    for (const id of ['cinderfall', 'pyralis', 'ashen-relay', 'mirehold', 'vessk']) {
      state.surveyed[id] = true;
      state.scanned[id] = true;
    }
    for (const id of ['halcyon', 'tempest9', 'the-maw']) state.scanned[id] = true;
    state.ship.x = 700;
    state.ship.y = 380;
    state.ship.angle = 0.6;
    state.ship.hopping = true;
    state.ship.hopT = 0.4;
    state.ship.hopFrom = { x: 540, y: 520 };
    state.ship.hopTo = WORLDS.find((w) => w.id === 'the-maw');
    state.scanPulse = { x: 700, y: 380, r: 180, maxR: 640, speed: 520 };
    state.selectedWorld = 'the-maw';
    logLine(state, 'DISCOVERY: Vessk charted — Crystal choir recorded.', 'discovery');
    logLine(state, 'Scan: SS Halcyon (Derelict Ark) — signals: REL×2, Ti×2.', 'scan');
    logLine(state, 'EVENT — Void Reaver Ambush: raiders demand a toll.', 'threat');
    logLine(state, 'UPGRADE installed: Deep Scanner (−180 credits).', 'upgrade');
    logLine(state, 'Survey complete: +130 credits, +300 score.', 'credits');
    logLine(state, 'Cargo +4 Xenocrystals, +1 Water Ice — Choir Cavern, Vessk', 'cargo');
    logLine(state, 'WARNING — the Leviathan of Hollow Star: approach The Maw with care.', 'threat');
    logLine(state, 'Burning for The Maw — 12 fuel, 342 km.', 'info');
    for (let i = 0; i < 14; i++) {
      state.particles.push({
        x: 690 - i * 6, y: 375 + (i % 3) * 4,
        vx: -80, vy: (i % 2 ? 20 : -20),
        life: 0.5, maxLife: 0.5, size: 2, color: i % 2 ? '#ffb347' : '#7fe7ff',
      });
    }
  } else if (kind === 'survey') {
    state.screen = SCREENS.SURVEY;
    state.day = 9;
    state.fuel = 74;
    state.credits = 520;
    state.score = 1620;
    state.cargo = { helium3: 4, titanium: 3, xenocrystals: 4, waterIce: 6, relicData: 1 };
    for (const id of ['cinderfall', 'pyralis', 'mirehold']) state.surveyed[id] = true;
    state.surveyWorld = WORLDS.find((w) => w.id === 'vessk');
    state.surveyStep = 1;
    logLine(state, 'Landing on Vessk — crystal caves hum in B-flat.', 'survey');
    logLine(state, 'Cargo +1 Xenocrystals — Choir Cavern, Vessk', 'cargo');
    logLine(state, 'DISCOVERY: Mirehold charted — ice lenses under the swamp.', 'discovery');
  } else if (kind === 'shop') {
    state.screen = SCREENS.SHOP;
    state.day = 17;
    state.fuel = 88;
    state.credits = 640;
    state.score = 3210;
    state.cargo = { helium3: 6, titanium: 9, xenocrystals: 3, waterIce: 8, relicData: 2 };
    state.upgrades = { tanks: true, hold: true };
    for (const id of ['cinderfall', 'pyralis', 'ashen-relay', 'mirehold', 'vessk', 'halcyon']) {
      state.surveyed[id] = true;
      state.scanned[id] = true;
    }
    logLine(state, 'UPGRADE installed: Extended Tanks (−150 credits).', 'upgrade');
    logLine(state, 'DISCOVERY: SS Halcyon charted — Relic Data cache in the sealed hold.', 'discovery');
  } else if (kind === 'victory') {
    state.screen = SCREENS.WIN;
    state.day = 26;
    state.fuel = 41;
    state.credits = 1980;
    state.score = 9840;
    state.hops = 23;
    state.scans = 11;
    state.threatsSurvived = 4;
    state.stats = { fuelBurned: 212, creditsEarned: 1860, discoveries: 9 };
    state.cargo = { helium3: 12, titanium: 10, xenocrystals: 9, waterIce: 14, relicData: 6 };
    state.upgrades = { tanks: true, scanner: true, shield: true, thrusters: true, hold: true };
    for (const w of WORLDS) { state.surveyed[w.id] = true; state.scanned[w.id] = true; }
    logLine(state, 'FRONTIER CHARTED — all 9 worlds surveyed. Day bonus +100.', 'win');
    logLine(state, 'DISCOVERY: The Maw charted — and survived. Barely.', 'discovery');
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) setupDemo(shot);

// Expose the live state for the maker's screenshot driver.
window.__starfall = { state, WORLDS, SYSTEMS };

let last = performance.now();
let time = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  if (!state.paused) {
    update(dt);
  }
  render(time);
  requestAnimationFrame(frame);
}

function update(dt) {
  const pressed = consumePressed(input);
  const clicks = consumeClicks(input);

  // Global keys.
  if (pressed.has('m')) {
    state.muted = !state.muted;
    ensureAudio(state.muted);
  }
  if (pressed.has('p') && state.screen === SCREENS.MAP) {
    state.paused = !state.paused;
  }
  if (pressed.has('r') && (state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE)) {
    restart();
    return;
  }

  if (state.screen === SCREENS.TITLE) {
    if (pressed.has('Enter') || clicks.length > 0) {
      ensureAudio(state.muted);
      sfxClick();
      state.screen = SCREENS.MAP;
      logLine(state, 'The Kestrel burns out of dock. Ember Reach first.', 'info');
    }
    return;
  }

  if (state.screen === SCREENS.WIN || state.screen === SCREENS.LOSE) return;

  if (state.screen === SCREENS.CODEX) {
    if (pressed.has('h') || pressed.has('Escape') || clicks.length > 0) {
      state.screen = SCREENS.MAP;
    }
    return;
  }

  if (state.screen === SCREENS.SHOP) {
    for (const c of clicks) {
      const idx = Math.floor((c.y - 180) / 104);
      if (c.x >= 80 && c.x <= 1200 && idx >= 0 && idx < UPGRADES.length) {
        buyUpgrade(state, UPGRADES[idx].id);
      }
    }
    if (pressed.has('u') || pressed.has('Escape')) {
      state.screen = SCREENS.MAP;
    }
    return;
  }

  if (state.screen === SCREENS.SURVEY) {
    if (pressed.has('Enter') || clicks.some((c) => c.x >= 460 && c.x <= 820 && c.y >= 520 && c.y <= 584)) {
      surveySite(state);
      if (state.screen === SCREENS.WIN) sfxWin();
    }
    if (pressed.has('Escape')) leaveSurvey(state);
    return;
  }

  // Map screen.
  updateShip(state, input, dt);
  updateScanPulse(state, dt);
  updateParticles(state, dt);
  checkThreatZones(state);

  // Hover + proximity.
  state.hoverWorld = null;
  for (const w of WORLDS) {
    if (Math.hypot(w.x - input.mouse.x, w.y - input.mouse.y) < w.radius + 16) {
      state.hoverWorld = w.id;
    }
  }
  state.nearWorld = canLand(state);

  for (const c of clicks) {
    // HOP button.
    if (state.selectedWorld && c.x >= 850 && c.x <= 990 && c.y >= 756 && c.y <= 796) {
      const w = WORLDS.find((x) => x.id === state.selectedWorld);
      if (w && startHop(state, w)) maybeTriggerEvent(state, rng);
      continue;
    }
    // Click a world to select it.
    let hit = null;
    for (const w of WORLDS) {
      if (Math.hypot(w.x - c.x, w.y - c.y) < w.radius + 18) hit = w;
    }
    if (hit) {
      state.selectedWorld = hit.id;
      sfxClick();
      if (!state.scanned[hit.id] && !state.surveyed[hit.id]) {
        logLine(state, `${hit.name} is unscanned — press F to scan it from range.`, 'info');
      } else {
        logLine(state, `Selected ${hit.name} (${hit.kind}) — Enter to hop, L to land when close.`, 'info');
      }
    } else {
      state.selectedWorld = null;
    }
  }

  if (pressed.has('f')) fireScan(state);
  if (pressed.has('h')) {
    state.screen = SCREENS.CODEX;
    sfxClick();
  }
  if (pressed.has('u')) {
    state.screen = SCREENS.SHOP;
    sfxClick();
  }
  if (pressed.has('l')) {
    const w = canLand(state);
    if (w) {
      landOnWorld(state, w);
      sfxClick();
    } else {
      state.message = { text: 'No world in landing range — fly closer to a planet first.', until: Date.now() + 2400 };
    }
  }
  if (pressed.has('Enter') && state.selectedWorld) {
    const w = WORLDS.find((x) => x.id === state.selectedWorld);
    if (w && startHop(state, w)) maybeTriggerEvent(state, rng);
  }

  // Stranded check.
  if (state.fuel <= 0 && !state.ship.hopping) {
    sfxLose();
    endExpedition(state, false);
  }
}

function render(time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === SCREENS.TITLE) {
    drawTitle(ctx, state, time);
    return;
  }
  if (state.screen === SCREENS.SURVEY) {
    drawSurvey(ctx, state, time);
    return;
  }
  if (state.screen === SCREENS.SHOP) {
    drawMap(ctx, state, time);
    drawHud(ctx, state);
    drawShop(ctx, state);
    return;
  }
  if (state.screen === SCREENS.CODEX) {
    drawCodex(ctx, state);
    return;
  }
  if (state.screen === SCREENS.WIN) {
    drawEnd(ctx, state, true);
    return;
  }
  if (state.screen === SCREENS.LOSE) {
    drawEnd(ctx, state, false);
    return;
  }
  // Map.
  drawMap(ctx, state, time);
  drawHud(ctx, state);
  drawHopButton(ctx, state);
  if (state.paused) drawPaused(ctx, state);
}

function drawHopButton(ctx, state) {
  if (!state.selectedWorld) return;
  const w = WORLDS.find((x) => x.id === state.selectedWorld);
  if (!w) return;
  const cost = hopCostText(state, w);
  const afford = state.fuel >= cost;
  ctx.fillStyle = afford ? '#ffd76a' : '#5a6b8c';
  ctx.fillRect(850, 756, 140, 40);
  ctx.fillStyle = '#0a1024';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`HOP → ${cost} FUEL`, 862, 782);
}

function restart() {
  state = newGame(0x5f411 + Math.floor(Math.random() * 1000));
  state.worlds = WORLDS;
  window.__starfall.state = state;
  state.screen = SCREENS.MAP;
}

requestAnimationFrame(frame);
