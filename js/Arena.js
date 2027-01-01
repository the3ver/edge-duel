window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const STAGES = {
    dojo: {
      name: 'Dojo',
      tag: 'Klassisch 1v1',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      theme: {
        bg: '#f7f5f0',
        grid: 'rgba(23, 26, 33, 0.045)',
        floor: '#171a21',
        floorLine: '#e63946',
        wall: '#e7e3da',
        wallLine: '#d3cdc0',
        accent: '#e63946'
      },
      platforms: [],
      jumpPads: [],
      pits: []
    },
    skyline: {
      name: 'Plattformen',
      tag: '3 Ebenen',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      theme: {
        bg: '#f1f5f9',
        grid: 'rgba(30, 41, 59, 0.05)',
        floor: '#0f172a',
        floorLine: '#38bdf8',
        wall: '#e2e8f0',
        wallLine: '#cbd5e1',
        accent: '#2563eb'
      },
      platforms: [
        { x: 165, y: 368, w: 215, h: 14 },
        { x: 740, y: 368, w: 215, h: 14 },
        { x: 430, y: 266, w: 260, h: 14 }
      ],
      jumpPads: [],
      pits: []
    },
    bridge: {
      name: 'Brücke',
      tag: 'Ring-Out Abgrund',
      floorY: 468,
      leftWall: 0,
      rightWall: 1120,
      friction: 1.0,
      theme: {
        bg: '#f6f1e7',
        grid: 'rgba(120, 53, 15, 0.045)',
        floor: '#1c1917',
        floorLine: '#d97706',
        wall: '#e7dfd1',
        wallLine: '#d6c7b2',
        accent: '#d97706'
      },
      platforms: [
        { x: 410, y: 334, w: 300, h: 14 }
      ],
      jumpPads: [],
      pits: [
        { x: 0, w: 148 },
        { x: 972, w: 148 }
      ]
    },
    foundry: {
      name: 'Schmiede',
      tag: 'Sprungfelder',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      theme: {
        bg: '#f4efe9',
        grid: 'rgba(67, 20, 7, 0.05)',
        floor: '#1f1b18',
        floorLine: '#f97316',
        wall: '#e5ddd4',
        wallLine: '#cbbdad',
        accent: '#ea580c'
      },
      platforms: [
        { x: 250, y: 344, w: 220, h: 14 },
        { x: 650, y: 344, w: 220, h: 14 },
        { x: 460, y: 228, w: 200, h: 12 }
      ],
      jumpPads: [
        { x: 112, y: 478, w: 72, power: 1020 },
        { x: 936, y: 478, w: 72, power: 1020 }
      ],
      pits: []
    },
    glacier: {
      name: 'Gletscher',
      tag: 'Glatteis-Physik',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 0.24,
      theme: {
        bg: '#eef7fb',
        grid: 'rgba(14, 116, 144, 0.055)',
        floor: '#0f293a',
        floorLine: '#22d3ee',
        wall: '#d8eef6',
        wallLine: '#a5d8ea',
        accent: '#0891b2'
      },
      platforms: [
        { x: 185, y: 374, w: 230, h: 14 },
        { x: 705, y: 374, w: 230, h: 14 }
      ],
      jumpPads: [],
      pits: []
    },
    citadel: {
      name: 'Zitadelle',
      tag: 'Bewegl. Plattformen',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      theme: {
        bg: '#f5f3fa',
        grid: 'rgba(76, 29, 149, 0.05)',
        floor: '#191428',
        floorLine: '#a855f7',
        wall: '#e6e0f2',
        wallLine: '#ccc2e3',
        accent: '#7c3aed'
      },
      platforms: [
        { x: 200, y: 372, w: 180, h: 14, baseX: 200, baseY: 372, moveX: 0, moveY: 78, speed: 1.4, phase: 0 },
        { x: 740, y: 372, w: 180, h: 14, baseX: 740, baseY: 372, moveX: 0, moveY: 78, speed: 1.4, phase: Math.PI },
        { x: 460, y: 274, w: 200, h: 14, baseX: 460, baseY: 274, moveX: 115, moveY: 0, speed: 1.15, phase: 0 }
      ],
      jumpPads: [
        { x: 524, y: 478, w: 72, power: 940 }
      ],
      pits: []
    },
    volcano: {
      name: 'Vulkan',
      tag: 'Lava-Grube + Sprungfelder',
      floorY: 482,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      gravityMult: 1.0,
      energyMult: 1.0,
      theme: {
        bg: '#1c1514',
        grid: 'rgba(249, 115, 22, 0.08)',
        floor: '#2b201d',
        floorLine: '#ef4444',
        wall: '#140f0e',
        wallLine: '#451a13',
        accent: '#f97316'
      },
      platforms: [
        { x: 425, y: 342, w: 270, h: 14 },
        { x: 145, y: 318, w: 165, h: 12 },
        { x: 810, y: 318, w: 165, h: 12 }
      ],
      jumpPads: [
        { x: 265, y: 474, w: 68, power: 980 },
        { x: 787, y: 474, w: 68, power: 980 }
      ],
      pits: [
        { x: 455, w: 210 }
      ]
    },
    moon: {
      name: 'Mondbasis',
      tag: 'Niedrige Schwerkraft',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 0.92,
      gravityMult: 0.56,
      energyMult: 1.0,
      theme: {
        bg: '#0f172a',
        grid: 'rgba(148, 163, 184, 0.07)',
        floor: '#334155',
        floorLine: '#e2e8f0',
        wall: '#090f1d',
        wallLine: '#1e293b',
        accent: '#38bdf8'
      },
      platforms: [
        { x: 180, y: 356, w: 195, h: 12 },
        { x: 745, y: 356, w: 195, h: 12 },
        { x: 450, y: 222, w: 220, h: 12 }
      ],
      jumpPads: [],
      pits: []
    },
    hyper: {
      name: 'Hyper-Arena',
      tag: '+40% Energie · Alles bewegt sich',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      gravityMult: 1.0,
      energyMult: 1.4,
      theme: {
        bg: '#18141f',
        grid: 'rgba(234, 179, 8, 0.075)',
        floor: '#272033',
        floorLine: '#eab308',
        wall: '#100d15',
        wallLine: '#423656',
        accent: '#eab308'
      },
      platforms: [
        { x: 220, y: 350, w: 180, h: 14, baseX: 220, baseY: 350, moveX: 70, moveY: 55, speed: 1.7, phase: 0 },
        { x: 720, y: 350, w: 180, h: 14, baseX: 720, baseY: 350, moveX: 70, moveY: 55, speed: 1.7, phase: Math.PI },
        { x: 470, y: 230, w: 180, h: 14, baseX: 470, baseY: 230, moveX: 130, moveY: 0, speed: 1.5, phase: 1.1 }
      ],
      jumpPads: [
        { x: 120, y: 478, w: 66, power: 1000 },
        { x: 527, y: 478, w: 66, power: 980 },
        { x: 934, y: 478, w: 66, power: 1000 }
      ],
      pits: []
    },
    // --- Dedicated Custom Boss Arenas (Story Chapters 6-8) ---
    boss_caldera: {
      name: 'Magma-Thron',
      tag: 'Boss-Arena · Vulkanus',
      floorY: 480,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      gravityMult: 1.0,
      energyMult: 1.15,
      theme: {
        bg: '#160d0b',
        grid: 'rgba(239, 68, 68, 0.09)',
        floor: '#291511',
        floorLine: '#f97316',
        wall: '#0e0706',
        wallLine: '#7c2d12',
        accent: '#f97316'
      },
      platforms: [
        { x: 430, y: 344, w: 260, h: 14, baseX: 430, baseY: 344, moveX: 0, moveY: 26, speed: 1.5, phase: 0 },
        { x: 135, y: 330, w: 165, h: 14 },
        { x: 820, y: 330, w: 165, h: 14 }
      ],
      jumpPads: [
        { x: 260, y: 472, w: 72, power: 1010 },
        { x: 788, y: 472, w: 72, power: 1010 }
      ],
      pits: [{ x: 455, w: 210 }]
    },
    boss_eclipse: {
      name: 'Mond-Finsternis',
      tag: 'Boss-Arena · Astra',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 0.9,
      gravityMult: 0.56,
      energyMult: 1.15,
      theme: {
        bg: '#090b1a',
        grid: 'rgba(99, 102, 241, 0.08)',
        floor: '#1c203b',
        floorLine: '#818cf8',
        wall: '#050712',
        wallLine: '#312e81',
        accent: '#818cf8'
      },
      platforms: [
        { x: 160, y: 354, w: 185, h: 12, baseX: 160, baseY: 354, moveX: 45, moveY: 0, speed: 1.2, phase: 0 },
        { x: 775, y: 354, w: 185, h: 12, baseX: 775, baseY: 354, moveX: 45, moveY: 0, speed: 1.2, phase: Math.PI },
        { x: 445, y: 215, w: 230, h: 12 }
      ],
      jumpPads: [],
      pits: []
    },
    boss_nexus: {
      name: 'Zeit-Nexus',
      tag: 'Endboss-Arena · Chronos',
      floorY: 486,
      leftWall: 56,
      rightWall: 1064,
      friction: 1.0,
      gravityMult: 1.0,
      energyMult: 1.45,
      theme: {
        bg: '#120d1c',
        grid: 'rgba(234, 179, 8, 0.08)',
        floor: '#221736',
        floorLine: '#eab308',
        wall: '#0a0711',
        wallLine: '#581c87',
        accent: '#eab308'
      },
      platforms: [
        { x: 195, y: 356, w: 180, h: 14, baseX: 195, baseY: 356, moveX: 0, moveY: 70, speed: 1.6, phase: 0 },
        { x: 745, y: 356, w: 180, h: 14, baseX: 745, baseY: 356, moveX: 0, moveY: 70, speed: 1.6, phase: Math.PI },
        { x: 460, y: 238, w: 200, h: 14, baseX: 460, baseY: 238, moveX: 125, moveY: 0, speed: 1.4, phase: 0 }
      ],
      jumpPads: [{ x: 524, y: 478, w: 72, power: 1000 }],
      pits: []
    }
  };

  class Arena {
    constructor(width, height, stageKey = 'dojo') {
      this.width = width;
      this.height = height;
      this.time = 0;
      this.setStage(stageKey);
    }

    setStage(stageKey) {
      const normalized = stageKey === 'classic' ? 'dojo' : stageKey === 'platforms' ? 'skyline' : stageKey;
      this.stageKey = STAGES[normalized] ? normalized : 'dojo';
      const def = STAGES[this.stageKey];
      this.name = def.name;
      this.floorY = def.floorY;
      this.leftWall = def.leftWall;
      this.rightWall = def.rightWall;
      this.friction = def.friction;
      this.gravityMult = def.gravityMult || 1.0;
      this.energyMult = def.energyMult || 1.0;
      this.theme = def.theme;
      this.platforms = def.platforms.map((p) => ({
        ...p,
        baseX: p.baseX !== undefined ? p.baseX : p.x,
        baseY: p.baseY !== undefined ? p.baseY : p.y,
        dx: 0,
        dy: 0
      }));
      this.jumpPads = def.jumpPads.map((j) => ({ ...j, pulse: 0 }));
      this.pits = def.pits.map((pit) => ({ ...pit }));
      this.time = 0;
    }

    update(dt) {
      this.time += dt;
      for (const p of this.platforms) {
        const prevX = p.x;
        const prevY = p.y;
        if (p.moveX) {
          p.x = p.baseX + Math.sin(this.time * p.speed + (p.phase || 0)) * p.moveX;
        }
        if (p.moveY) {
          p.y = p.baseY + Math.sin(this.time * p.speed + (p.phase || 0)) * p.moveY;
        }
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;
      }
      for (const j of this.jumpPads) {
        if (j.pulse > 0) j.pulse = Math.max(0, j.pulse - dt * 4);
      }
    }

    isOverPit(x) {
      for (const pit of this.pits) {
        if (x > pit.x && x < pit.x + pit.w) return true;
      }
      return false;
    }

    getFloorY(x) {
      const k = this.stageKey;
      const base = this.floorY;

      if (k === 'moon') {
        // 3 real walkable, enterable 3D Moon Craters carved into the lunar surface!
        let offset = 0;
        const craters = [
          [240, 74, 24],
          [560, 92, 28],
          [880, 74, 24]
        ];
        for (const [cx, r, depth] of craters) {
          const d = Math.abs(x - cx);
          if (d < r) {
            // Smooth concave crater bowl
            const t = d / r;
            offset += depth * (1 - t * t);
          } else if (d < r + 24) {
            // Subtle raised crater rim
            const rt = (d - r) / 24;
            offset -= 5 * Math.sin(rt * Math.PI);
          }
        }
        return base + offset;
      }

      if (k === 'boss_eclipse') {
        // 2 deep walkable Obsidian Moon Craters
        let offset = 0;
        for (const [cx, r, depth] of [[310, 82, 25], [810, 82, 25]]) {
          const d = Math.abs(x - cx);
          if (d < r) {
            const t = d / r;
            offset += depth * (1 - t * t);
          } else if (d < r + 20) {
            offset -= 4 * Math.sin(((d - r) / 20) * Math.PI);
          }
        }
        return base + offset;
      }

      if (k === 'dojo') {
        // Raised traditional wooden shrine step in the center of the Dojo
        const d = Math.abs(x - this.width / 2);
        if (d < 130) return base - 14;
        if (d < 165) return base - 14 * (1 - (d - 130) / 35);
        return base;
      }

      if (k === 'bridge') {
        // Gently arched suspension bridge deck
        const norm = (x - this.width / 2) / 420;
        if (Math.abs(norm) < 1) return base - 16 * (1 - norm * norm);
        return base;
      }

      if (k === 'glacier') {
        // Smooth sculpted glacial ice hills & dips
        return base + Math.sin((x - 120) * 0.011) * 11;
      }

      if (k === 'volcano' || k === 'boss_caldera') {
        // Sloped basalt ridges rising toward the outer edges away from the lava pit
        const distCenter = Math.abs(x - this.width / 2);
        if (distCenter > 130) {
          const rise = Math.min(18, (distCenter - 130) * 0.055);
          return base - rise;
        }
        return base;
      }

      if (k === 'boss_nexus') {
        // Stepped golden temporal temple pedestal in center
        const d = Math.abs(x - this.width / 2);
        if (d < 105) return base - 18;
        if (d < 130) return base - 9;
        if (d < 155) return base - 9 * (1 - (d - 130) / 25);
        return base;
      }

      return base;
    }

    applyStageMechanics(dt, fighter, particles) {
      if (!fighter || fighter.state === 'ko') return;
      const k = this.stageKey;

      if (k === 'skyline') {
        // 2 constant Updraft Wind Vents on left & right!
        const inVent = (fighter.x > 110 && fighter.x < 195) || (fighter.x > 925 && fighter.x < 1010);
        if (inVent && fighter.y > 140) {
          fighter.vy -= (fighter.grounded ? 0 : 940) * dt;
          if (Math.random() < dt * 10) {
            particles.spawnDust(fighter.x, fighter.y - 10, 1, 90);
          }
        }
      } else if (k === 'foundry') {
        // Central glowing Forge Grate charges bonus energy!
        if (fighter.grounded && fighter.x > 460 && fighter.x < 660) {
          fighter.energy = Math.min(100, fighter.energy + 9 * dt);
          if (Math.random() < dt * 8) {
            particles.spawnHitSparks(fighter.x, fighter.y - 4, '#f97316', 1, 0, 140);
          }
        }
      } else if (k === 'citadel') {
        // 2 Arcane Speed Runes inlaid in the floor
        const onRune = fighter.grounded && ((fighter.x > 185 && fighter.x < 265) || (fighter.x > 855 && fighter.x < 935));
        if (onRune) {
          fighter.speedBuffTimer = Math.max(fighter.speedBuffTimer || 0, 0.45);
          if (Math.random() < dt * 8) {
            particles.spawnHitSparks(fighter.x, fighter.y - 4, '#a855f7', 1, 0, 130);
          }
        }
      } else if (k === 'hyper') {
        // Cyber Energy Strips boost dash recovery & emit gold sparks when running
        const onStrip = fighter.grounded && ((fighter.x > 220 && fighter.x < 420) || (fighter.x > 700 && fighter.x < 900));
        if (onStrip) {
          if (fighter.dashCooldown > 0) fighter.dashCooldown = Math.max(0, fighter.dashCooldown - dt * 0.6);
          if (Math.abs(fighter.vx) > 80 && Math.random() < dt * 10) {
            particles.spawnHitSparks(fighter.x, fighter.y - 3, '#facc15', 1, -Math.sign(fighter.vx), 160);
          }
        }
      } else if (k === 'boss_nexus') {
        // 2 Golden Time-Rift Zones accelerate energy charge
        const inRift = fighter.grounded && ((fighter.x > 170 && fighter.x < 270) || (fighter.x > 850 && fighter.x < 950));
        if (inRift) {
          fighter.energy = Math.min(100, fighter.energy + 11 * dt);
          if (Math.random() < dt * 8) {
            particles.spawnHitSparks(fighter.x, fighter.y - 6, '#facc15', 1, 0, 130);
          }
        }
      } else if (k === 'glacier') {
        // Frost sparkle particles when sliding on ice
        if (fighter.grounded && Math.abs(fighter.vx) > 120 && Math.random() < dt * 12) {
          particles.spawnHitSparks(fighter.x, fighter.y - 2, '#38bdf8', 1, -Math.sign(fighter.vx), 120);
        }
      } else if (k === 'moon' || k === 'boss_eclipse') {
        // Moon dust puffs when moving inside craters
        if (fighter.grounded && Math.abs(fighter.vx) > 80 && Math.random() < dt * 9) {
          particles.spawnDust(fighter.x, fighter.y, 1, 95);
        }
      }
    }

    getMaterialType() {
      const k = this.stageKey;
      if (k === 'volcano' || k === 'boss_caldera') return 'volcanic';
      if (k === 'glacier') return 'ice';
      if (k === 'bridge') return 'wood';
      if (k === 'skyline' || k === 'foundry') return 'metal';
      if (k === 'moon') return 'lunar';
      if (k === 'hyper' || k === 'boss_nexus') return 'circuit';
      return 'stone';
    }

    getStageTextures(ctx) {
      if (!this._texCache) this._texCache = {};
      if (this._texCache[this.stageKey]) return this._texCache[this.stageKey];
      if (typeof document === 'undefined' || !document.createElement) return null;

      const t = this.theme;
      const mat = this.getMaterialType();

      // 1) Floor procedural tile (64x64) — crisp high-contrast material textures
      const fc = document.createElement('canvas');
      fc.width = 64;
      fc.height = 64;
      const fctx = fc.getContext('2d');
      fctx.fillStyle = t.floor;
      fctx.fillRect(0, 0, 64, 64);

      if (mat === 'volcanic') {
        fctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        fctx.fillRect(0, 0, 32, 32);
        fctx.fillRect(32, 32, 32, 32);
        fctx.strokeStyle = 'rgba(249, 115, 22, 0.52)';
        fctx.lineWidth = 2;
        fctx.beginPath();
        fctx.moveTo(0, 18); fctx.lineTo(22, 26); fctx.lineTo(44, 14); fctx.lineTo(64, 24);
        fctx.moveTo(22, 26); fctx.lineTo(30, 52); fctx.lineTo(64, 48);
        fctx.stroke();
        fctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
        fctx.lineWidth = 0.8;
        fctx.stroke();
        fctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        for (let i = 0; i < 24; i++) fctx.fillRect((i * 19) % 62, (i * 29) % 62, 2, 2);
      } else if (mat === 'ice') {
        fctx.fillStyle = 'rgba(186, 230, 253, 0.14)';
        fctx.beginPath();
        fctx.moveTo(0, 0); fctx.lineTo(36, 0); fctx.lineTo(18, 32); fctx.closePath();
        fctx.fill();
        fctx.beginPath();
        fctx.moveTo(32, 32); fctx.lineTo(64, 20); fctx.lineTo(64, 64); fctx.closePath();
        fctx.fill();
        fctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
        fctx.lineWidth = 1.4;
        fctx.beginPath();
        fctx.moveTo(0, 64); fctx.lineTo(32, 0);
        fctx.moveTo(32, 64); fctx.lineTo(64, 0);
        fctx.moveTo(0, 28); fctx.lineTo(64, 44);
        fctx.stroke();
      } else if (mat === 'wood') {
        for (let y = 0; y < 64; y += 16) {
          fctx.fillStyle = y % 32 === 0 ? 'rgba(255, 230, 190, 0.07)' : 'rgba(0, 0, 0, 0.08)';
          fctx.fillRect(0, y, 64, 15);
          fctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
          fctx.fillRect(0, y + 15, 64, 1.5);
        }
        fctx.fillStyle = 'rgba(217, 119, 6, 0.45)';
        fctx.fillRect(10, 6, 3.5, 3.5); fctx.fillRect(46, 22, 3.5, 3.5); fctx.fillRect(22, 38, 3.5, 3.5); fctx.fillRect(52, 54, 3.5, 3.5);
      } else if (mat === 'metal') {
        fctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        for (let y = 0; y < 64; y += 4) fctx.fillRect(0, y, 64, 1.2);
        fctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
        fctx.lineWidth = 1.5;
        fctx.strokeRect(0.5, 0.5, 63, 31);
        fctx.strokeRect(0.5, 32.5, 63, 31);
        fctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        for (const [rx, ry] of [[6, 6], [56, 6], [6, 38], [56, 38]]) {
          fctx.beginPath(); fctx.arc(rx, ry, 2, 0, Math.PI * 2); fctx.fill();
        }
      } else if (mat === 'lunar') {
        // Textured regolith dust + detailed micro-craters
        fctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        for (let i = 0; i < 36; i++) fctx.fillRect((i * 13 + 5) % 62, (i * 29 + 3) % 62, 2, 2);
        fctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
        for (let i = 0; i < 20; i++) fctx.fillRect((i * 23 + 9) % 62, (i * 17 + 11) % 62, 2, 2);
        // Sculpted tile craters (highlight rim + dark interior)
        for (const [cx, cy, r] of [[18, 22, 9], [48, 46, 11], [46, 14, 5]]) {
          fctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
          fctx.beginPath(); fctx.arc(cx - 1, cy - 1, r + 1.5, 0, Math.PI * 2); fctx.fill();
          fctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
          fctx.beginPath(); fctx.arc(cx + 1, cy + 1, r * 0.82, 0, Math.PI * 2); fctx.fill();
        }
      } else if (mat === 'circuit') {
        fctx.strokeStyle = 'rgba(234, 179, 8, 0.34)';
        fctx.lineWidth = 1.5;
        fctx.beginPath();
        fctx.moveTo(0, 16); fctx.lineTo(20, 16); fctx.lineTo(28, 24); fctx.lineTo(64, 24);
        fctx.moveTo(12, 48); fctx.lineTo(38, 48); fctx.lineTo(46, 40); fctx.lineTo(64, 40);
        fctx.stroke();
        fctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
        fctx.beginPath(); fctx.arc(20, 16, 2.5, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(38, 48, 2.5, 0, Math.PI * 2); fctx.fill();
      } else {
        // Architectural stone blocks with light bevel & mortar
        fctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
        fctx.lineWidth = 1.2;
        fctx.strokeRect(0.5, 0.5, 31, 20);
        fctx.strokeRect(32.5, 0.5, 31, 20);
        fctx.strokeRect(-15.5, 21.5, 31, 20);
        fctx.strokeRect(16.5, 21.5, 31, 20);
        fctx.strokeRect(48.5, 21.5, 31, 20);
        fctx.strokeRect(0.5, 42.5, 31, 21);
        fctx.strokeRect(32.5, 42.5, 31, 21);
        fctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let i = 0; i < 24; i++) fctx.fillRect((i * 17) % 62, (i * 23) % 62, 2, 2);
      }

      // 2) Wall procedural tile (48x48)
      const wc = document.createElement('canvas');
      wc.width = 48;
      wc.height = 48;
      const wctx = wc.getContext('2d');
      wctx.fillStyle = t.wall;
      wctx.fillRect(0, 0, 48, 48);
      wctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      wctx.fillRect(0, 0, 48, 1);
      wctx.fillRect(0, 24, 48, 1);
      wctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
      wctx.fillRect(0, 23, 48, 1);
      wctx.fillRect(0, 47, 48, 1);
      wctx.fillRect(23, 0, 1, 24);
      wctx.fillRect(47, 24, 1, 24);

      const pack = {
        floor: ctx.createPattern(fc, 'repeat'),
        wall: ctx.createPattern(wc, 'repeat')
      };
      this._texCache[this.stageKey] = pack;
      return pack;
    }

    renderBackground(ctx) {
      const cx = this.width / 2;
      const t = this.theme;

      ctx.save();
      if (this.stageKey === 'dojo') {
        // Minimalist crimson sun disc & Torii-inspired geometric gate
        ctx.fillStyle = 'rgba(230, 57, 70, 0.1)';
        ctx.beginPath();
        ctx.arc(cx, 224, 124, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(23, 26, 33, 0.08)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(cx - 210, 148);
        ctx.lineTo(cx + 210, 148);
        ctx.moveTo(cx - 170, 186);
        ctx.lineTo(cx + 170, 186);
        ctx.moveTo(cx - 140, 148);
        ctx.lineTo(cx - 140, this.floorY);
        ctx.moveTo(cx + 140, 148);
        ctx.lineTo(cx + 140, this.floorY);
        ctx.stroke();
      } else if (this.stageKey === 'skyline') {
        // Minimalist geometric skyline monoliths
        const towers = [
          [110, 210, 90], [230, 150, 75], [340, 250, 85], [470, 115, 110],
          [620, 180, 95], [750, 140, 80], [870, 220, 100]
        ];
        ctx.fillStyle = 'rgba(37, 99, 235, 0.065)';
        for (const [x, y, w] of towers) {
          ctx.fillRect(x, y, w, this.floorY - y);
        }
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, 190, 140, Math.PI, Math.PI * 2);
        ctx.stroke();
      } else if (this.stageKey === 'bridge') {
        // Suspension bridge pylons & cables over abyss
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.14)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(220, 80);
        ctx.lineTo(220, this.floorY);
        ctx.moveTo(900, 80);
        ctx.lineTo(900, this.floorY);
        ctx.stroke();

        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 260);
        ctx.quadraticCurveTo(110, 190, 220, 95);
        ctx.quadraticCurveTo(cx, 330, 900, 95);
        ctx.quadraticCurveTo(1010, 190, 1120, 260);
        ctx.stroke();

        // Abyss warning chevrons at left & right drops
        ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
        for (const pit of this.pits) {
          ctx.fillRect(pit.x, this.floorY, pit.w, this.height - this.floorY);
        }
      } else if (this.stageKey === 'foundry') {
        // Geometric industrial forge arches & rotating gear motif
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.1)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, 250, 130, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, 250);
        ctx.rotate(this.time * 0.25);
        ctx.fillStyle = 'rgba(234, 88, 12, 0.09)';
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-10, -148, 20, 26);
        }
        ctx.restore();
      } else if (this.stageKey === 'glacier') {
        // Crisp geometric mountain prisms
        ctx.fillStyle = 'rgba(8, 145, 178, 0.08)';
        const peaks = [
          [80, 486, 260, 170, 440, 486],
          [320, 486, 560, 110, 800, 486],
          [660, 486, 860, 185, 1060, 486]
        ];
        for (const [x1, y1, x2, y2, x3, y3] of peaks) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.closePath();
          ctx.fill();
        }
        // Ice sheen on floor
        ctx.fillStyle = 'rgba(34, 211, 238, 0.18)';
        ctx.fillRect(this.leftWall, this.floorY - 4, this.rightWall - this.leftWall, 4);
      } else if (this.stageKey === 'citadel') {
        // Grand cathedral geometric diamond & monolith pillars
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.1)';
        ctx.lineWidth = 2.5;
        ctx.save();
        ctx.translate(cx, 235);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-115, -115, 230, 230);
        ctx.strokeRect(-72, -72, 144, 144);
        ctx.restore();

        ctx.fillStyle = 'rgba(124, 58, 237, 0.06)';
        ctx.fillRect(150, 40, 32, this.floorY - 40);
        ctx.fillRect(938, 40, 32, this.floorY - 40);
      } else if (this.stageKey === 'volcano') {
        // Volcanic silhouette + glowing lava pit below center
        ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
        ctx.beginPath();
        ctx.moveTo(180, this.floorY);
        ctx.lineTo(520, 120);
        ctx.lineTo(600, 120);
        ctx.lineTo(940, this.floorY);
        ctx.closePath();
        ctx.fill();
        // Glowing lava pit
        ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
        ctx.fillRect(455, this.floorY + 14, 210, this.height - this.floorY);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(455, this.floorY + 14, 210, 4);
      } else if (this.stageKey === 'moon') {
        // Crisp stars + geometric planet
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        for (let i = 0; i < 28; i++) {
          const sx = (i * 197 + 73) % this.width;
          const sy = (i * 89 + 31) % 360;
          ctx.fillRect(sx, sy, (i % 3) + 1.5, (i % 3) + 1.5);
        }
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.beginPath();
        ctx.arc(cx, 180, 110, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, 180, 185, 34, -0.22, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.stageKey === 'hyper') {
        // Pulsing golden tournament rings
        const pulse = Math.sin(this.time * 3) * 10;
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.18)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, 245, 120 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.1)';
        ctx.beginPath();
        ctx.arc(cx, 245, 190 - pulse, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.stageKey === 'boss_caldera') {
        // Vulkanus' Obsidian Magma Throne: glowing magma pillars & boss crown rune
        ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
        ctx.fillRect(150, 40, 28, this.floorY - 40);
        ctx.fillRect(942, 40, 28, this.floorY - 40);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 120, 260);
        ctx.lineTo(cx, 110);
        ctx.lineTo(cx + 120, 260);
        ctx.closePath();
        ctx.stroke();
        // Glowing central lava pit
        ctx.fillStyle = 'rgba(239, 68, 68, 0.65)';
        ctx.fillRect(455, this.floorY + 14, 210, this.height - this.floorY);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(455, this.floorY + 14, 210, 5);
      } else if (this.stageKey === 'boss_eclipse') {
        // Astra's Lunar Eclipse: dark disc with glowing indigo corona & stars
        ctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
        for (let i = 0; i < 36; i++) {
          ctx.fillRect((i * 197 + 51) % this.width, (i * 83 + 29) % 380, 2, 2);
        }
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.55)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, 195, 116, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#090b1a';
        ctx.beginPath();
        ctx.arc(cx, 195, 110, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.stageKey === 'boss_nexus') {
        // Chronos' Time Nexus: giant live rotating geometric clockwork!
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.24)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, 230, 165, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, 230, 125, 0, Math.PI * 2);
        ctx.stroke();
        // Live clock hands
        ctx.save();
        ctx.translate(cx, 230);
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
        ctx.lineWidth = 5;
        ctx.rotate(this.time * 0.4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -110);
        ctx.stroke();
        ctx.rotate(this.time * 1.1);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -150);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    render(ctx, fighters) {
      const t = this.theme;
      const tex = this.getStageTextures(ctx);

      // Rich atmospheric background gradient + subtle studio vignette
      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, this.width, this.height);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, this.floorY);
      skyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      skyGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      skyGrad.addColorStop(1, 'rgba(15, 23, 42, 0.12)');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, this.width, this.floorY);

      // Subtle architectural grid
      ctx.save();
      ctx.strokeStyle = t.grid;
      ctx.lineWidth = 1;
      for (let x = 80; x < this.width; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.floorY);
        ctx.stroke();
      }
      for (let y = 80; y < this.floorY; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }

      this.renderBackground(ctx);

      // Side boundary pillars with procedural masonry texture & ambient occlusion shadow
      if (this.leftWall > 0) {
        ctx.fillStyle = tex && tex.wall ? tex.wall : t.wall;
        ctx.fillRect(0, 0, this.leftWall, this.height);
        ctx.fillRect(this.rightWall, 0, this.width - this.rightWall, this.height);

        // Soft ambient occlusion cast inward from walls
        const leftAO = ctx.createLinearGradient(this.leftWall, 0, this.leftWall + 22, 0);
        leftAO.addColorStop(0, 'rgba(15, 23, 42, 0.14)');
        leftAO.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = leftAO;
        ctx.fillRect(this.leftWall, 0, 22, this.floorY);

        const rightAO = ctx.createLinearGradient(this.rightWall, 0, this.rightWall - 22, 0);
        rightAO.addColorStop(0, 'rgba(15, 23, 42, 0.14)');
        rightAO.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = rightAO;
        ctx.fillRect(this.rightWall - 22, 0, 22, this.floorY);

        ctx.strokeStyle = t.wallLine;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.leftWall, 0);
        ctx.lineTo(this.leftWall, this.floorY);
        ctx.moveTo(this.rightWall, 0);
        ctx.lineTo(this.rightWall, this.floorY);
        ctx.stroke();
      }

      // Platforms (static or moving) with beveled metallic/stone texture
      for (const p of this.platforms) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.beginPath();
        ctx.roundRect(p.x + 5, p.y + 7, p.w, p.h, 4);
        ctx.fill();

        ctx.fillStyle = tex && tex.floor ? tex.floor : t.floor;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 4);
        ctx.fill();

        // Top specular bevel highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(p.x + 4, p.y + 1, p.w - 8, 2);

        // Accent inlay stripe
        ctx.fillStyle = p.moveX || p.moveY ? t.floorLine : t.accent;
        ctx.globalAlpha = p.moveX || p.moveY ? 0.95 : 0.65;
        ctx.fillRect(p.x + 12, p.y + 4, p.w - 24, 2.5);
        ctx.globalAlpha = 1;

        // End rivets
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(p.x + 7, p.y + p.h * 0.55, 1.5, 0, Math.PI * 2);
        ctx.arc(p.x + p.w - 7, p.y + p.h * 0.55, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main floor segments traced along exact walkable terrain heightmap (getFloorY)!
      const drawFloorSeg = (sx, sw) => {
        const endX = sx + sw;
        const step = 8;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(sx, this.height);
        for (let x = sx; x <= endX; x += step) {
          ctx.lineTo(x, this.getFloorY(x));
        }
        ctx.lineTo(endX, this.getFloorY(endX));
        ctx.lineTo(endX, this.height);
        ctx.closePath();

        ctx.fillStyle = tex && tex.floor ? tex.floor : t.floor;
        ctx.fill();

        // Depth shadow gradient inside floor body
        const fg = ctx.createLinearGradient(0, this.floorY, 0, this.height);
        fg.addColorStop(0, 'rgba(0, 0, 0, 0)');
        fg.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
        ctx.fillStyle = fg;
        ctx.fill();
        ctx.restore();

        // Specular top terrain lip along exact contour
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = sx; x <= endX; x += step) {
          const fy = this.getFloorY(x);
          if (x === sx) ctx.moveTo(x, fy);
          else ctx.lineTo(x, fy);
        }
        ctx.lineTo(endX, this.getFloorY(endX));
        ctx.stroke();

        // Colored accent trim following the exact terrain contour
        ctx.strokeStyle = t.floorLine;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = sx + 4; x <= endX - 4; x += step) {
          const fy = this.getFloorY(x) + 7;
          if (x === sx + 4) ctx.moveTo(x, fy);
          else ctx.lineTo(x, fy);
        }
        ctx.stroke();
      };

      if (this.pits.length === 0) {
        drawFloorSeg(0, this.width);
      } else {
        let cursor = 0;
        const sortedPits = this.pits.slice().sort((a, b) => a.x - b.x);
        for (const pit of sortedPits) {
          if (pit.x > cursor) drawFloorSeg(cursor, pit.x - cursor);
          cursor = pit.x + pit.w;
        }
        if (cursor < this.width) drawFloorSeg(cursor, this.width - cursor);
      }

      // Jump Pads (Sprungfelder) with glowing energy core
      for (const j of this.jumpPads) {
        const lift = j.pulse * 6;
        ctx.fillStyle = t.floor;
        ctx.beginPath();
        ctx.roundRect(j.x, j.y - lift, j.w, 10 + lift, 3);
        ctx.fill();

        const padGlow = ctx.createLinearGradient(j.x, j.y - lift, j.x + j.w, j.y - lift);
        padGlow.addColorStop(0, t.accent);
        padGlow.addColorStop(0.5, '#ffffff');
        padGlow.addColorStop(1, t.accent);
        ctx.fillStyle = padGlow;
        ctx.fillRect(j.x + 6, j.y - lift, j.w - 12, 4);

        // Animated upward chevron indicator
        ctx.strokeStyle = t.accent;
        ctx.lineWidth = 2.2;
        const mid = j.x + j.w / 2;
        const cy = j.y - 12 - lift - Math.sin(this.time * 6) * 2.5;
        ctx.beginPath();
        ctx.moveTo(mid - 9, cy + 5);
        ctx.lineTo(mid, cy - 3);
        ctx.lineTo(mid + 9, cy + 5);
        ctx.stroke();
      }

      // Contact shadows under fighters
      this.renderStageFeatures(ctx);
      if (fighters) {
        for (const f of fighters) {
          const shadowY = this.findSurfaceBelow(f.x, f.y);
          if (shadowY === null) continue;
          const dist = Math.max(0, shadowY - f.y);
          const scale = Math.max(0.25, 1 - dist / 260);
          ctx.fillStyle = `rgba(23, 26, 33, ${0.18 * scale})`;
          ctx.beginPath();
          ctx.ellipse(f.x, shadowY + 1, 26 * scale, 5 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    renderStageFeatures(ctx) {
      const k = this.stageKey;
      ctx.save();

      if (k === 'moon') {
        // Real walkable 3D Moon Craters (shaded inner depth + sunlit crater rim + boulders + floating moon dust!)
        const craters = [
          [240, 74, 24],
          [560, 92, 28],
          [880, 74, 24]
        ];
        for (const [cx, r, depth] of craters) {
          // Dark depth shading inside the walkable crater bowl
          const cg = ctx.createLinearGradient(cx, this.floorY, cx, this.floorY + depth + 6);
          cg.addColorStop(0, 'rgba(2, 6, 23, 0.12)');
          cg.addColorStop(1, 'rgba(2, 6, 23, 0.55)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.moveTo(cx - r, this.floorY);
          ctx.quadraticCurveTo(cx, this.floorY + depth * 1.9, cx + r, this.floorY);
          ctx.closePath();
          ctx.fill();
        }
        // Small lunar boulders outside craters
        ctx.fillStyle = '#475569';
        for (const [bx, bw, bh] of [[105, 16, 8], [395, 14, 7], [715, 18, 9], [1015, 15, 8]]) {
          const by = this.getFloorY(bx + bw / 2);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + bw * 0.25, by - bh);
          ctx.lineTo(bx + bw * 0.8, by - bh * 0.85);
          ctx.lineTo(bx + bw, by);
          ctx.closePath();
          ctx.fill();
        }
        // Floating low-gravity moon dust motes
        ctx.fillStyle = 'rgba(226, 232, 240, 0.42)';
        for (let i = 0; i < 22; i++) {
          const mx = (i * 79 + Math.sin(this.time * 0.7 + i) * 24) % this.width;
          const my = this.floorY - 12 - ((this.time * 18 + i * 37) % 340);
          ctx.fillRect(mx, my, 2.5, 2.5);
        }
      } else if (k === 'dojo') {
        // Drifting pink Sakura cherry blossom petals + glowing red lanterns!
        for (const lx of [150, 970]) {
          ctx.strokeStyle = '#171a21';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 36); ctx.stroke();
          ctx.fillStyle = 'rgba(230, 57, 70, 0.22)';
          ctx.beginPath(); ctx.arc(lx, 54, 28, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e63946';
          ctx.beginPath(); ctx.roundRect(lx - 11, 36, 22, 30, 8); ctx.fill();
          ctx.fillStyle = '#171a21';
          ctx.fillRect(lx - 8, 34, 16, 4);
          ctx.fillRect(lx - 8, 65, 16, 4);
        }
        ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
        for (let i = 0; i < 14; i++) {
          const px = ((this.time * 38 + i * 97) % (this.width - 120)) + 60;
          const py = ((this.time * 28 + i * 53) % (this.floorY - 20)) + 10;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(this.time * 1.4 + i);
          ctx.beginPath();
          ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (k === 'glacier') {
        // Shimmering Aurora Borealis + hanging icicles under platforms + snowfall!
        const aurora = ctx.createLinearGradient(120, 40, 980, 140);
        aurora.addColorStop(0, 'rgba(34, 211, 238, 0)');
        aurora.addColorStop(0.35, 'rgba(34, 211, 238, 0.16)');
        aurora.addColorStop(0.65, 'rgba(52, 211, 153, 0.18)');
        aurora.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = aurora;
        ctx.beginPath();
        ctx.moveTo(80, 80 + Math.sin(this.time) * 14);
        ctx.quadraticCurveTo(560, 20 + Math.cos(this.time * 0.8) * 18, 1040, 95);
        ctx.lineTo(1040, 145);
        ctx.quadraticCurveTo(560, 80, 80, 130);
        ctx.closePath();
        ctx.fill();

        // Hanging icicles under platforms
        ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
        for (const p of this.platforms) {
          for (let ix = p.x + 14; ix < p.x + p.w - 14; ix += 26) {
            const len = 10 + ((ix * 7) % 12);
            ctx.beginPath();
            ctx.moveTo(ix - 4, p.y + p.h);
            ctx.lineTo(ix + 4, p.y + p.h);
            ctx.lineTo(ix, p.y + p.h + len);
            ctx.closePath();
            ctx.fill();
          }
        }
        // Softly falling snowflakes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        for (let i = 0; i < 20; i++) {
          const sx = (i * 67 + Math.sin(this.time * 1.2 + i) * 18 + this.width) % this.width;
          const sy = (this.time * 42 + i * 39) % this.floorY;
          ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (k === 'volcano' || k === 'boss_caldera') {
        // Animated bubbling lava + rising hot forge embers & jagged obsidian rocks!
        for (let i = 0; i < 6; i++) {
          const bx = 472 + i * 34;
          const phase = (this.time * 1.8 + i * 0.9) % 1;
          ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
          ctx.beginPath();
          ctx.arc(bx, this.floorY + 18 - phase * 10, 3 + Math.sin(phase * Math.PI) * 5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Rising glowing embers
        for (let i = 0; i < 18; i++) {
          const ex = (i * 63 + Math.sin(this.time * 2 + i) * 20) % this.width;
          const ey = this.floorY - ((this.time * 65 + i * 41) % (this.floorY - 30));
          ctx.fillStyle = i % 2 === 0 ? 'rgba(249, 115, 22, 0.75)' : 'rgba(253, 224, 71, 0.7)';
          ctx.fillRect(ex, ey, 3, 3);
        }
      } else if (k === 'foundry') {
        // Glowing central Forge Grate (charges +2x Energy!) + rising forge sparks + hazard stripes
        const grateGlow = 0.28 + Math.sin(this.time * 5) * 0.12;
        ctx.fillStyle = `rgba(249, 115, 22, ${grateGlow})`;
        ctx.fillRect(460, this.floorY - 4, 200, 10);
        for (let gx = 468; gx < 656; gx += 18) {
          ctx.fillStyle = '#171a21';
          ctx.fillRect(gx, this.floorY - 2, 6, 8);
        }
        for (let i = 0; i < 20; i++) {
          const ex = (i * 71 + Math.sin(this.time * 2.4 + i) * 14) % this.width;
          const ey = this.floorY - ((this.time * 75 + i * 37) % 360);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.78)';
          ctx.fillRect(ex, ey, 2.8, 2.8);
        }
        ctx.fillStyle = 'rgba(234, 179, 8, 0.55)';
        for (let hx = this.leftWall + 8; hx < this.rightWall - 24; hx += 36) {
          ctx.fillRect(hx, this.floorY + 14, 16, 4);
        }
      } else if (k === 'skyline') {
        // 2 Updraft Wind Vents on left & right (visible air columns + grates!)
        for (const vx of [110, 925]) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fillRect(vx, this.floorY - 3, 85, 6);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
          ctx.lineWidth = 2;
          for (let i = 0; i < 5; i++) {
            const wx = vx + 10 + i * 16;
            const wy = this.floorY - 12 - ((this.time * 165 + i * 48) % 210);
            ctx.beginPath();
            ctx.moveTo(wx, wy);
            ctx.lineTo(wx, wy - 26);
            ctx.stroke();
          }
        }
        // Lit skyscraper windows & distant hover-traffic light streaks!
        const towers = [[110, 210, 90], [230, 150, 75], [340, 250, 85], [470, 115, 110], [620, 180, 95], [750, 140, 80], [870, 220, 100]];
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        for (const [tx, ty, tw] of towers) {
          for (let wy = ty + 14; wy < this.floorY - 24; wy += 22) {
            for (let wx = tx + 10; wx < tx + tw - 14; wx += 18) {
              if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 8, 10);
            }
          }
        }
        // Moving hover-traffic streaks
        for (let i = 0; i < 4; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const lx = ((this.time * (95 + i * 25) * dir + i * 290) % this.width + this.width) % this.width;
          const ly = 90 + i * 52;
          ctx.fillStyle = dir > 0 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(230, 57, 70, 0.4)';
          ctx.fillRect(lx, ly, 26, 2.5);
        }
      } else if (k === 'bridge') {
        // Hazard drop-off stripes & rising canyon mist in Ring-Out pits!
        ctx.fillStyle = 'rgba(245, 158, 11, 0.72)';
        ctx.fillRect(150, this.floorY, 14, 5);
        ctx.fillRect(956, this.floorY, 14, 5);
        for (const pit of this.pits) {
          const mist = ctx.createLinearGradient(0, this.floorY, 0, this.height);
          mist.addColorStop(0, 'rgba(255, 247, 237, 0)');
          mist.addColorStop(1, 'rgba(217, 119, 6, 0.25)');
          ctx.fillStyle = mist;
          ctx.fillRect(pit.x, this.floorY, pit.w, this.height - this.floorY);
        }
      } else if (k === 'citadel' || k === 'boss_eclipse') {
        // Glowing Speed Runes on Citadel floor!
        if (k === 'citadel') {
          for (const rx of [225, 895]) {
            const pulse = 0.35 + Math.sin(this.time * 4.5) * 0.18;
            ctx.fillStyle = `rgba(168, 85, 247, ${pulse})`;
            ctx.beginPath();
            ctx.ellipse(rx, this.floorY, 38, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
        // Floating arcane crystals / obsidian monolith shards
        const color = k === 'citadel' ? 'rgba(168, 85, 247, 0.45)' : 'rgba(129, 140, 248, 0.5)';
        ctx.fillStyle = color;
        for (let i = 0; i < 6; i++) {
          const cx = 140 + i * 168;
          const cy = 120 + (i % 2) * 55 + Math.sin(this.time * 2 + i) * 9;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 14);
          ctx.lineTo(cx + 7, cy);
          ctx.lineTo(cx, cy + 14);
          ctx.lineTo(cx - 7, cy);
          ctx.closePath();
          ctx.fill();
        }
      } else if (k === 'boss_nexus' || k === 'hyper') {
        // Glowing Energy/Time-Rift Zones on floor
        const zones = k === 'hyper' ? [[220, 200], [700, 200]] : [[170, 100], [850, 100]];
        for (const [zx, zw] of zones) {
          const pulse = 0.25 + Math.sin(this.time * 5) * 0.12;
          ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
          ctx.fillRect(zx, this.floorY - 3, zw, 6);
        }
        // Interlocking golden corner gears / cyber energy nodes
        for (const [gx, gy, dir] of [[160, 140, 1], [960, 140, -1]]) {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(this.time * 0.7 * dir);
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.28)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < 8; i++) {
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = 'rgba(234, 179, 8, 0.26)';
            ctx.fillRect(-4, -44, 8, 12);
          }
          ctx.restore();
        }
      }

      ctx.restore();
    }

    findSurfaceBelow(x, y) {
      let best = this.isOverPit(x) ? null : this.getFloorY(x);
      for (const p of this.platforms) {
        if (x >= p.x - 10 && x <= p.x + p.w + 10 && y <= p.y + 6 && (best === null || p.y < best)) {
          best = p.y;
        }
      }
      return best;
    }
  }

  ns.STAGES = STAGES;
  ns.Arena = Arena;
})(window.EdgeDuel);
