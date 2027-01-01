window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const ENV_TYPES = [
    { key: 'wind', name: 'STURMWIND', icon: '🌬️', desc: 'Starker Seitenwind schiebt beide Kämpfer!', color: '#0284c7', duration: 9 },
    { key: 'low_gravity', name: 'SCHWERELOS', icon: '🪐', desc: 'Niedrige Schwerkraft – hohe Luftkämpfe!', color: '#7c3aed', duration: 9 },
    { key: 'overcharge', name: 'ENERGIESTURM', icon: '⚡', desc: '3x schnellerer Spezial-Energie-Aufbau!', color: '#eab308', duration: 8.5 },
    { key: 'meteors', name: 'METEOR-SCHAUER', icon: '🔥', desc: 'Weiche den roten Einschlag-Zonen aus!', color: '#ea580c', duration: 9.5 },
    { key: 'frost', name: 'EISSTURM', icon: '❄️', desc: 'Glatteis verwandelt die gesamte Arena!', color: '#06b6d4', duration: 8.5 }
  ];

  const ITEM_TYPES = [
    { key: 'heal', icon: '❤️', label: '+18 LP', color: '#10b981' },
    { key: 'power', icon: '⚔️', label: 'KRAFT', color: '#e63946' },
    { key: 'speed', icon: '💨', label: 'TEMPO', color: '#06b6d4' },
    { key: 'shield', icon: '🛡️', label: 'SCHILD', color: '#eab308' },
    { key: 'energy', icon: '⚡', label: '+45% EN', color: '#f59e0b' },
    { key: 'curse', icon: '☠️', label: 'FLUCH', color: '#9333ea' }
  ];

  class ArenaEventManager {
    constructor() {
      this.enabled = true;
      this.reset();
    }

    reset() {
      this.activeEnv = null; // { ...def, timer, windDir }
      this.envCooldown = 8.5;
      this.items = [];
      this.itemCooldown = 5.0;
      this.meteors = [];
      this.meteorSpawnTimer = 0;
      this.animTime = 0;
    }

    getGravityMult() {
      return this.activeEnv && this.activeEnv.key === 'low_gravity' ? 0.52 : 1.0;
    }

    getFrictionMult() {
      return this.activeEnv && this.activeEnv.key === 'frost' ? 0.22 : 1.0;
    }

    getEnergyMult() {
      return this.activeEnv && this.activeEnv.key === 'overcharge' ? 3.0 : 1.0;
    }

    update(dt, game) {
      if (!this.enabled) return;
      this.animTime += dt;

      // 1) Environmental Event lifecycle
      if (this.activeEnv) {
        this.activeEnv.timer -= dt;

        // Wind force
        if (this.activeEnv.key === 'wind') {
          const push = this.activeEnv.windDir * 290 * dt;
          for (const f of [game.p1, game.p2]) {
            if (f.state !== 'ko' && f.state !== 'dash') {
              f.vx += push;
            }
          }
        }

        // Meteor Shower spawning
        if (this.activeEnv.key === 'meteors') {
          this.meteorSpawnTimer -= dt;
          if (this.meteorSpawnTimer <= 0) {
            this.meteorSpawnTimer = 1.25;
            const minX = Math.max(120, game.arena.leftWall + 60);
            const maxX = Math.min(game.arena.width - 120, game.arena.rightWall - 60);
            const mx = minX + Math.random() * (maxX - minX);
            const groundY = game.arena.findSurfaceBelow(mx, 100) || game.arena.floorY;
            this.meteors.push({ x: mx, targetY: groundY, warn: 0.85, maxWarn: 0.85 });
          }
        }

        if (this.activeEnv.timer <= 0) {
          this.activeEnv = null;
          this.envCooldown = 10 + Math.random() * 5;
        }
      } else {
        this.envCooldown -= dt;
        if (this.envCooldown <= 0) {
          const pick = ENV_TYPES[Math.floor(Math.random() * ENV_TYPES.length)];
          this.activeEnv = {
            ...pick,
            timer: pick.duration,
            windDir: Math.random() < 0.5 ? -1 : 1
          };
          this.meteorSpawnTimer = 0.4;
          game.particles.spawnCallout(game.arena.width / 2, 118, `${pick.icon} ${pick.name}!`, pick.color);
          game.sound.roundStart();
        }
      }

      // 2) Update falling meteors
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.warn -= dt;
        if (m.warn <= 0) {
          // Impact!
          game.particles.spawnRing(m.x, m.targetY - 8, '#ea580c', 76, 5, 0.32);
          game.particles.spawnHitSparks(m.x, m.targetY - 12, '#f97316', 16, 0, 420);
          game.particles.addShake(10);
          game.sound.hit(true, 'hammer');

          for (const f of [game.p1, game.p2]) {
            if (f.state !== 'ko' && Math.abs(f.x - m.x) < 62 && Math.abs(f.y - m.targetY) < 75) {
              const dir = f.x >= m.x ? 1 : -1;
              f.receiveHit(
                {
                  damage: 14,
                  knockbackX: 380,
                  knockbackY: -280,
                  hitstun: 0.32,
                  hitstop: 0.06,
                  guardDamage: 34,
                  heavy: true,
                  dir,
                  sourceX: m.x,
                  melee: false
                },
                null,
                game.particles,
                game.sound
              );
            }
          }
          this.meteors.splice(i, 1);
        }
      }

      // 3) Spawn Arena Items (Buffs, Heals & Enemy Debuff Curse!)
      this.itemCooldown -= dt;
      if (this.itemCooldown <= 0 && this.items.length < 2) {
        this.itemCooldown = 7.5 + Math.random() * 3.5;
        const def = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
        const minX = Math.max(170, game.arena.leftWall + 80);
        const maxX = Math.min(game.arena.width - 170, game.arena.rightWall - 80);
        let ix = minX + Math.random() * (maxX - minX);
        if (game.arena.isOverPit(ix)) ix = game.arena.width / 2;
        const surfaceY = game.arena.findSurfaceBelow(ix, 120) || game.arena.floorY;
        this.items.push({
          ...def,
          x: ix,
          y: surfaceY - 34,
          life: 12,
          bobOffset: Math.random() * Math.PI * 2
        });
      }

      // 4) Item pickup check
      for (let i = this.items.length - 1; i >= 0; i--) {
        const it = this.items[i];
        it.life -= dt;
        if (it.life <= 0) {
          this.items.splice(i, 1);
          continue;
        }
        for (const [collector, rival] of [
          [game.p1, game.p2],
          [game.p2, game.p1]
        ]) {
          if (collector.state === 'ko') continue;
          const dist = Math.hypot(collector.x - it.x, collector.y - collector.h * 0.5 - it.y);
          if (dist < 42) {
            this.applyItem(it, collector, rival, game);
            this.items.splice(i, 1);
            break;
          }
        }
      }
    }

    applyItem(item, collector, rival, game) {
      game.particles.spawnRing(item.x, item.y, item.color, 64, 4, 0.28);
      game.particles.spawnHitSparks(item.x, item.y, item.color, 10, 0, 260);

      if (item.key === 'heal') {
        collector.hp = Math.min(collector.maxHp, collector.hp + 18);
        game.particles.spawnCallout(collector.x, collector.y - collector.h - 24, '+18 LP!', '#10b981');
        game.sound.heal();
      } else if (item.key === 'power') {
        collector.powerBuffTimer = 7.0;
        game.particles.spawnCallout(collector.x, collector.y - collector.h - 24, '⚔️ KRAFT +35%!', '#e63946');
        game.sound.coin();
      } else if (item.key === 'speed') {
        collector.speedBuffTimer = 7.0;
        game.particles.spawnCallout(collector.x, collector.y - collector.h - 24, '💨 TEMPO +30%!', '#06b6d4');
        game.sound.coin();
      } else if (item.key === 'shield') {
        collector.shieldBuffTimer = 7.0;
        collector.guard = collector.maxGuard;
        game.particles.spawnCallout(collector.x, collector.y - collector.h - 24, '🛡️ SCHILD -40% DMG!', '#eab308');
        game.sound.parry();
      } else if (item.key === 'energy') {
        collector.energy = Math.min(100, collector.energy + 45);
        game.particles.spawnCallout(collector.x, collector.y - collector.h - 24, '⚡ +45% ENERGIE!', '#f59e0b');
        game.sound.special(false);
      } else if (item.key === 'curse') {
        rival.curseTimer = 5.5;
        game.particles.spawnRing(rival.x, rival.y - rival.h * 0.5, '#9333ea', 84, 5, 0.34);
        game.particles.spawnCallout(rival.x, rival.y - rival.h - 24, '☠️ VERFLUCHT!', '#9333ea');
        game.sound.guardBreak();
      }
    }

    render(ctx, arena) {
      if (!this.enabled) return;
      ctx.save();

      // 1) Active Environmental Visuals + Top HUD Pill
      if (this.activeEnv) {
        const env = this.activeEnv;
        if (env.key === 'wind') {
          ctx.strokeStyle = 'rgba(2, 132, 199, 0.25)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 14; i++) {
            const lx = ((this.animTime * 520 * env.windDir + i * 110) % arena.width + arena.width) % arena.width;
            const ly = 70 + (i * 31) % (arena.floorY - 90);
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + env.windDir * 55, ly);
            ctx.stroke();
          }
        } else if (env.key === 'low_gravity') {
          ctx.fillStyle = 'rgba(124, 58, 237, 0.22)';
          for (let i = 0; i < 18; i++) {
            const px = (i * 97 + 40) % arena.width;
            const py = arena.floorY - ((this.animTime * 70 + i * 43) % (arena.floorY - 40));
            ctx.fillRect(px, py, 4, 4);
          }
        } else if (env.key === 'overcharge') {
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.2)';
          ctx.lineWidth = 2;
          ctx.strokeRect(arena.leftWall + 6, 10, arena.rightWall - arena.leftWall - 12, arena.floorY - 16);
        } else if (env.key === 'frost') {
          ctx.fillStyle = 'rgba(6, 182, 212, 0.28)';
          ctx.fillRect(arena.leftWall, arena.floorY - 5, arena.rightWall - arena.leftWall, 5);
          for (let i = 0; i < 20; i++) {
            const sx = (i * 113 + Math.sin(this.animTime + i) * 20) % arena.width;
            const sy = (this.animTime * 90 + i * 37) % arena.floorY;
            ctx.fillRect(sx, sy, 3.5, 3.5);
          }
        }

        // Clean top event pill banner on canvas
        const bw = 270;
        const bx = arena.width / 2 - bw / 2;
        ctx.fillStyle = 'rgba(23, 26, 33, 0.86)';
        ctx.beginPath();
        ctx.roundRect(bx, 12, bw, 28, 99);
        ctx.fill();
        ctx.strokeStyle = env.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = '800 12px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.fillText(`${env.icon} ${env.name} · ${Math.ceil(env.timer)}s`, arena.width / 2, 30);
      }

      // 2) Meteor Warning Zones & Falling Meteors
      for (const m of this.meteors) {
        const p = 1 - m.warn / m.maxWarn;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(m.x, m.targetY, 36 * (1 - p * 0.25), 9, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Falling geometric meteor diamond
        const fallY = -40 + (m.targetY + 40) * p * p;
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#171a21';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, fallY - 18);
        ctx.lineTo(m.x + 13, fallY);
        ctx.lineTo(m.x, fallY + 18);
        ctx.lineTo(m.x - 13, fallY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 3) Collectible Arena Items
      for (const it of this.items) {
        const bob = Math.sin(this.animTime * 4.5 + it.bobOffset) * 5;
        const y = it.y + bob;

        // Soft pulsing ring
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.45 + Math.sin(this.animTime * 6) * 0.2;
        ctx.beginPath();
        ctx.arc(it.x, y, 22, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#f7f5f0';
        ctx.strokeStyle = it.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(it.x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 14px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.icon, it.x, y + 1);

        ctx.font = '800 10px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = it.color;
        ctx.fillText(it.label, it.x, y + 27);
      }

      ctx.restore();
    }
  }

  ns.ArenaEventManager = ArenaEventManager;
})(window.EdgeDuel);
