// Particle system for feathers, autumn leaves, oven embers, and comic callouts.

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.callouts = [];
    this.ambientLeaves = [];
    this.seedAmbientLeaves();
  }

  seedAmbientLeaves() {
    this.ambientLeaves = [];
    const colors = ['#d35400', '#e67e22', '#c0392b', '#f39c12', '#b9770e'];
    for (let i = 0; i < 24; i++) {
      this.ambientLeaves.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        vx: -18 - Math.random() * 24,
        vy: 14 + Math.random() * 22,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 2.4,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
      });
    }
  }

  spawnFeatherBurst(x, y, count = 10) {
    const colors = ['#8d4f28', '#d35400', '#f5b942', '#fdf3e7'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 65 + Math.random() * 130;
      this.particles.push({
        kind: 'feather',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        size: 6 + Math.random() * 4,
        rot: ang,
        color: colors[i % colors.length],
      });
    }
  }

  spawnEmbers(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'ember',
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 30,
        vy: -35 - Math.random() * 45,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 3 + Math.random() * 3,
        rot: 0,
        color: Math.random() > 0.4 ? '#ff793f' : '#ffda79',
      });
    }
  }

  spawnCallout(x, y, text, color = '#f9ca24') {
    this.callouts.push({
      x,
      y,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
    });
  }

  update(dt, theme) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'feather') {
        p.vx *= 0.94;
        p.vy += 120 * dt;
        p.rot += 3.5 * dt;
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      c.y -= 36 * dt;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }

    if (theme === 'farmyard') {
      for (const leaf of this.ambientLeaves) {
        leaf.x += leaf.vx * dt;
        leaf.y += leaf.vy * dt;
        leaf.rot += leaf.vrot * dt;
        if (leaf.x < -20) leaf.x = 1300;
        if (leaf.y > 740) leaf.y = -20;
      }
    }
  }
}
