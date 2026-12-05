// Starfall Frontier — full-screen views: title, survey, shop, win, lose.
// The map screen is drawn by render.js + hud.js; these are the screens
// that replace it: the title that sells the game, the survey surface,
// the upgrade shop, and the two endings.

import { GAME_TITLE, GAME_SUBTITLE, SYSTEMS, WORLDS, UPGRADES, RESOURCES, RESOURCE_KEYS, EXPEDITION_DAYS } from './config.js';
import { chartProgress, expeditionSummary, namedDiscoveries } from './discoveries.js';
import { codexEntries } from './codex.js';
import { CREW } from './crew.js';
import { wrapText } from './hud.js';

export function drawTitle(ctx, state, time) {
  // Starfield backdrop.
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 200; i++) {
    const h = (i * 2654435761) % 4294967296;
    ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(time * 0.5 + i));
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect((h % 1280), ((h >> 8) % 800), 1.6, 1.6);
  }
  ctx.globalAlpha = 1;

  // A hero planet on the right.
  const px = 1020;
  const py = 330;
  const g = ctx.createRadialGradient(px - 40, py - 40, 10, px, py, 150);
  g.addColorStop(0, '#ffb347');
  g.addColorStop(0.45, '#ff5a2a');
  g.addColorStop(1, '#1a0505');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(px, py, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,71,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(px, py, 210, 46, -0.35, 0, Math.PI * 2);
  ctx.stroke();

  // Title block.
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('STARFALL', 80, 180);
  ctx.fillText('FRONTIER', 80, 250);
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(GAME_SUBTITLE.toUpperCase(), 82, 292);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '16px monospace';
  const intro = [
    'Pilot the survey ship Kestrel across three star systems.',
    'Burn fuel to hop between worlds, scan for resources,',
    'land to survey named sites, and log every discovery —',
    'before the 30-day expedition clock runs out.',
  ];
  intro.forEach((line, i) => ctx.fillText(line, 82, 330 + i * 26));

  // The three systems, named.
  ctx.font = 'bold 15px monospace';
  let y = 470;
  for (const sys of SYSTEMS) {
    ctx.fillStyle = sys.color;
    ctx.fillText(`★ ${sys.name} — ${sys.star}`, 82, y);
    ctx.fillStyle = '#c8d2dc';
    ctx.font = '13px monospace';
    const worlds = WORLDS.filter((w) => w.system === sys.id).map((w) => w.name).join(' · ');
    ctx.fillText(`   ${worlds}`, 82, y + 20);
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(`   hazard: ${sys.hazard}`, 82, y + 38);
    ctx.font = 'bold 15px monospace';
    y += 62;
  }

  // Resources + threats strip.
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('5 RESOURCES', 82, 690);
  ctx.font = '13px monospace';
  let rx = 82;
  for (const k of RESOURCE_KEYS) {
    ctx.fillStyle = RESOURCES[k].color;
    ctx.fillText(`${RESOURCES[k].name} ${RESOURCES[k].value}cr`, rx, 714);
    rx += 150;
  }
  ctx.fillStyle = '#ff8080';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('3 THREATS:  Void Reavers  ·  the Ashen Storm  ·  the Leviathan of Hollow Star', 82, 748);

  // Start prompt.
  const blink = Math.sin(time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('▶  CLICK or press ENTER to launch the expedition', 82, 640);
  }
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '12px monospace';
  ctx.fillText('WASD thrust · click world to select · F scan · L land · U upgrades · P pause', 82, 776);
}

