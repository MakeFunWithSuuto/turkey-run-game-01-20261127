// Hazards: thrown carving knives, roasting oven heat blasts, and close-call detection.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';

export class HazardManager {
  constructor() {
    this.knives = [];
    this.ovens = [];
    this.closeCalls = 0;
  }

  resetForStage(stageOvens) {
    this.knives = [];
    this.ovens = stageOvens.map((o) => ({
      ...o,
      timer: o.phase,
      state: 'IDLE', // IDLE | TELEGRAPH | BLAST
      blastRect: this.computeBlastRect(o),
    }));
  }

  computeBlastRect(o) {
    if (o.dir === 'down') {
      return { x: o.x - 10, y: o.y + o.h, w: o.w + 20, h: 125 };
    }
    return { x: o.x - 10, y: o.y - 125, w: o.w + 20, h: 125 };
  }

  spawnKnife(x, y, targetX, targetY, speed) {
    const ang = Math.atan2(targetY - y, targetX - x);
    this.knives.push({
      x,
      y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      rot: ang,
      spin: 12,
      radius: 13,
      closeCallAwarded: false,
    });
  }

  update(dt, turkey, stage, particles, sound, onScore) {
    // Update ovens
    for (const oven of this.ovens) {
      oven.timer = (oven.timer + dt) % oven.cycle;
      const blastStart = oven.cycle - 1.25;
      const warnStart = blastStart - 0.85;
      if (oven.timer >= blastStart) {
        oven.state = 'BLAST';
        if (Math.random() < 0.45) {
          particles.spawnEmbers(
            oven.blastRect.x + oven.blastRect.w * 0.5,
            oven.blastRect.y + oven.blastRect.h * 0.5,
            2,
          );
        }
        const b = oven.blastRect;
        if (
          !turkey.hidden &&
          turkey.x + turkey.radius > b.x &&
          turkey.x - turkey.radius < b.x + b.w &&
          turkey.y + turkey.radius > b.y &&
          turkey.y - turkey.radius < b.y + b.h
        ) {
          turkey.takeDamage(particles, sound, 'ROASTED!');
        }
      } else if (oven.timer >= warnStart) {
        oven.state = 'TELEGRAPH';
      } else {
        oven.state = 'IDLE';
      }
    }

    // Update carving knives
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const k = this.knives[i];
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.rot += k.spin * dt;

      if (k.x < 40 || k.x > CANVAS_WIDTH - 40 || k.y < 55 || k.y > CANVAS_HEIGHT - 40) {
        this.knives.splice(i, 1);
        continue;
      }

      // Blocked by solid obstacles
      let hitWall = false;
      for (const obs of stage.obstacles) {
        if (k.x >= obs.x && k.x <= obs.x + obs.w && k.y >= obs.y && k.y <= obs.y + obs.h) {
          hitWall = true;
          break;
        }
      }
      if (hitWall) {
        this.knives.splice(i, 1);
        continue;
      }

      const dist = Math.hypot(k.x - turkey.x, k.y - turkey.y);
      if (!turkey.isAirborne() && !turkey.hidden && dist < k.radius + turkey.radius - 3) {
        turkey.takeDamage(particles, sound, 'CARVED!');
        this.knives.splice(i, 1);
        continue;
      }

      // Close-call bonus when fluttering over or narrowly dodging a knife
      if (!k.closeCallAwarded && dist < 52 && (turkey.isAirborne() || turkey.isDashing)) {
        k.closeCallAwarded = true;
        this.closeCalls += 1;
        onScore(120);
        particles.spawnCallout(turkey.x, turkey.y - 34, 'CLOSE CALL +120!', '#f9ca24');
      }
    }
  }
}
