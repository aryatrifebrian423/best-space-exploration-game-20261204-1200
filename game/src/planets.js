// Starfall Frontier — landing and surveying a world.
// A survey runs three named sites. Each site yields resources and a line
// in the discovery log; finishing all three charts the world, pays
// credits, and advances the expedition clock by one day.

import { logLine, addCargo, earnCredits, advanceDay, allWorldsSurveyed, endExpedition } from './state.js';
import { SCORE } from './config.js';
import { surveyRemark } from './crew.js';
import { sfxDiscovery, sfxCoin } from './audio.js';

export function canLand(state) {
  if (state.screen !== 'map') return null;
  const ship = state.ship;
  for (const w of state.worlds) {
    const d = Math.hypot(w.x - ship.x, w.y - ship.y);
    if (d < w.radius + 34) return w;
  }
  return null;
}

export function landOnWorld(state, world) {
  if (state.surveyed[world.id]) {
    state.message = { text: `${world.name} is already charted — nothing more to survey here.`, until: Date.now() + 2600 };
    return false;
  }
  state.surveyWorld = world;
  state.surveyStep = 0;
  state.prevScreen = 'map';
  state.screen = 'survey';
  logLine(state, `Landing on ${world.name} — ${world.blurb}`, 'survey');
  return true;
}

// Survey the currently active site (0, 1 or 2). Called from the survey screen.
export function surveySite(state) {
  const world = state.surveyWorld;
  if (!world || state.screen !== 'survey') return;
  const site = world.sites[state.surveyStep];
  if (!site) return;
  const step = state.surveyStep;

  // Each site yields a share of the world's resources.
  const share = {};
  for (const [k, n] of Object.entries(world.resources)) {
    const per = step === 2 ? n - Math.floor(n / 3) * 2 : Math.floor(n / 3);
    if (per > 0) share[k] = per;
  }
  if (Object.keys(share).length > 0) addCargo(state, share, `${site}, ${world.name}`);
  sfxDiscovery();
  state.flashes.push({ x: 640, y: 300, text: `${site} surveyed`, life: 1.4, maxLife: 1.4, color: '#ffd76a' });

  if (step === 2) {
    completeSurvey(state, world);
  } else {
    state.surveyStep = step + 1;
    logLine(state, `${site} surveyed on ${world.name}. ${3 - state.surveyStep} site(s) left here.`, 'survey');
  }
}

function completeSurvey(state, world) {
  state.surveyed[world.id] = true;
  state.scanned[world.id] = true;
  state.stats.discoveries += 1;
  const holdBonus = state.upgrades.hold ? 1.5 : 1;
  const credits = Math.round(world.credits * holdBonus);
  earnCredits(state, credits, `survey of ${world.name} complete`);
  state.score += SCORE.worldSurveyed;
  if (world.resources.relicData) state.score += SCORE.relicBonus;
  sfxCoin();
  logLine(state, `DISCOVERY: ${world.name} charted — ${world.discovery}`, 'discovery');
  logLine(state, surveyRemark(world.id), 'info');
  logLine(state, `Survey complete: +${credits} credits, +${SCORE.worldSurveyed} score.`, 'credits');
  state.surveyWorld = null;
  state.screen = 'map';
  advanceDay(state, 1, `survey of ${world.name} took a day`);
  if (allWorldsSurveyed(state)) {
    endExpedition(state, true);
  }
}

export function leaveSurvey(state) {
  if (state.screen !== 'survey') return;
  state.surveyWorld = null;
  state.screen = 'map';
  logLine(state, 'Lifted off — survey unfinished. The sites will wait.', 'survey');
}