export function drawSurvey(ctx, state, time) {
  const world = state.surveyWorld;
  if (!world) return;
  // Surface backdrop: gradient sky + terrain in the world's colours.
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#0a1024');
  sky.addColorStop(0.6, world.color + '33');
  sky.addColorStop(1, '#050914');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);

  // Stars above the horizon.
  for (let i = 0; i < 160; i++) {
    const h = (i * 2654435761 + world.x * 97) % 4294967296;
    ctx.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(time * 0.6 + i));
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect((h % 1280), ((h >> 8) % 420), 1.6, 1.6);
  }
  ctx.globalAlpha = 1;

  // Terrain ridges.
  ctx.fillStyle = world.color + '44';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  for (let x = 0; x <= 1280; x += 40) {
    const h = 560 + Math.sin(x * 0.01 + world.x) * 40 + Math.sin(x * 0.023) * 22;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();

  // Crystal / rock spires rising from the terrain, in the world's colour.
  for (let i = 0; i < 9; i++) {
    const sx = 90 + i * 140 + ((world.x + i * 53) % 40);
    const sh = 40 + ((world.x * (i + 3)) % 70);
    const sy = 600 + Math.sin(sx * 0.01 + world.x) * 30;
    ctx.fillStyle = world.color;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy);
    ctx.lineTo(sx, sy - sh);
    ctx.lineTo(sx + 16, sy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Landed Kestrel.
  ctx.save();
  ctx.translate(640, 520);
  ctx.fillStyle = '#dfe9ff';
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(16, 14);
  ctx.lineTo(6, 8);
  ctx.lineTo(-6, 8);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Header.
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(`SURVEY: ${world.name.toUpperCase()}`, 60, 90);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '15px monospace';
  ctx.fillText(`${world.kind} · ${world.system === 'ember' ? 'Ember Reach' : world.system === 'veiled' ? 'the Veiled Belt' : 'Hollow Star'}`, 60, 118);
  const wrapped = wrapText(ctx, world.blurb, 900);
  ctx.fillStyle = '#c8d2dc';
  wrapped.forEach((line, i) => ctx.fillText(line, 60, 146 + i * 22));

  // Three survey sites as cards.
  const cardW = 360;
  const cardH = 190;
  world.sites.forEach((site, i) => {
    const x = 60 + i * (cardW + 30);
    const y = 260;
    const done = i < state.surveyStep;
    const active = i === state.surveyStep;
    ctx.fillStyle = active ? 'rgba(255,215,106,0.16)' : 'rgba(6,12,26,0.85)';
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = done ? '#7dff9a' : active ? '#ffd76a' : '#2a3a5c';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.strokeRect(x, y, cardW, cardH);
    ctx.fillStyle = done ? '#7dff9a' : active ? '#ffd76a' : '#8fa3c8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`${done ? '✓' : active ? '▸' : '·'} SITE ${i + 1}: ${site}`, x + 16, y + 36);
    ctx.fillStyle = '#c8d2dc';
    ctx.font = '13px monospace';
    const res = Object.entries(world.resources)
      .map(([k, n]) => `${RESOURCES[k].name} ×${Math.max(1, Math.floor(n / 3))}`)
      .join(', ');
    ctx.fillText(done ? 'Surveyed — samples secured.' : active ? 'Click SURVEY or press Enter.' : 'Awaiting survey.', x + 16, y + 66);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(res, x + 16, y + 92);
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(`Day ${state.day} · fuel ${Math.floor(state.fuel)} · credits ${state.credits}`, x + 16, y + 120);
  });

  // Survey button.
  const bx = 460;
  const by = 520;
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(bx, by, 360, 64);
  ctx.fillStyle = '#0a1024';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('SURVEY SITE  (Enter)', bx + 42, by + 42);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px monospace';
  ctx.fillText('Esc — lift off without finishing (sites will wait)', 430, by + 96);
  ctx.fillText(`Chart progress: ${chartProgress(state).surveyed}/${chartProgress(state).total} worlds`, 430, by + 120);

  // Surface readings strip: cargo, resources here, and the latest log lines.
  ctx.fillStyle = 'rgba(6,12,26,0.88)';
  ctx.fillRect(60, 660, 1160, 110);
  ctx.strokeStyle = '#2a3a5c';
  ctx.strokeRect(60, 660, 1160, 110);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('▸ SURFACE READINGS', 76, 684);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '12px monospace';
  const cargoLine = RESOURCE_KEYS.map((k) => `${RESOURCES[k].short} ${state.cargo[k]}`).join('   ');
  ctx.fillText(`CARGO  ${cargoLine}      FUEL ${Math.floor(state.fuel)}   CREDITS ${state.credits}   DAY ${state.day}/30`, 76, 706);
  ctx.fillStyle = '#c8d2dc';
  const resLine = Object.entries(world.resources)
    .map(([k, n]) => `${RESOURCES[k].name} ×${n} here`)
    .join(' · ');
  ctx.fillText(`THIS WORLD  ${resLine}`, 76, 728);
  ctx.fillStyle = '#8fa3c8';
  const lastLog = state.log.slice(0, 2);
  if (lastLog[0]) ctx.fillText(`D${lastLog[0].day}  ${lastLog[0].text}`, 76, 750);
  if (lastLog[1]) ctx.fillText(`D${lastLog[1].day}  ${lastLog[1].text}`, 660, 750);
}

export function drawShop(ctx, state) {
  ctx.fillStyle = '#04081a';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('KESTREL UPGRADES — SHIPYARD', 80, 90);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '16px monospace';
  ctx.fillText(`Credits: ${state.credits}   ·   Installed: ${Object.keys(state.upgrades).length}/5`, 80, 122);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px monospace';
  ctx.fillText('Click an upgrade to install it. Upgrades change real numbers: fuel, scan range, raid survival, hop cost, payout.', 80, 148);

  UPGRADES.forEach((up, i) => {
    const x = 80;
    const y = 180 + i * 104;
    const owned = !!state.upgrades[up.id];
    const afford = state.credits >= up.cost;
    ctx.fillStyle = owned ? 'rgba(125,255,154,0.12)' : 'rgba(6,12,26,0.9)';
    ctx.fillRect(x, y, 1120, 88);
    ctx.strokeStyle = owned ? '#7dff9a' : afford ? '#ffd76a' : '#2a3a5c';
    ctx.lineWidth = owned || afford ? 2 : 1;
    ctx.strokeRect(x, y, 1120, 88);
    ctx.fillStyle = owned ? '#7dff9a' : '#eef3ff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`${owned ? '✓ ' : ''}${up.name}`, x + 20, y + 34);
    ctx.fillStyle = '#c8d2dc';
    ctx.font = '14px monospace';
    ctx.fillText(up.desc, x + 20, y + 60);
    ctx.fillStyle = owned ? '#7dff9a' : afford ? '#ffd76a' : '#8fa3c8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(owned ? 'INSTALLED' : `${up.cost} CR`, x + 980, y + 36);
  });

  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px monospace';
  ctx.fillText('U or Esc — back to the star map', 80, 730);
}

export function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? '#06140a' : '#14060a';
  ctx.fillRect(0, 0, 1280, 800);
  // Starfield so the ending is a place, not a void.
  for (let i = 0; i < 200; i++) {
    const h = (i * 2654435761) % 4294967296;
    ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(i * 1.7));
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect((h % 1280), ((h >> 8) % 800), 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = won ? '#7dff9a' : '#ff8080';
  ctx.font = 'bold 52px monospace';
  ctx.fillText(won ? 'FRONTIER CHARTED!' : 'EXPEDITION LOST', 80, 130);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '18px monospace';
  const { surveyed, total } = chartProgress(state);
  ctx.fillText(
    won
      ? `All ${total} worlds surveyed. The Kestrel comes home with a full chart.`
      : `${surveyed}/${total} worlds charted when the expedition ended.`,
    80, 172,
  );
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`FINAL SCORE: ${state.score}`, 80, 220);

  // Expedition summary.
  ctx.fillStyle = '#eef3ff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('EXPEDITION SUMMARY', 80, 270);
  ctx.font = '14px monospace';
  expeditionSummary(state).forEach((line, i) => {
    ctx.fillStyle = '#c8d2dc';
    ctx.fillText(line, 80, 298 + i * 24);
  });

  // Named discoveries with their one-line findings.
  const found = namedDiscoveries(state);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('DISCOVERIES LOGGED', 700, 270);
  ctx.font = '13px monospace';
  found.slice(0, 9).forEach((d, i) => {
    ctx.fillStyle = '#c8d2dc';
    ctx.fillText(`✓ ${d.world} (${d.system})`, 700, 298 + i * 44);
    ctx.fillStyle = '#8fa3c8';
    const lines = wrapText(ctx, d.discovery, 540);
    ctx.fillText(lines[0] || '', 716, 316 + i * 44);
  });
  if (found.length === 0) {
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText('No worlds were charted. The frontier keeps its secrets.', 700, 298);
  }

  // Chart strip: all nine worlds as a row of named dots along the bottom.
  // (Names live in the discoveries list above; the strip shows the chart.)
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('THE FRONTIER CHART — 9 WORLDS, ALL SURVEYED', 80, 700);
  WORLDS.forEach((w, i) => {
    const x = 110 + i * 72;
    const y = 736;
    const done = !!state.surveyed[w.id];
    ctx.fillStyle = done ? w.color : '#2a3a5c';
    ctx.beginPath();
    ctx.arc(x, y, done ? 12 : 9, 0, Math.PI * 2);
    ctx.fill();
    if (done) {
      ctx.fillStyle = '#7dff9a';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('✓', x - 4, y - 17);
    }
  });

  const blink = Math.sin(Date.now() / 300) > -0.2;
  if (blink) {
    ctx.fillStyle = '#7dff9a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Press R to fly the frontier again', 80, 776);
  }

  ctx.fillStyle = '#8fa3c8';
  ctx.font = '12px monospace';
  ctx.fillText('Starfall Frontier — 3 systems · 9 worlds · 5 resources · 3 threats', 700, 776);
}

