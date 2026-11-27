// Farmer Clem AI: patrols waypoints, spots turkey in vision cone, searches last-known spot, chases, and throws carving knives.

import { CANVAS_HEIGHT, CANVAS_WIDTH, FARMER_TUNING } from './config.js';

function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  const steps = 8;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
      return true;
    }
  }
  return false;
}

export class FarmerAI {
  constructor(def, stageIndex) {
    this.x = def.x;
    this.y = def.y;
    this.radius = FARMER_TUNING.radius;
    this.waypoints = def.waypoints;
    this.waypointIndex = 0;
    this.facing = Math.PI;
    this.state = 'PATROL'; // PATROL | SEARCH | CHASE
    this.alertTimer = 0;
    this.lastSeenX = def.x;
    this.lastSeenY = def.y;
    this.knifeCooldown = 1.4;
    this.stageScale = 1 + stageIndex * 0.12;
    this.animTime = 0;
  }

  canSeeTurkey(turkey, stage) {
    if (turkey.hidden) return false;
    const dx = turkey.x - this.x;
    const dy = turkey.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > FARMER_TUNING.visionRange * this.stageScale) return false;

    const angleToTurkey = Math.atan2(dy, dx);
    let diff = angleToTurkey - this.facing;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const inCone = Math.abs(diff) <= FARMER_TUNING.visionHalfAngle;
    const heardClose = dist <= FARMER_TUNING.hearingRange && (turkey.isDashing || turkey.isAirborne());
    if (!inCone && !heardClose) return false;

    for (const obs of stage.obstacles) {
      if (segmentIntersectsRect(this.x, this.y, turkey.x, turkey.y, obs)) {
        return false;
      }
    }
    return true;
  }

  update(dt, turkey, stage, hazards, decoys, particles, sound) {
    this.animTime += dt;
    if (this.knifeCooldown > 0) this.knifeCooldown -= dt;

    const seesTurkey = this.canSeeTurkey(turkey, stage);

    // Check if distracted by a feather decoy
    let activeDecoy = null;
    if (!seesTurkey && decoys.length > 0) {
      for (const d of decoys) {
        if (Math.hypot(d.x - this.x, d.y - this.y) < 310) {
          activeDecoy = d;
          break;
        }
      }
    }

    if (seesTurkey) {
      if (this.state !== 'CHASE') {
        sound.playAlert();
        particles.spawnCallout(this.x, this.y - 36, 'SPOTTED!', '#ff4757');
      }
      this.state = 'CHASE';
      this.lastSeenX = turkey.x;
      this.lastSeenY = turkey.y;
      this.alertTimer = FARMER_TUNING.loseSightTime;
    } else if (activeDecoy) {
      this.state = 'SEARCH';
      this.lastSeenX = activeDecoy.x;
      this.lastSeenY = activeDecoy.y;
      this.alertTimer = 2.0;
    } else if (this.state === 'CHASE') {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.state = 'SEARCH';
        this.alertTimer = 2.2;
      }
    } else if (this.state === 'SEARCH') {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0) {
        this.state = 'PATROL';
      }
    }

    let targetX = this.x;
    let targetY = this.y;
    let speed = FARMER_TUNING.patrolSpeed * this.stageScale;

    if (this.state === 'CHASE') {
      targetX = turkey.x;
      targetY = turkey.y;
      speed = FARMER_TUNING.chaseSpeed * this.stageScale;

      const dist = Math.hypot(turkey.x - this.x, turkey.y - this.y);
      if (dist > 115 && dist < 440 && this.knifeCooldown <= 0) {
        this.knifeCooldown = Math.max(1.3, FARMER_TUNING.knifeCooldown / this.stageScale);
        hazards.spawnKnife(this.x, this.y, turkey.x, turkey.y, FARMER_TUNING.knifeSpeed * this.stageScale);
        sound.playKnifeThrow();
      }
    } else if (this.state === 'SEARCH') {
      targetX = this.lastSeenX;
      targetY = this.lastSeenY;
      speed = FARMER_TUNING.searchSpeed * this.stageScale;
    } else {
      const wp = this.waypoints[this.waypointIndex];
      targetX = wp.x;
      targetY = wp.y;
      if (Math.hypot(targetX - this.x, targetY - this.y) < 18) {
        this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
      }
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      this.facing = Math.atan2(dy, dx);
      this.x += (dx / dist) * speed * dt;
      this.y += (dy / dist) * speed * dt;
    }

    this.x = Math.max(70, Math.min(CANVAS_WIDTH - 70, this.x));
    this.y = Math.max(85, Math.min(CANVAS_HEIGHT - 70, this.y));

    for (const obs of stage.obstacles) {
      const cx = Math.max(obs.x, Math.min(this.x, obs.x + obs.w));
      const cy = Math.max(obs.y, Math.min(this.y, obs.y + obs.h));
      const odx = this.x - cx;
      const ody = this.y - cy;
      const dSq = odx * odx + ody * ody;
      if (dSq < this.radius * this.radius) {
        const d = Math.sqrt(dSq) || 0.001;
        this.x += (odx / d) * (this.radius - d);
        this.y += (ody / d) * (this.radius - d);
      }
    }
  }
}
