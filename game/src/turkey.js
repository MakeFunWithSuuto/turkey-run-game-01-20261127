// Player-controlled turkey: movement, flutter-jump, stamina dash, hiding, and decoys.

import { CANVAS_HEIGHT, CANVAS_WIDTH, TURKEY_TUNING } from './config.js';

export class TurkeyPlayer {
  constructor(startX, startY) {
    this.resetForStage(startX, startY, TURKEY_TUNING.maxLives);
  }

  resetForStage(x, y, lives = this.lives) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 0;
    this.radius = TURKEY_TUNING.radius;
    this.lives = lives;
    this.stamina = TURKEY_TUNING.maxStamina;
    this.flutterTimer = 0;
    this.flutterCooldown = 0;
    this.zHeight = 0;
    this.invulnTimer = 0;
    this.hidden = false;
    this.nearCover = null;
    this.decoyCooldown = 0;
    this.animTime = 0;
    this.isDashing = false;
    this.distanceMoved = 0;
  }

  isAirborne() {
    return this.flutterTimer > 0;
  }

  update(dt, input, actions, stage, particles, sound, decoys) {
    this.animTime += dt;
    if (this.flutterCooldown > 0) this.flutterCooldown = Math.max(0, this.flutterCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.decoyCooldown > 0) this.decoyCooldown = Math.max(0, this.decoyCooldown - dt);

    // Check nearby cover
    this.nearCover = null;
    for (const spot of stage.hidingSpots) {
      const dist = Math.hypot(this.x - spot.x, this.y - spot.y);
      if (dist <= spot.r + 22) {
        this.nearCover = spot;
        break;
      }
    }

    if (actions.hide && this.nearCover && !this.isAirborne()) {
      this.hidden = !this.hidden;
      particles.spawnFeatherBurst(this.x, this.y, 4);
      particles.spawnCallout(this.x, this.y - 24, this.hidden ? 'HIDDEN!' : 'OUT!', '#b8e994');
    }

    const { dx, dy } = input.getMovementVector();
    if (this.hidden && (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1 || actions.jump)) {
      this.hidden = false;
    }

    // Flutter-jump
    if (actions.jump && this.flutterCooldown <= 0 && !this.hidden) {
      this.flutterTimer = TURKEY_TUNING.flutterDuration;
      this.flutterCooldown = TURKEY_TUNING.flutterCooldown;
      sound.playFlutter();
      particles.spawnFeatherBurst(this.x, this.y, 5);
    }

    if (this.flutterTimer > 0) {
      this.flutterTimer = Math.max(0, this.flutterTimer - dt);
      const progress = 1 - this.flutterTimer / TURKEY_TUNING.flutterDuration;
      this.zHeight = Math.sin(progress * Math.PI) * TURKEY_TUNING.flutterHeight;
    } else {
      this.zHeight = 0;
    }

    // Feather decoy throw
    if (actions.decoy && this.decoyCooldown <= 0) {
      this.decoyCooldown = TURKEY_TUNING.decoyCooldown;
      const ang = Math.atan2(input.mouseY - this.y, input.mouseX - this.x);
      const tx = Math.max(85, Math.min(CANVAS_WIDTH - 85, this.x + Math.cos(ang) * 185));
      const ty = Math.max(95, Math.min(CANVAS_HEIGHT - 85, this.y + Math.sin(ang) * 185));
      decoys.push({ x: tx, y: ty, life: 4.2, maxLife: 4.2 });
      particles.spawnFeatherBurst(tx, ty, 8);
      particles.spawnCallout(tx, ty - 22, 'DECOY!', '#f5b942');
      sound.playGobble();
    }

    // Dash stamina
    const wantsDash = input.isDashing() && (dx !== 0 || dy !== 0) && !this.hidden;
    if (wantsDash && this.stamina > 8) {
      if (!this.isDashing) sound.playDash();
      this.isDashing = true;
      this.stamina = Math.max(0, this.stamina - TURKEY_TUNING.dashDrainPerSec * dt);
    } else {
      this.isDashing = false;
      this.stamina = Math.min(TURKEY_TUNING.maxStamina, this.stamina + TURKEY_TUNING.staminaRegenPerSec * dt);
    }

    // Butter slick slowdown unless fluttering over it
    let speedMult = 1;
    if (!this.isAirborne()) {
      for (const slick of stage.slicks) {
        if (Math.hypot(this.x - slick.x, this.y - slick.y) < slick.r) {
          speedMult = 0.62;
          break;
        }
      }
    }

    const baseSpeed = this.isDashing ? TURKEY_TUNING.dashSpeed : TURKEY_TUNING.walkSpeed;
    const speed = this.hidden ? 0 : baseSpeed * speedMult;
    this.vx = dx * speed;
    this.vy = dy * speed;

    if (dx !== 0 || dy !== 0) {
      this.facing = Math.atan2(dy, dx);
    }

    const prevX = this.x;
    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Arena bounds
    this.x = Math.max(66, Math.min(CANVAS_WIDTH - 56, this.x));
    this.y = Math.max(82, Math.min(CANVAS_HEIGHT - 64, this.y));

    // Resolve obstacle collisions
    for (const obs of stage.obstacles) {
      this.resolveRectCollision(obs);
    }

    this.distanceMoved += Math.hypot(this.x - prevX, this.y - prevY);
  }

  resolveRectCollision(rect) {
    const closestX = Math.max(rect.x, Math.min(this.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(this.y, rect.y + rect.h));
    const dx = this.x - closestX;
    const dy = this.y - closestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < this.radius * this.radius) {
      const dist = Math.sqrt(distSq) || 0.001;
      const push = this.radius - dist;
      this.x += (dx / dist) * push;
      this.y += (dy / dist) * push;
    }
  }

  takeDamage(particles, sound, label = 'OUCH!') {
    if (this.invulnTimer > 0) return false;
    this.lives -= 1;
    this.invulnTimer = TURKEY_TUNING.invulnDuration;
    this.hidden = false;
    particles.spawnFeatherBurst(this.x, this.y, 16);
    particles.spawnCallout(this.x, this.y - 30, label, '#ff4757');
    sound.playHit();
    return true;
  }
}
