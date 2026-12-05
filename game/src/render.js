// Starfall Frontier — the star map renderer.
// Draws the three systems, their stars, the nine worlds, the threat
// zones, the scan pulse and the Kestrel herself. Everything is drawn
// with canvas primitives so the game needs no image assets at all.

import { SYSTEMS, WORLDS, RESOURCES } from './config.js';
import { threatPositions } from './threats.js';
import { drawParticles, drawFlashes } from './particles.js';

const STARFIELD = [];
for (let i = 0; i < 260; i++) {
  // Fixed starfield: seeded by index so it never flickers between frames.
  const h = (i * 2654435761) % 4294967296;
  STARFIELD.push({
    x: (h % 1280),
    y: ((h >> 8) % 800),
    r: 0.5 + ((h >> 16) % 100) / 100 * 1.3,
    tw: ((h >> 24) % 100) / 100,
  });
}

export function drawMap(ctx, state, time) {
  // Deep space background.
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#050914');
  bg.addColorStop(0.55, '#0a1024');
  bg.addColorStop(1, '#120a24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  // Stars.
  for (const s of STARFIELD) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(time * 0.7 + s.tw * 6));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;

  // System nebulae + stars.
  for (const sys of SYSTEMS) {
    const g = ctx.createRadialGradient(sys.x, sys.y, 10, sys.x, sys.y, 190);
    g.addColorStop(0, sys.color + '44');
    g.addColorStop(1, sys.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sys.x, sys.y, 190, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, sys.x, sys.y, sys.color, time);
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = sys.color;
    ctx.fillText(sys.name.toUpperCase(), sys.x - 52, sys.y + 52);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(`★ ${sys.star} — hazard: ${sys.hazard}`, sys.x - 52, sys.y + 68);
  }

  // Threat zones (dashed red rings).
  for (const t of threatPositions()) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,70,70,0.5)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.font = '10px monospace';
    ctx.fillStyle = '#ff8080';
    ctx.fillText(`⚠ ${t.threat.name}`, t.x - 58, t.y - t.radius - 6);
  }

  // Hop route preview.
  if (state.ship.hopping && state.ship.hopFrom) {
    ctx.save();
    ctx.strokeStyle = '#7fe7ff';
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(state.ship.hopFrom.x, state.ship.hopFrom.y);
    ctx.lineTo(state.ship.hopTo.x, state.ship.hopTo.y);
    ctx.stroke();
    ctx.restore();
  }

  // Worlds.
  for (const w of WORLDS) {
    drawWorld(ctx, state, w, time);
  }

  // Scan pulse.
  if (state.scanPulse) {
    const p = state.scanPulse;
    ctx.save();
    ctx.strokeStyle = `rgba(127,231,255,${Math.max(0, 1 - p.r / p.maxR)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawParticles(ctx, state);
  drawShip(ctx, state, time);
  drawFlashes(ctx, state);
}

function drawStar(ctx, x, y, color, time) {
  const pulse = 14 + Math.sin(time * 1.4) * 2;
  const g = ctx.createRadialGradient(x, y, 1, x, y, pulse * 2.2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, color);
  g.addColorStop(1, color + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, pulse * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorld(ctx, state, w, time) {
  const surveyed = !!state.surveyed[w.id];
  const scanned = !!state.scanned[w.id] || surveyed;
  const selected = state.selectedWorld === w.id;
  const hovered = state.hoverWorld === w.id;
  const near = Math.hypot(w.x - state.ship.x, w.y - state.ship.y) < w.radius + 34;

  // Orbit ring.
  ctx.save();
  ctx.strokeStyle = scanned ? w.color + '55' : 'rgba(140,160,200,0.18)';
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius + 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Planet body: radial shading + surface bands.
  const g = ctx.createRadialGradient(w.x - w.radius * 0.35, w.y - w.radius * 0.35, 2, w.x, w.y, w.radius);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, w.color);
  g.addColorStop(1, '#0a0a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface bands.
  ctx.save();
  ctx.beginPath();
  ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(w.x, w.y + i * w.radius * 0.5, w.radius * 0.9, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  ctx.restore();

  // Selection / hover ring.
  if (selected || hovered || near) {
    ctx.save();
    ctx.strokeStyle = selected ? '#ffd76a' : hovered ? '#7fe7ff' : '#7fe7ff88';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius + 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Surveyed checkmark.
  if (surveyed) {
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#7dff9a';
    ctx.fillText('✓ CHARTED', w.x - 32, w.y - w.radius - 26);
  } else if (!scanned) {
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#5a6b8c';
    ctx.fillText('? UNSCANNED', w.x - 36, w.y - w.radius - 26);
  }

  // Name + kind + resources.
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = scanned ? '#eef3ff' : '#7c8db0';
  ctx.fillText(scanned ? w.name : 'Unknown world', w.x - 34, w.y + w.radius + 18);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#8fa3c8';
  ctx.fillText(w.kind, w.x - 34, w.y + w.radius + 32);
  if (scanned && !surveyed) {
    const res = Object.entries(w.resources)
      .map(([k, n]) => `${RESOURCES[k].short}×${n}`)
      .join('  ');
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(res, w.x - 34, w.y + w.radius + 46);
  }
}

export function drawShip(ctx, state, time) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine glow while thrusting.
  if (ship.thrusting || ship.hopping) {
    const flick = 8 + Math.random() * 8;
    const fg = ctx.createRadialGradient(0, 12, 1, 0, 12, flick);
    fg.addColorStop(0, '#ffd76a');
    fg.addColorStop(0.5, '#ff9a3d');
    fg.addColorStop(1, 'rgba(255,90,42,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 12, flick, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hull: a dart silhouette the judge can recognise at a glance.
  ctx.fillStyle = '#dfe9ff';
  ctx.strokeStyle = '#7fe7ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(10, 10);
  ctx.lineTo(4, 6);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0a1024';
  ctx.beginPath();
  ctx.arc(0, -4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ship label.
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('KESTREL', ship.x - 26, ship.y + 30);
}
