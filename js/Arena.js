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

      // 1) Floor procedural tile (64x64)
      const fc = document.createElement('canvas');
      fc.width = 64;
      fc.height = 64;
      const fctx = fc.getContext('2d');
      fctx.fillStyle = t.floor;
      fctx.fillRect(0, 0, 64, 64);

      if (mat === 'volcanic') {
        fctx.strokeStyle = 'rgba(249, 115, 22, 0.32)';
        fctx.lineWidth = 1.5;
        fctx.beginPath();
        fctx.moveTo(0, 18); fctx.lineTo(22, 26); fctx.lineTo(44, 14); fctx.lineTo(64, 24);
        fctx.moveTo(22, 26); fctx.lineTo(30, 52); fctx.lineTo(64, 48);
        fctx.stroke();
        fctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let i = 0; i < 18; i++) fctx.fillRect((i * 19) % 62, (i * 29) % 62, 2, 2);
      } else if (mat === 'ice') {
        fctx.strokeStyle = 'rgba(186, 230, 253, 0.24)';
        fctx.lineWidth = 1.2;
        fctx.beginPath();
        fctx.moveTo(0, 64); fctx.lineTo(32, 0);
        fctx.moveTo(32, 64); fctx.lineTo(64, 0);
        fctx.moveTo(0, 28); fctx.lineTo(64, 44);
        fctx.stroke();
        fctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
        fctx.beginPath();
        fctx.moveTo(8, 8); fctx.lineTo(24, 8); fctx.lineTo(14, 24); fctx.closePath();
        fctx.fill();
      } else if (mat === 'wood') {
        fctx.strokeStyle = 'rgba(255, 240, 210, 0.11)';
        fctx.lineWidth = 1;
        for (let y = 8; y < 64; y += 16) {
          fctx.beginPath(); fctx.moveTo(0, y); fctx.lineTo(64, y); fctx.stroke();
        }
        fctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
        fctx.fillRect(0, 15, 64, 1.5);
        fctx.fillRect(0, 31, 64, 1.5);
        fctx.fillRect(0, 47, 64, 1.5);
        fctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
        fctx.fillRect(10, 6, 3, 3); fctx.fillRect(46, 22, 3, 3); fctx.fillRect(22, 38, 3, 3);
      } else if (mat === 'metal') {
        fctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        for (let y = 0; y < 64; y += 4) fctx.fillRect(0, y, 64, 1);
        fctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        fctx.strokeRect(0.5, 0.5, 63, 31);
        fctx.strokeRect(0.5, 32.5, 63, 31);
        fctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        for (const [rx, ry] of [[6, 6], [56, 6], [6, 38], [56, 38]]) {
          fctx.beginPath(); fctx.arc(rx, ry, 1.6, 0, Math.PI * 2); fctx.fill();
        }
      } else if (mat === 'lunar') {
        fctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        fctx.beginPath(); fctx.arc(18, 22, 7, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(48, 46, 9, 0, Math.PI * 2); fctx.fill();
        fctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        fctx.beginPath(); fctx.arc(19, 23, 5, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(49, 47, 7, 0, Math.PI * 2); fctx.fill();
      } else if (mat === 'circuit') {
        fctx.strokeStyle = 'rgba(234, 179, 8, 0.22)';
        fctx.lineWidth = 1.2;
        fctx.beginPath();
        fctx.moveTo(0, 16); fctx.lineTo(20, 16); fctx.lineTo(28, 24); fctx.lineTo(64, 24);
        fctx.moveTo(12, 48); fctx.lineTo(38, 48); fctx.lineTo(46, 40); fctx.lineTo(64, 40);
        fctx.stroke();
        fctx.fillStyle = 'rgba(234, 179, 8, 0.45)';
        fctx.beginPath(); fctx.arc(20, 16, 2.2, 0, Math.PI * 2); fctx.fill();
        fctx.beginPath(); fctx.arc(38, 48, 2.2, 0, Math.PI * 2); fctx.fill();
      } else {
        // Architectural stone blocks
        fctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        fctx.lineWidth = 1;
        fctx.strokeRect(0.5, 0.5, 31, 20);
        fctx.strokeRect(32.5, 0.5, 31, 20);
        fctx.strokeRect(-15.5, 21.5, 31, 20);
        fctx.strokeRect(16.5, 21.5, 31, 20);
        fctx.strokeRect(48.5, 21.5, 31, 20);
        fctx.strokeRect(0.5, 42.5, 31, 21);
        fctx.strokeRect(32.5, 42.5, 31, 21);
        fctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let i = 0; i < 20; i++) fctx.fillRect((i * 17) % 62, (i * 23) % 62, 2, 2);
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

      // Main floor segments with procedural material texture + top specular lip
      const drawFloorSeg = (sx, sw) => {
        ctx.fillStyle = tex && tex.floor ? tex.floor : t.floor;
        ctx.fillRect(sx, this.floorY, sw, this.height - this.floorY);
        // Specular top bevel
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.fillRect(sx, this.floorY, sw, 2);
        // Accent trim line
        ctx.fillStyle = t.floorLine;
        ctx.fillRect(sx + 4, this.floorY + 7, Math.max(0, sw - 8), 3);
        // Lower depth gradient
        const fg = ctx.createLinearGradient(0, this.floorY + 12, 0, this.height);
        fg.addColorStop(0, 'rgba(0, 0, 0, 0)');
        fg.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
        ctx.fillStyle = fg;
        ctx.fillRect(sx, this.floorY + 12, sw, this.height - this.floorY - 12);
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

    findSurfaceBelow(x, y) {
      let best = this.isOverPit(x) ? null : this.floorY;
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
