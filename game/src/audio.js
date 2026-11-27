// Procedural Web Audio API sound effects and autumn rhythm groove (zero external files).

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
    this.beatIndex = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playGobble() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [0, 0.07, 0.14].forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420 + idx * 45, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    });
  }

  playFlutter() {
    this.playTone(260, 520, 0.14, 'triangle', 0.12);
  }

  playDash() {
    this.playTone(340, 180, 0.11, 'sine', 0.1);
  }

  playCornPickup(combo = 1) {
    const base = 520 + Math.min(combo, 8) * 45;
    this.playTone(base, base * 1.35, 0.12, 'triangle', 0.13);
  }

  playAlert() {
    this.playTone(540, 820, 0.16, 'square', 0.09);
  }

  playKnifeThrow() {
    this.playTone(760, 260, 0.15, 'sawtooth', 0.07);
  }

  playHit() {
    this.playTone(220, 75, 0.28, 'sawtooth', 0.16);
  }

  playStageClear() {
    [523, 659, 784, 1046].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 1.02, 0.16, 'triangle', 0.14), i * 80);
    });
  }

  playCaught() {
    [330, 277, 220, 146].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 0.92, 0.2, 'sawtooth', 0.12), i * 110);
    });
  }

  updateBackgroundGroove(dt, active) {
    if (!active || this.muted || !this.ctx || this.ctx.state !== 'running') return;
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) {
      this.musicTimer = 0.24;
      const notes = [293.66, 349.23, 440, 392, 329.63, 392, 523.25, 440];
      const freq = notes[this.beatIndex % notes.length];
      this.playTone(freq, freq * 0.99, 0.09, 'triangle', 0.025);
      this.beatIndex += 1;
    }
  }
}
