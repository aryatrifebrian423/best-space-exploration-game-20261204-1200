// Starfall Frontier — ship upgrades bought with credits.
// Five named upgrades, each changing a real number in the game: fuel cap,
// scan reach, raid survival, hop efficiency and survey payout.

import { UPGRADES } from './config.js';
import { logLine } from './state.js';
import { sfxCoin, sfxClick } from './audio.js';

export function buyUpgrade(state, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up) return false;
  if (state.upgrades[id]) {
    state.message = { text: `${up.name} is already installed.`, until: Date.now() + 2000 };
    return false;
  }
  if (state.credits < up.cost) {
    state.message = { text: `${up.name} costs ${up.cost} credits — you have ${state.credits}.`, until: Date.now() + 2600 };
    logLine(state, `Upgrade refused — ${up.name} needs ${up.cost} credits.`, 'warn');
    return false;
  }
  state.credits -= up.cost;
  state.upgrades[id] = true;
  applyUpgradeEffect(state, up);
  sfxCoin();
  logLine(state, `UPGRADE installed: ${up.name} (−${up.cost} credits). ${up.desc}`, 'upgrade');
  return true;
}

function applyUpgradeEffect(state, up) {
  switch (up.apply) {
    case 'fuel':
      state.maxFuel += 40;
      state.fuel = Math.min(state.maxFuel, state.fuel + 40);
      break;
    case 'scan':
    case 'shield':
    case 'fuel-eff':
    case 'hold':
      // Effects are read live from state.upgrades by scan/ship/planets.
      break;
    default:
      break;
  }
}

export function ownedUpgrades(state) {
  return UPGRADES.filter((u) => state.upgrades[u.id]);
}

export function upgradeCount(state) {
  return ownedUpgrades(state).length;
}