export function drawCodex(ctx, state) {
  ctx.fillStyle = '#04081a';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('SHIP\'S CODEX — WHAT THE FIRST SURVEYORS WROTE DOWN', 60, 60);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px monospace';
  ctx.fillText('H or Esc — back to the star map  ·  the codex is also quoted on the survey screen', 60, 86);

  let y = 116;
  for (const section of codexEntries()) {
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(section.title, 60, y);
    y += 22;
    ctx.font = '12px monospace';
    for (const [key, text] of section.items) {
      const label = key.replace(/-/g, ' ');
      ctx.fillStyle = '#ffd76a';
      ctx.fillText(label.toUpperCase(), 76, y);
      ctx.fillStyle = '#c8d2dc';
      const lines = wrapText(ctx, text, 980);
      lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 260, y + i * 15));
      y += Math.max(1, Math.min(2, lines.length)) * 15 + 6;
    }
    y += 8;
    if (y > 690) break;
  }

  // Crew roster at the bottom.
  ctx.fillStyle = '#7dff9a';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CREW OF THE KESTREL', 60, 752);
  ctx.fillStyle = '#c8d2dc';
  ctx.font = '12px monospace';
  ctx.fillText(CREW.map((c) => `${c.name} (${c.role})`).join('   ·   '), 60, 774);
}

export function drawPaused(ctx, state) {
  ctx.fillStyle = 'rgba(3,6,14,0.7)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px monospace';
  ctx.fillText('PAUSED', 560, 380);
  ctx.fillStyle = '#eef3ff';
  ctx.font = '16px monospace';
  ctx.fillText('P — resume · M — mute · R — restart expedition', 470, 420);
}
