// Main game loop, state machine, HUD updates, scoring, and deterministic preview scenes.

import { SoundEngine } from './audio.js';
import { STAGE_METADATA, TURKEY_TUNING } from './config.js';
import { FarmerAI } from './farmerAI.js';
import { HazardManager } from './hazards.js';
import { InputController } from './input.js';
import { ParticleSystem } from './particles.js';
import { GameRenderer } from './renderer.js';
import { buildStageLayout } from './stages.js';
import { TurkeyPlayer } from './turkey.js';

const BEST_SCORE_KEY = 'gobble_gauntlet_best_v1';

export class GobbleGauntletGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.input = new InputController(this.canvas);
    this.sound = new SoundEngine();
    this.particles = new ParticleSystem();
    this.hazards = new HazardManager();
    this.renderer = new GameRenderer(this.ctx);

    this.mode = 'TITLE'; // TITLE | PLAYING | STAGE_CLEAR | CAUGHT | ESCAPED
    this.stageIndex = 0;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.totalDistance = 0;
    this.time = 0;
    this.shakeTimer = 0;
    this.decoys = [];
    this.bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);

    this.loadStage(0, true);
    this.bindUI();
    this.applyPreviewShotIfRequested();

    this.lastFrame = performance.now();
    requestAnimationFrame((now) => this.loop(now));
  }

  bindUI() {
    document.getElementById('title-best').textContent = String(this.bestScore);
    document.getElementById('btn-play').addEventListener('click', () => this.startNewRun());
    document.getElementById('btn-next-stage').addEventListener('click', () => this.advanceStage());
    document.getElementById('btn-restart').addEventListener('click', () => this.startNewRun());
    document.getElementById('btn-title').addEventListener('click', () => this.showTitle());
    document.getElementById('btn-mute').addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      document.getElementById('btn-mute').textContent = muted ? 'SFX OFF' : 'SFX ON';
    });
  }

  loadStage(index, resetLives = false) {
    this.stageIndex = index;
    this.stage = buildStageLayout(index);
    const lives = resetLives ? TURKEY_TUNING.maxLives : this.turkey.lives;
    this.turkey = new TurkeyPlayer(this.stage.start.x, this.stage.start.y);
    this.turkey.lives = lives;
    this.farmers = this.stage.farmers.map((f) => new FarmerAI(f, index));
    this.hazards.resetForStage(this.stage.ovens);
    this.decoys = [];
  }

  startNewRun() {
    this.sound.ensureContext();
    this.sound.playGobble();
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.totalDistance = 0;
    this.hazards.closeCalls = 0;
    this.loadStage(0, true);
    this.mode = 'PLAYING';
    this.syncOverlays();
  }

  showTitle() {
    this.loadStage(0, true);
    this.mode = 'TITLE';
    this.syncOverlays();
  }

  advanceStage() {
    if (this.stageIndex + 1 < STAGE_METADATA.length) {
      this.loadStage(this.stageIndex + 1, false);
      this.mode = 'PLAYING';
      this.syncOverlays();
    } else {
      this.finishRun(true);
    }
  }

  addScore(points) {
    this.score += Math.round(points * this.combo);
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore));
      document.getElementById('title-best').textContent = String(this.bestScore);
    }
  }

  computeRank(escaped) {
    if (escaped && this.score >= 3800) return 'S';
    if (escaped && this.score >= 2800) return 'A';
    if (escaped || this.score >= 1600) return 'B';
    return 'C';
  }

  finishRun(escaped) {
    this.mode = escaped ? 'ESCAPED' : 'CAUGHT';
    if (escaped) {
      this.sound.playStageClear();
    } else {
      this.sound.playCaught();
    }
    const card = document.getElementById('end-card');
    card.classList.toggle('escaped-theme', escaped);
    document.getElementById('end-badge').textContent = escaped ? 'GREAT AUTUMN BREAKOUT' : 'THANKSGIVING DINNER';
    document.getElementById('end-title').textContent = escaped ? 'YOU ESCAPED TO THE WOODS!' : 'CAUGHT BY FARMER CLEM!';
    document.getElementById('end-subtitle').textContent = escaped
      ? 'Not today, roasting pan! You outsmarted the farmyard and kitchen.'
      : 'Farmer Clem preheated the cast-iron oven to 375°F.';
    document.getElementById('end-score').textContent = String(this.score);
    document.getElementById('end-distance').textContent = `${Math.round(this.totalDistance / 12)}m`;
    document.getElementById('end-closecalls').textContent = String(this.hazards.closeCalls);
    document.getElementById('end-rank').textContent = this.computeRank(escaped);
    this.syncOverlays();
  }

  syncOverlays() {
    document.getElementById('title-overlay').classList.toggle('hidden', this.mode !== 'TITLE');
    document.getElementById('stage-overlay').classList.toggle('hidden', this.mode !== 'STAGE_CLEAR');
    document.getElementById('end-overlay').classList.toggle('hidden', this.mode !== 'CAUGHT' && this.mode !== 'ESCAPED');
    const inPlay = this.mode === 'PLAYING';
    document.getElementById('hud-overlay').classList.toggle('hidden', !inPlay);
    document.getElementById('controls-bar').classList.toggle('hidden', !inPlay);
  }

  updateHUD() {
    const meta = STAGE_METADATA[this.stageIndex];
    document.getElementById('hud-stage').textContent = meta.shortName;
    document.getElementById('hud-score').textContent = String(this.score);
    document.getElementById('hud-distance').textContent = `${Math.round(this.totalDistance / 12)}m`;
    document.getElementById('hud-combo').textContent = `x${this.combo}`;
    document.getElementById('hud-lives').textContent = '♥'.repeat(Math.max(0, this.turkey.lives));
    document.getElementById('hud-stamina-bar').style.width = `${Math.round(this.turkey.stamina)}%`;

    const spotted = this.farmers.some((f) => f.state === 'CHASE');
    const pill = document.getElementById('hud-stealth-pill');
    const statusText = document.getElementById('hud-status-text');
    pill.classList.toggle('hidden-state', this.turkey.hidden);
    pill.classList.toggle('spotted-state', spotted && !this.turkey.hidden);
    statusText.textContent = this.turkey.hidden ? 'HIDDEN' : spotted ? 'SPOTTED!' : 'FREE';
  }

  update(dt) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    const actions = this.input.consumeActions();

    if (actions.restart && this.mode !== 'TITLE') {
      this.startNewRun();
      return;
    }

    this.particles.update(dt, this.stage.theme);
    if (this.mode !== 'PLAYING') return;

    this.sound.updateBackgroundGroove(dt, true);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    // Update decoys
    for (let i = this.decoys.length - 1; i >= 0; i--) {
      this.decoys[i].life -= dt;
      if (this.decoys[i].life <= 0) this.decoys.splice(i, 1);
    }

    const prevDist = this.turkey.distanceMoved;
    const prevLives = this.turkey.lives;
    this.turkey.update(dt, this.input, actions, this.stage, this.particles, this.sound, this.decoys);
    this.totalDistance += Math.max(0, this.turkey.distanceMoved - prevDist);

    // Collect corn
    for (const c of this.stage.corn) {
      if (!c.collected && Math.hypot(c.x - this.turkey.x, c.y - this.turkey.y) < 28) {
        c.collected = true;
        this.combo = Math.min(5, this.combo + 1);
        this.comboTimer = 4.5;
        const pts = c.golden ? 250 : 100;
        this.addScore(pts);
        this.sound.playCornPickup(this.combo);
        this.particles.spawnCallout(c.x, c.y - 18, c.golden ? 'GOLDEN +250!' : `+${pts}`, '#f9ca24');
      }
    }

    // Update farmers and check catch collision
    for (const farmer of this.farmers) {
      farmer.update(dt, this.turkey, this.stage, this.hazards, this.decoys, this.particles, this.sound);
      const dist = Math.hypot(farmer.x - this.turkey.x, farmer.y - this.turkey.y);
      if (!this.turkey.hidden && dist < farmer.radius + this.turkey.radius - 4) {
        this.turkey.takeDamage(this.particles, this.sound, 'GRABBED!');
      }
    }

    // Update hazards
    this.hazards.update(dt, this.turkey, this.stage, this.particles, this.sound, (pts) => this.addScore(pts));

    if (this.turkey.lives < prevLives) {
      this.shakeTimer = 0.35;
      this.combo = 1;
      if (this.turkey.lives <= 0) {
        this.finishRun(false);
        return;
      }
    }

    // Check exit gate
    const ex = this.stage.exit;
    if (
      this.turkey.x + this.turkey.radius > ex.x &&
      this.turkey.y > ex.y &&
      this.turkey.y < ex.y + ex.h
    ) {
      const meta = STAGE_METADATA[this.stageIndex];
      this.addScore(meta.bonus);
      if (this.stageIndex + 1 >= STAGE_METADATA.length) {
        this.finishRun(true);
      } else {
        this.sound.playStageClear();
        this.mode = 'STAGE_CLEAR';
        document.getElementById('stage-clear-title').textContent = meta.clearTitle;
        document.getElementById('stage-clear-desc').textContent = meta.clearDesc;
        document.getElementById('stage-bonus').textContent = `+${meta.bonus}`;
        document.getElementById('stage-score').textContent = String(this.score);
        this.syncOverlays();
      }
    }

    this.updateHUD();
  }

  applyPreviewShotIfRequested() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (!shot) return;

    if (shot === 'title') {
      this.mode = 'TITLE';
      this.bestScore = 4250;
      document.getElementById('title-best').textContent = '4250';
      this.syncOverlays();
    } else if (shot === 'farmyard') {
      this.loadStage(0, true);
      this.mode = 'PLAYING';
      this.score = 1480;
      this.combo = 3;
      this.totalDistance = 1420;
      this.turkey.x = 815;
      this.turkey.y = 355;
      this.turkey.facing = 0.06;
      this.turkey.zHeight = 24;
      this.turkey.stamina = 74;
      this.farmers[0].x = 690;
      this.farmers[0].y = 360;
      this.farmers[0].facing = -0.04;
      this.farmers[0].state = 'CHASE';
      this.hazards.spawnKnife(735, 348, 880, 330, 340);
      this.hazards.ovens[0].state = 'BLAST';
      this.particles.spawnFeatherBurst(795, 365, 10);
      this.particles.spawnCallout(845, 290, 'CLOSE CALL +120!', '#f9ca24');
      this.particles.spawnCallout(665, 305, 'SPOTTED!', '#ff4757');
      this.syncOverlays();
      this.updateHUD();
    } else if (shot === 'kitchen') {
      this.loadStage(2, true);
      this.mode = 'PLAYING';
      this.score = 3240;
      this.combo = 4;
      this.totalDistance = 3850;
      this.turkey.lives = 2;
      this.turkey.x = 955;
      this.turkey.y = 355;
      this.turkey.facing = 0.0;
      this.turkey.stamina = 86;
      this.farmers[0].x = 745;
      this.farmers[0].y = 350;
      this.farmers[0].facing = 0.02;
      this.farmers[0].state = 'CHASE';
      this.farmers[1].x = 1040;
      this.farmers[1].y = 485;
      this.farmers[1].facing = -1.9;
      this.farmers[1].state = 'SEARCH';
      this.hazards.spawnKnife(805, 345, 980, 355, 360);
      this.hazards.ovens[1].state = 'BLAST';
      this.hazards.ovens[2].state = 'BLAST';
      this.particles.spawnFeatherBurst(935, 360, 9);
      this.particles.spawnCallout(955, 295, 'SPRINT TO WINDOW!', '#b8e994');
      this.syncOverlays();
      this.updateHUD();
    } else if (shot === 'end') {
      this.loadStage(2, true);
      this.score = 2640;
      this.totalDistance = 3180;
      this.hazards.closeCalls = 5;
      this.finishRun(false);
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const params = new URLSearchParams(window.location.search);
    if (!params.get('shot')) {
      this.update(dt);
    }
    this.renderer.renderScene(this);
    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GobbleGauntletGame();
});
