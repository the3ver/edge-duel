window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.afterimages = [];
      this.callouts = [];
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    clear() {
      this.particles.length = 0;
      this.rings.length = 0;
      this.afterimages.length = 0;
      this.callouts.length = 0;
      this.shakeMag = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    addShake(amount) {
      this.shakeMag = Math.min(22, Math.max(this.shakeMag, amount));
    }

    spawnHitSparks(x, y, color, count = 12, dirX = 0, speed = 380) {
      for (let i = 0; i < count; i++) {
        const baseAngle = dirX !== 0 ? (dirX > 0 ? 0 : Math.PI) : Math.random() * Math.PI * 2;
        const spread = dirX !== 0 ? (Math.random() - 0.5) * 1.6 : Math.random() * Math.PI * 2;
        const angle = baseAngle + spread;
        const spd = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 50,
          size: 4 + Math.random() * 6,
          color: i % 3 === 0 ? '#171a21' : color,
          shape: i % 2 === 0 ? 'diamond' : 'tri',
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 14,
          life: 0.22 + Math.random() * 0.22,
          maxLife: 0.44,
          gravity: 640
        });
      }
    }

    spawnDust(x, y, count = 6, spreadX = 120) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y - 2,
          vx: (Math.random() - 0.5) * spreadX,
          vy: -25 - Math.random() * 65,
          size: 4 + Math.random() * 5,
          color: '#b8b1a3',
          shape: 'square',
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 6,
          life: 0.2 + Math.random() * 0.18,
          maxLife: 0.38,
          gravity: 110
        });
      }
    }

    spawnRing(x, y, color, maxRadius = 70, lineWidth = 4, duration = 0.28) {
      this.rings.push({
        x,
        y,
        color,
        radius: 8,
        maxRadius,
        lineWidth,
        life: duration,
        maxLife: duration
      });
    }

    spawnAfterimage(x, y, w, h, color, facing, scaleX = 1, scaleY = 1) {
      this.afterimages.push({
        x,
        y,
        w,
        h,
        color,
        facing,
        scaleX,
        scaleY,
        life: 0.18,
        maxLife: 0.18
      });
    }

    spawnCallout(x, y, text, color = '#171a21') {
      this.callouts.push({
        x,
        y,
        text,
        color,
        vy: -55,
        life: 0.85,
        maxLife: 0.85
      });
    }

    update(dt) {
      // Screen shake decay
      if (this.shakeMag > 0.1) {
        this.shakeX = (Math.random() * 2 - 1) * this.shakeMag;
        this.shakeY = (Math.random() * 2 - 1) * this.shakeMag;
        this.shakeMag *= Math.pow(0.0012, dt);
      } else {
        this.shakeMag = 0;
        this.shakeX = 0;
        this.shakeY = 0;
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        const t = 1 - r.life / r.maxLife;
        r.radius = 8 + (r.maxRadius - 8) * (1 - Math.pow(1 - t, 3));
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) {
          this.afterimages.splice(i, 1);
        }
      }

      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= dt;
        if (c.life <= 0) {
          this.callouts.splice(i, 1);
          continue;
        }
        c.y += c.vy * dt;
        c.vy *= 0.94;
      }
    }

    render(ctx) {
      // Afterimages
      for (const a of this.afterimages) {
        const alpha = (a.life / a.maxLife) * 0.3;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(a.x, a.y);
        ctx.scale(a.scaleX, a.scaleY);
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.roundRect(-a.w / 2, -a.h, a.w, a.h, 8);
        ctx.fill();
        ctx.restore();
      }

      // Shockwave rings
      for (const r of this.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * alpha);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Geometric particles
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        const s = p.size * (0.45 + 0.55 * alpha);
        if (p.shape === 'tri') {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.85, s * 0.7);
          ctx.lineTo(-s * 0.85, s * 0.7);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.65, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-s / 2, -s / 2, s, s);
        }
        ctx.restore();
      }

      // Floating Callouts
      for (const c of this.callouts) {
        const alpha = Math.min(1, (c.life / c.maxLife) * 1.5);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '900 15px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f7f5f0';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#f7f5f0';
        ctx.strokeText(c.text, c.x, c.y);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }
    }
  }

  ns.ParticleSystem = ParticleSystem;
})(window.EdgeDuel);
