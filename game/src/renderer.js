// Layered 2.5D Canvas renderer for Gobble Gauntlet: autumn farmyard, barn, kitchen, turkey, farmer, ovens, and knives.

import { AUTUMN_PALETTE, CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';

export class GameRenderer {
  constructor(ctx) {
    this.ctx = ctx;
  }

  renderScene(state) {
    const ctx = this.ctx;
    ctx.save();

    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    this.drawEnvironment(state.stage);
    this.drawExitGate(state.stage.exit, state.time);
    this.drawSlicks(state.stage.slicks);
    this.drawOvenBlastZones(state.hazards.ovens, state.time);
    this.drawFarmerVisionCones(state.farmers);
    this.drawObstacles(state.stage.obstacles);
    this.drawPumpkins(state.stage.pumpkins);
    this.drawOvens(state.hazards.ovens, state.time);
    this.drawCorn(state.stage.corn, state.time);
    this.drawDecoys(state.decoys, state.time);
    this.drawTurkey(state.turkey, state.time);
    for (const farmer of state.farmers) {
      this.drawFarmer(farmer, state.time);
    }
    this.drawKnives(state.hazards.knives);
    this.drawParticles(state.particles, state.stage.theme);

    ctx.restore();
  }

  drawEnvironment(stage) {
    const ctx = this.ctx;
    if (stage.theme === 'farmyard') {
      ctx.fillStyle = AUTUMN_PALETTE.farmGround;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Warm dirt escape path
      ctx.fillStyle = AUTUMN_PALETTE.farmPath;
      ctx.beginPath();
      ctx.roundRect(75, 290, 1130, 140, 48);
      ctx.fill();

      // Subtle grass tufts
      ctx.fillStyle = 'rgba(40, 56, 22, 0.35)';
      for (let i = 0; i < 28; i++) {
        const gx = (i * 137) % 1200 + 40;
        const gy = (i * 89) % 620 + 60;
        ctx.fillRect(gx, gy, 10, 4);
      }
    } else if (stage.theme === 'barn') {
      ctx.fillStyle = AUTUMN_PALETTE.barnFloor;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.strokeStyle = AUTUMN_PALETTE.barnPlank;
      ctx.lineWidth = 3;
      for (let y = 60; y < CANVAS_HEIGHT; y += 44) {
        ctx.beginPath();
        ctx.moveTo(45, y);
        ctx.lineTo(CANVAS_WIDTH - 45, y);
        ctx.stroke();
      }
    } else {
      // Warm checkerboard farmhouse kitchen tiles
      const tile = 64;
      for (let y = 0; y < CANVAS_HEIGHT; y += tile) {
        for (let x = 0; x < CANVAS_WIDTH; x += tile) {
          const odd = ((x / tile) + (y / tile)) % 2 === 0;
          ctx.fillStyle = odd ? AUTUMN_PALETTE.kitchenTileA : AUTUMN_PALETTE.kitchenTileB;
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }

    // Wooden / kitchen border walls
    ctx.fillStyle = stage.theme === 'kitchen' ? '#5c3a21' : '#4a2c16';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 62);
    ctx.fillRect(0, CANVAS_HEIGHT - 44, CANVAS_WIDTH, 44);
    ctx.fillRect(0, 0, 46, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 46, 0, 46, CANVAS_HEIGHT);
  }

  drawExitGate(exit, time) {
    const ctx = this.ctx;
    const pulse = 0.75 + Math.sin(time * 5) * 0.25;
    ctx.save();
    // Warm beckoning escape glow
    ctx.fillStyle = `rgba(106, 176, 76, ${0.22 + pulse * 0.22})`;
    ctx.beginPath();
    ctx.roundRect(exit.x - 14, exit.y - 10, exit.w + 22, exit.h + 20, 12);
    ctx.fill();

    // Wooden gate / window frame
    ctx.fillStyle = '#5c3317';
    ctx.strokeStyle = '#fef9e7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(exit.x, exit.y, exit.w, exit.h, 8);
    ctx.fill();
    ctx.stroke();

    // Inner sunlit escape portal
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.roundRect(exit.x + 6, exit.y + 6, exit.w - 12, exit.h - 12, 5);
    ctx.fill();

    // Cross-bars / window mullions
    ctx.strokeStyle = 'rgba(254, 249, 231, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(exit.x + 6, exit.y + exit.h * 0.25);
    ctx.lineTo(exit.x + exit.w - 6, exit.y + exit.h * 0.25);
    ctx.moveTo(exit.x + 6, exit.y + exit.h * 0.75);
    ctx.lineTo(exit.x + exit.w - 6, exit.y + exit.h * 0.75);
    ctx.stroke();

    ctx.fillStyle = '#fdfaf3';
    ctx.font = '900 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    const cx = exit.x + exit.w / 2;
    const cy = exit.y + exit.h / 2;
    ctx.fillText('EXIT', cx, cy - 12);
    ctx.font = '800 10px Trebuchet MS, sans-serif';
    const words = exit.label.split(' ');
    if (words.length >= 2) {
      ctx.fillText(words[0], cx, cy + 5);
      ctx.fillText(words.slice(1).join(' '), cx, cy + 18);
    } else {
      ctx.fillText(exit.label, cx, cy + 8);
    }
    ctx.restore();
  }

  drawSlicks(slicks) {
    const ctx = this.ctx;
    for (const s of slicks) {
      ctx.save();
      ctx.fillStyle = 'rgba(241, 196, 15, 0.42)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r, s.r * 0.68, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 243, 176, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawOvenBlastZones(ovens, time) {
    const ctx = this.ctx;
    for (const o of ovens) {
      const b = o.blastRect;
      if (o.state === 'TELEGRAPH') {
        ctx.fillStyle = `rgba(255, 165, 2, ${0.22 + Math.sin(time * 22) * 0.12})`;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = '#ffa502';
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.setLineDash([]);
      } else if (o.state === 'BLAST') {
        const grad = ctx.createLinearGradient(
          b.x,
          o.dir === 'down' ? b.y : b.y + b.h,
          b.x,
          o.dir === 'down' ? b.y + b.h : b.y,
        );
        grad.addColorStop(0, 'rgba(255, 71, 87, 0.85)');
        grad.addColorStop(0.55, 'rgba(255, 127, 80, 0.65)');
        grad.addColorStop(1, 'rgba(255, 218, 121, 0.15)');
        ctx.fillStyle = grad;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
    }
  }

  drawOvens(ovens, time) {
    const ctx = this.ctx;
    for (const o of ovens) {
      ctx.save();
      // Cast-iron body
      ctx.fillStyle = '#2d2a2e';
      ctx.strokeStyle = '#635d66';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();

      // Glowing oven window with iron grate and flame tongues
      const hot = o.state === 'BLAST' ? 1 : o.state === 'TELEGRAPH' ? 0.65 : 0.28;
      const wx = o.x + 12;
      const wy = o.y + 18;
      const ww = o.w - 24;
      const wh = o.h - 30;
      ctx.fillStyle = `rgba(255, 107, 53, ${hot + Math.sin(time * 12) * 0.08})`;
      ctx.fillRect(wx, wy, ww, wh);

      // Oven grate bars
      ctx.strokeStyle = 'rgba(30, 20, 18, 0.55)';
      ctx.lineWidth = 2;
      for (let gx = wx + 10; gx < wx + ww; gx += 12) {
        ctx.beginPath();
        ctx.moveTo(gx, wy);
        ctx.lineTo(gx, wy + wh);
        ctx.stroke();
      }
      // Control knobs
      ctx.fillStyle = '#dfe6e9';
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(o.x + 18 + k * 21, o.y + o.h - 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Label
      ctx.fillStyle = '#fdf3e7';
      ctx.font = '900 10px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('375°F OVEN', o.x + o.w / 2, o.y + 13);
      ctx.restore();
    }
  }

  drawObstacles(obstacles) {
    const ctx = this.ctx;
    for (const obs of obstacles) {
      ctx.save();
      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(obs.x + 6, obs.y + 8, obs.w, obs.h);

      if (obs.kind === 'hay') {
        ctx.fillStyle = AUTUMN_PALETTE.hayGold;
        ctx.strokeStyle = '#9c6b1c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 10);
        ctx.fill();
        ctx.stroke();
        // Straw texture lines
        ctx.strokeStyle = 'rgba(156, 107, 28, 0.45)';
        ctx.lineWidth = 1.5;
        for (let sy = obs.y + 12; sy < obs.y + obs.h - 8; sy += 12) {
          ctx.beginPath();
          ctx.moveTo(obs.x + 8, sy);
          ctx.lineTo(obs.x + obs.w - 8, sy + 2);
          ctx.stroke();
        }
        // Twine bands
        ctx.strokeStyle = '#784421';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.w * 0.3, obs.y);
        ctx.lineTo(obs.x + obs.w * 0.3, obs.y + obs.h);
        ctx.moveTo(obs.x + obs.w * 0.7, obs.y);
        ctx.lineTo(obs.x + obs.w * 0.7, obs.y + obs.h);
        ctx.stroke();
      } else if (obs.kind === 'barrel') {
        ctx.fillStyle = '#8b4513';
        ctx.strokeStyle = '#3d1e0a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#57606f';
        ctx.beginPath();
        ctx.arc(obs.x + obs.w / 2, obs.y + obs.h / 2, obs.w / 2 - 7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (obs.kind === 'wagon') {
        // Wooden farm wagon with spoked wheels, plank bed, and harvest cargo
        ctx.fillStyle = '#3d2210';
        const wheelPositions = [
          [obs.x + 18, obs.y - 5],
          [obs.x + obs.w - 18, obs.y - 5],
          [obs.x + 18, obs.y + obs.h + 5],
          [obs.x + obs.w - 18, obs.y + obs.h + 5],
        ];
        for (const [wx, wy] of wheelPositions) {
          ctx.fillRect(wx - 11, wy - 4, 22, 8);
        }
        // Wagon tongue handle on the left
        ctx.strokeStyle = '#5c3317';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.h * 0.35);
        ctx.lineTo(obs.x - 16, obs.y + obs.h * 0.5);
        ctx.lineTo(obs.x, obs.y + obs.h * 0.65);
        ctx.stroke();

        ctx.fillStyle = '#8b5226';
        ctx.strokeStyle = '#4a250e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 6);
        ctx.fill();
        ctx.stroke();

        // Horizontal wood planks
        ctx.strokeStyle = 'rgba(58, 28, 10, 0.55)';
        ctx.lineWidth = 1.5;
        for (let py = obs.y + 16; py < obs.y + obs.h - 10; py += 16) {
          ctx.beginPath();
          ctx.moveTo(obs.x + 4, py);
          ctx.lineTo(obs.x + obs.w - 4, py);
          ctx.stroke();
        }
        // Iron corner straps
        ctx.fillStyle = '#4a4e54';
        ctx.fillRect(obs.x + 3, obs.y + 3, 10, 6);
        ctx.fillRect(obs.x + obs.w - 13, obs.y + 3, 10, 6);
        ctx.fillRect(obs.x + 3, obs.y + obs.h - 9, 10, 6);
        ctx.fillRect(obs.x + obs.w - 13, obs.y + obs.h - 9, 10, 6);
        // Harvest pumpkins in the wagon bed
        ctx.fillStyle = '#e67e22';
        ctx.beginPath();
        ctx.arc(obs.x + 30, obs.y + obs.h * 0.48, 13, 0, Math.PI * 2);
        ctx.arc(obs.x + 62, obs.y + obs.h * 0.56, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d6a4f';
        ctx.fillRect(obs.x + 28, obs.y + obs.h * 0.48 - 15, 4, 5);
        ctx.fillRect(obs.x + 60, obs.y + obs.h * 0.56 - 13, 4, 5);
      } else if (obs.kind === 'fence') {
        // Rustic split-rail wooden farm fence
        ctx.fillStyle = '#7f4f24';
        ctx.strokeStyle = '#3d1e0a';
        ctx.lineWidth = 2.5;
        // Two vertical rails
        const railW = 14;
        ctx.beginPath();
        ctx.roundRect(obs.x + 8, obs.y + 4, railW, obs.h - 8, 4);
        ctx.roundRect(obs.x + obs.w - 8 - railW, obs.y + 4, railW, obs.h - 8, 4);
        ctx.fill();
        ctx.stroke();
        // Horizontal crossbars & posts
        const postCount = 3;
        for (let i = 0; i < postCount; i++) {
          const py = obs.y + 12 + i * ((obs.h - 38) / (postCount - 1));
          ctx.fillStyle = '#9c6644';
          ctx.beginPath();
          ctx.roundRect(obs.x + 2, py, obs.w - 4, 14, 3);
          ctx.fill();
          ctx.stroke();
          // Post cap nails
          ctx.fillStyle = '#2d2a2e';
          ctx.beginPath();
          ctx.arc(obs.x + 15, py + 7, 2, 0, Math.PI * 2);
          ctx.arc(obs.x + obs.w - 15, py + 7, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (obs.kind === 'island') {
        // Farmhouse kitchen butcher-block counter with cutting board, pie, and utensils
        ctx.fillStyle = '#f5ead6';
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 8);
        ctx.fill();
        ctx.stroke();
        // Inner counter bevel
        ctx.strokeStyle = 'rgba(139, 90, 43, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x + 6, obs.y + 6, obs.w - 12, obs.h - 12);
        // Wooden cutting board
        ctx.fillStyle = '#c68b59';
        ctx.strokeStyle = '#7f4f24';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(obs.x + 12, obs.y + 14, 38, obs.h - 28, 4);
        ctx.fill();
        ctx.stroke();
        // Pumpkin pie or copper pot on right side
        ctx.fillStyle = '#d35400';
        ctx.beginPath();
        ctx.arc(obs.x + obs.w - 28, obs.y + obs.h / 2, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e0a96d';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Whipped cream dollop in center of pie
        ctx.fillStyle = '#fff9ec';
        ctx.beginPath();
        ctx.arc(obs.x + obs.w - 28, obs.y + obs.h / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        // Plaid autumn dish towel draped on corner
        ctx.fillStyle = '#c0392b';
        ctx.fillRect(obs.x + 56, obs.y + 10, 14, obs.h - 20);
        ctx.fillStyle = 'rgba(249, 202, 36, 0.7)';
        ctx.fillRect(obs.x + 61, obs.y + 10, 4, obs.h - 20);
      } else if (obs.kind === 'table') {
        // Thanksgiving banquet table with crimson tablecloth, gold runner, plates, and centerpiece
        ctx.fillStyle = '#7f4f24';
        ctx.strokeStyle = '#4a250e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 8);
        ctx.fill();
        ctx.stroke();
        // Crimson tablecloth
        ctx.fillStyle = '#b03025';
        ctx.beginPath();
        ctx.roundRect(obs.x + 8, obs.y + 8, obs.w - 16, obs.h - 16, 5);
        ctx.fill();
        // Gold table runner
        ctx.fillStyle = '#e6a832';
        ctx.fillRect(obs.x + 10, obs.y + obs.h / 2 - 10, obs.w - 20, 20);
        // Dinner plates
        ctx.fillStyle = '#fdfaf3';
        ctx.strokeStyle = '#d5c7b2';
        ctx.lineWidth = 1.5;
        const plateXs = [obs.x + 32, obs.x + obs.w - 32];
        const plateYs = [obs.y + 24, obs.y + obs.h - 24];
        for (const px of plateXs) {
          for (const py of plateYs) {
            ctx.beginPath();
            ctx.arc(px, py, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        // Serving platter centerpiece
        ctx.fillStyle = '#dfe6e9';
        ctx.strokeStyle = '#636e72';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(obs.x + obs.w / 2, obs.y + obs.h / 2, 22, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Wooden barn crate with diagonal bracing
        ctx.fillStyle = '#8b5226';
        ctx.strokeStyle = '#4a2c16';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#5c3317';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 7, obs.y + 7, obs.w - 14, obs.h - 14);
        ctx.beginPath();
        ctx.moveTo(obs.x + 7, obs.y + 7);
        ctx.lineTo(obs.x + obs.w - 7, obs.y + obs.h - 7);
        ctx.moveTo(obs.x + obs.w - 7, obs.y + 7);
        ctx.lineTo(obs.x + 7, obs.y + obs.h - 7);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawPumpkins(pumpkins) {
    const ctx = this.ctx;
    for (const p of pumpkins) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(p.x + 3, p.y + p.r * 0.7, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = AUTUMN_PALETTE.pumpkinOrange;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b9540e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pumpkin ribs
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 0.48, p.r, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Stem
      ctx.fillStyle = '#2d6a4f';
      ctx.fillRect(p.x - 3, p.y - p.r - 5, 6, 8);
      ctx.restore();
    }
  }

  drawCorn(cornList, time) {
    const ctx = this.ctx;
    for (const c of cornList) {
      if (c.collected) continue;
      const bob = Math.sin(time * 5 + c.x * 0.03) * 3;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.fillStyle = c.golden ? '#ffeaa7' : '#f9ca24';
      ctx.strokeStyle = c.golden ? '#e67e22' : '#b7950b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 13, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6ab04c';
      ctx.beginPath();
      ctx.ellipse(-5, 7, 4, 8, -0.5, 0, Math.PI * 2);
      ctx.ellipse(5, 7, 4, 8, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawDecoys(decoys, time) {
    const ctx = this.ctx;
    for (const d of decoys) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 16 + Math.sin(time * 8) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#d35400';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 9, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawFarmerVisionCones(farmers) {
    const ctx = this.ctx;
    for (const f of farmers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.facing);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 255 * f.stageScale, -0.56, 0.56);
      ctx.closePath();
      ctx.fillStyle = f.state === 'CHASE'
        ? 'rgba(231, 76, 60, 0.22)'
        : f.state === 'SEARCH'
          ? 'rgba(243, 156, 18, 0.20)'
          : 'rgba(249, 202, 36, 0.14)';
      ctx.fill();
      ctx.restore();
    }
  }

  drawTurkey(t, time) {
    const ctx = this.ctx;
    if (t.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

    ctx.save();
    ctx.globalAlpha = t.hidden ? 0.45 : 1;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(t.x, t.y + 12, 18 - t.zHeight * 0.14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(t.x, t.y - t.zHeight);

    // Fanning autumn tail feathers
    const featherColors = ['#c0392b', '#e67e22', '#f39c12', '#d35400', '#a93226'];
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(t.facing + Math.PI + i * 0.32);
      ctx.fillStyle = featherColors[i + 2];
      ctx.beginPath();
      ctx.ellipse(16, 0, 12, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Plump body
    ctx.fillStyle = AUTUMN_PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d1e0a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Flapping wings
    const flap = t.isAirborne() ? Math.sin(time * 38) * 10 : Math.sin(time * 14) * 3;
    ctx.fillStyle = AUTUMN_PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(0, -12 - flap * 0.4, 9, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(0, 12 + flap * 0.4, 9, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Head, beak & wattle
    const hx = Math.cos(t.facing) * 14;
    const hy = Math.sin(t.facing) * 14;
    ctx.fillStyle = '#8d4f28';
    ctx.beginPath();
    ctx.arc(hx, hy, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#f9ca24';
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(t.facing) * 14, hy + Math.sin(t.facing) * 14);
    ctx.lineTo(hx + Math.cos(t.facing + 0.5) * 7, hy + Math.sin(t.facing + 0.5) * 7);
    ctx.lineTo(hx + Math.cos(t.facing - 0.5) * 7, hy + Math.sin(t.facing - 0.5) * 7);
    ctx.closePath();
    ctx.fill();

    // Red wattle
    ctx.fillStyle = AUTUMN_PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.arc(hx + Math.cos(t.facing) * 6, hy + Math.sin(t.facing) * 6 + 5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Expressive eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(hx + 2, hy - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(hx + 3, hy - 3, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawFarmer(f, time) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(f.x, f.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders & flannel shirt
    ctx.fillStyle = AUTUMN_PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Overalls
    ctx.fillStyle = AUTUMN_PALETTE.farmerOveralls;
    ctx.fillRect(-12, -4, 24, 16);

    // Carving knife held in hand
    ctx.save();
    ctx.rotate(f.facing);
    ctx.fillStyle = '#dfe6e9';
    ctx.beginPath();
    ctx.moveTo(18, 6);
    ctx.lineTo(42, 2);
    ctx.lineTo(36, 12);
    ctx.lineTo(18, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6e3b1e';
    ctx.fillRect(10, 6, 9, 6);
    ctx.restore();

    // Straw hat
    ctx.fillStyle = AUTUMN_PALETTE.farmerHat;
    ctx.beginPath();
    ctx.arc(0, -4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9c6b1c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(0, -4, 10, 0, Math.PI * 2);
    ctx.fill();

    // Alert badge (! or ?)
    if (f.state === 'CHASE' || f.state === 'SEARCH') {
      const bob = Math.sin(time * 12) * 3;
      ctx.fillStyle = f.state === 'CHASE' ? '#ff4757' : '#ffa502';
      ctx.beginPath();
      ctx.arc(0, -34 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 18px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.state === 'CHASE' ? '!' : '?', 0, -28 + bob);
    }

    ctx.restore();
  }

  drawKnives(knives) {
    const ctx = this.ctx;
    for (const k of knives) {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.rot);
      // Gleaming blade
      ctx.fillStyle = '#ecf0f1';
      ctx.strokeStyle = '#7f8c8d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(22, -2);
      ctx.lineTo(15, 6);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Wooden handle
      ctx.fillStyle = '#6e3b1e';
      ctx.fillRect(-16, -4, 12, 8);
      ctx.restore();
    }
  }

  drawParticles(particles, theme) {
    const ctx = this.ctx;
    if (theme === 'farmyard') {
      for (const leaf of particles.ambientLeaves) {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rot);
        ctx.fillStyle = leaf.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    for (const p of particles.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const c of particles.callouts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life / 0.35);
      ctx.font = '900 16px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#1b120c';
      ctx.lineWidth = 4;
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }
  }
}
