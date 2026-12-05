// Starfall Frontier — particles: thrust exhaust, scan rings, survey
// sparks, explosions and the drifting ash of Ember Reach.

export function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
  }
  for (let i = state.flashes.length - 1; i >= 0; i--) {
    const f = state.flashes[i];
    f.life -= dt;
    if (f.life <= 0) state.flashes.splice(i, 1);
  }
}

export function burst(state, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.6);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.6 + Math.random() * 0.5, maxLife: 1.1,
      size: 1.5 + Math.random() * 2.5, color,
    });
  }
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawFlashes(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px monospace';
  for (const f of state.flashes) {
    const alpha = Math.max(0, f.life / f.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1 - alpha) * 24);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}
