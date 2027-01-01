window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const GRAVITY = 2100;
  const MOVE_SPEED = 365;
  const JUMP_VEL = -760;
  const DASH_SPEED = 860;
  const DASH_DURATION = 0.14;
  const DASH_COOLDOWN = 0.65;
  const PARRY_WINDOW = 0.15;

  const MOVES = {
    light1: {
      name: 'light1',
      damage: 8,
      knockbackX: 220,
      knockbackY: -90,
      startup: 0.075,
      active: 0.085,
      recovery: 0.14,
      reach: 74,
      height: 54,
      hitstun: 0.22,
      hitstop: 0.045,
      energyGain: 12,
      heavy: false,
      guardDamage: 14,
      lunge: 90
    },
    light2: {
      name: 'light2',
      damage: 9,
      knockbackX: 250,
      knockbackY: -120,
      startup: 0.07,
      active: 0.09,
      recovery: 0.15,
      reach: 78,
      height: 58,
      hitstun: 0.24,
      hitstop: 0.05,
      energyGain: 14,
      heavy: false,
      guardDamage: 16,
      lunge: 120
    },
    light3: {
      name: 'light3',
      damage: 12,
      knockbackX: 430,
      knockbackY: -260,
      startup: 0.09,
      active: 0.1,
      recovery: 0.24,
      reach: 86,
      height: 66,
      hitstun: 0.34,
      hitstop: 0.075,
      energyGain: 18,
      heavy: true,
      guardDamage: 24,
      lunge: 170
    },
    heavy: {
      name: 'heavy',
      damage: 19,
      knockbackX: 540,
      knockbackY: -310,
      startup: 0.22,
      active: 0.11,
      recovery: 0.32,
      reach: 98,
      height: 76,
      hitstun: 0.42,
      hitstop: 0.1,
      energyGain: 22,
      heavy: true,
      guardDamage: 52,
      lunge: 220
    },
    overdrive: {
      name: 'overdrive',
      damage: 28,
      knockbackX: 680,
      knockbackY: -360,
      startup: 0.15,
      active: 0.16,
      recovery: 0.3,
      reach: 124,
      height: 86,
      hitstun: 0.55,
      hitstop: 0.13,
      energyGain: 0,
      heavy: true,
      guardDamage: 85,
      lunge: 620
    }
  };

  class Fighter {
    constructor(id, name, color, darkColor, startX, facing, controls) {
      this.id = id;
      this.name = name;
      this.color = color;
      this.darkColor = darkColor;
      this.startX = startX;
      this.startFacing = facing;
      this.controls = controls;

      this.w = 40;
      this.h = 74;
      this.maxHp = 100;
      this.maxGuard = 100;
      this.roundsWon = 0;

      this.weaponKey = 'katana';
      this.weapon = ns.getWeapon('katana');
      this.moves = ns.buildWeaponMoves(MOVES, 'katana');

      this.characterKey = 'karmesin';
      this.character = ns.getCharacter ? ns.getCharacter('karmesin') : {
        key: 'karmesin', name, baseHp: 100, speedMult: 1, dashCooldownMult: 1,
        dashInvulnBonus: 0, guardMult: 1, energyMult: 1, parryEnergy: 35, counterBonus: 0.25, comboHeal: 0, visorStyle: 'classic'
      };

      this.synergy = null;
      this.refreshSynergy();
      this.reset(startX, 486, facing);
    }

    refreshSynergy() {
      this.synergy = ns.getSecretSynergy ? ns.getSecretSynergy(this.characterKey, this.weaponKey) : null;
      const base = ns.buildWeaponMoves(MOVES, this.weaponKey);
      if (this.synergy) {
        const s = this.synergy;
        for (const m of Object.values(base)) {
          if (s.damageMult) m.damage = Math.round(m.damage * s.damageMult);
          if (s.reachMult) m.reach = Math.round(m.reach * s.reachMult);
          if (s.knockbackMult) m.knockbackX = Math.round(m.knockbackX * s.knockbackMult);
          if (s.guardMult) m.guardDamage = Math.round(m.guardDamage * s.guardMult);
        }
      }
      this.moves = base;
    }

    setCharacter(charKey, keepColor = false) {
      if (!ns.getCharacter) return;
      const ch = ns.getCharacter(charKey);
      this.characterKey = ch.key;
      this.character = ch;
      this.name = ch.name;
      if (!keepColor) {
        this.color = ch.color;
        this.darkColor = ch.darkColor;
      }
      this.maxHp = ch.baseHp;
      this.maxGuard = Math.round(100 * ch.guardMult);
      this.refreshSynergy();
    }

    setWeapon(weaponKey) {
      this.weaponKey = ns.WEAPONS[weaponKey] ? weaponKey : 'katana';
      this.weapon = ns.getWeapon(this.weaponKey);
      this.refreshSynergy();
    }

    reset(x, y, facing) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing;
      this.grounded = true;
      this.jumpsLeft = this.weapon ? this.weapon.maxJumps : 2;

      this.hp = this.maxHp;
      this.energy = 0;
      this.guard = this.maxGuard;
      this.bleedTimer = 0;
      this.bleedTickTimer = 0;
      this.freezeTimer = 0;
      this.powerBuffTimer = 0;
      this.speedBuffTimer = 0;
      this.shieldBuffTimer = 0;
      this.curseTimer = 0;
      this.levelDmgMult = this.levelDmgMult || 1;
      this.levelEnergyMult = this.levelEnergyMult || 1;

      this.state = 'idle'; // idle | run | jump | block | attack | dash | hitstun | stunned | ko
      this.stateTimer = 0;
      this.blockHeldTime = 0;
      this.parryTimer = 0;
      this.invulnTimer = 0;
      this.dashCooldown = 0;
      this.afterimageTimer = 0;

      // Attack / Combo
      this.currentMove = null;
      this.moveTime = 0;
      this.moveHasHit = false;
      this.comboStep = 0;
      this.comboWindow = 0;
      this.bufferedAction = null;
      this.bufferTimer = 0;

      // Visual juice
      this.scaleX = 1;
      this.scaleY = 1;
      this.flashTimer = 0;
      this.comboCounter = 0;
      this.comboDisplayTimer = 0;
      this.dropThroughTimer = 0;
    }

    buffer(action) {
      this.bufferedAction = action;
      this.bufferTimer = 0.14;
    }

    canAct() {
      return this.state === 'idle' || this.state === 'run' || this.state === 'jump' || this.state === 'block';
    }

    update(dt, input, opponent, arena, particles, sound, spawnProjectile) {
      this._sound = sound;
      // Timers
      if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.parryTimer > 0) this.parryTimer = Math.max(0, this.parryTimer - dt);
      if (this.flashTimer > 0) this.flashTimer = Math.max(0, this.flashTimer - dt);
      if (this.comboWindow > 0) {
        this.comboWindow -= dt;
        if (this.comboWindow <= 0) this.comboStep = 0;
      }
      if (this.comboDisplayTimer > 0) {
        this.comboDisplayTimer -= dt;
        if (this.comboDisplayTimer <= 0) this.comboCounter = 0;
      }
      if (this.bufferTimer > 0) {
        this.bufferTimer -= dt;
        if (this.bufferTimer <= 0) this.bufferedAction = null;
      }
      if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;

      // Smooth squash & stretch recovery
      this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 16);
      this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 16);

      // Guard regeneration when not blocking
      if (this.state !== 'block' && this.state !== 'stunned' && this.guard < this.maxGuard) {
        this.guard = Math.min(this.maxGuard, this.guard + 24 * dt);
      }

      // Passive slight energy trickle in active combat (boosted on Hyper-Arena, Character, Synergy, Level & Env!)
      if (this.state !== 'ko') {
        const charE = this.character ? this.character.energyMult : 1;
        const synE = this.synergy && this.synergy.energyMult ? this.synergy.energyMult : 1;
        const lvlE = this.levelEnergyMult || 1;
        const envE = arena.envEnergyMult || 1;
        this.energy = Math.min(100, this.energy + 1.8 * (arena.energyMult || 1) * charE * synE * lvlE * envE * dt);
      }

      if (this.freezeTimer > 0) this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if (this.powerBuffTimer > 0) this.powerBuffTimer = Math.max(0, this.powerBuffTimer - dt);
      if (this.speedBuffTimer > 0) this.speedBuffTimer = Math.max(0, this.speedBuffTimer - dt);
      if (this.shieldBuffTimer > 0) this.shieldBuffTimer = Math.max(0, this.shieldBuffTimer - dt);
      if (this.curseTimer > 0) this.curseTimer = Math.max(0, this.curseTimer - dt);

      // Katana Bleed DoT
      if (this.bleedTimer > 0 && this.state !== 'ko') {
        this.bleedTimer -= dt;
        this.bleedTickTimer -= dt;
        if (this.bleedTickTimer <= 0) {
          this.bleedTickTimer = 0.42;
          this.hp = Math.max(1, this.hp - 1);
          particles.spawnHitSparks(this.x, this.y - this.h * 0.5, '#e63946', 4, 0, 150);
        }
      }

      const moveLeft = input.isDown(this.controls.left);
      const moveRight = input.isDown(this.controls.right);
      const holdBlock = input.isDown(this.controls.block);
      const pressedJump = input.wasPressed(this.controls.jump);
      const pressedBlock = input.wasPressed(this.controls.block);
      const pressedLight = input.wasPressed(this.controls.light);
      const pressedHeavy = input.wasPressed(this.controls.heavy);
      const pressedDash = input.wasPressed(this.controls.dash);
      const pressedSpecial = input.wasPressed(this.controls.special);

      if (pressedLight) this.buffer('light');
      else if (pressedHeavy) this.buffer('heavy');
      else if (pressedSpecial) this.buffer('special');
      else if (pressedDash) this.buffer('dash');

      // State Machine
      if (this.state === 'ko') {
        this.vx *= Math.pow(0.05, dt);
        this.applyPhysics(dt, arena, particles);
        return;
      }

      if (this.state === 'hitstun' || this.state === 'stunned') {
        this.stateTimer -= dt;
        this.vx *= Math.pow(this.grounded ? 0.008 : 0.35, dt);
        if (this.stateTimer <= 0) {
          this.state = this.grounded ? 'idle' : 'jump';
        }
        this.applyPhysics(dt, arena, particles);
        return;
      }

      if (this.state === 'dash') {
        this.stateTimer -= dt;
        this.afterimageTimer -= dt;
        if (this.afterimageTimer <= 0) {
          particles.spawnAfterimage(this.x, this.y, this.w, this.h, this.color, this.facing, 1.15, 0.88);
          this.afterimageTimer = 0.032;
        }
        this.vy = 0;
        if (this.stateTimer <= 0) {
          this.vx *= 0.38;
          this.state = this.grounded ? 'idle' : 'jump';
        }
        this.applyPhysics(dt, arena, particles);
        return;
      }

      if (this.state === 'attack') {
        this.moveTime += dt;
        const m = this.currentMove;
        const total = m.startup + m.active + m.recovery;

        // Slight friction during attack
        this.vx *= Math.pow(this.grounded ? 0.006 : 0.3, dt);

        // Allow light combo cancel during early recovery
        if (
          this.moveHasHit &&
          (m.name === 'light1' || m.name === 'light2') &&
          this.moveTime >= m.startup + m.active * 0.5 &&
          this.bufferedAction === 'light'
        ) {
          this.bufferedAction = null;
          this.startLightAttack(opponent, sound);
          this.applyPhysics(dt, arena, particles);
          return;
        }

        if (this.moveTime >= total) {
          this.currentMove = null;
          this.state = this.grounded ? 'idle' : 'jump';
        }
        this.applyPhysics(dt, arena, particles);
        return;
      }

      // Auto-face opponent when grounded and idle/blocking
      if (this.grounded && opponent && Math.abs(opponent.x - this.x) > 8) {
        this.facing = opponent.x >= this.x ? 1 : -1;
      }

      // Check buffered / fresh actions
      if (this.canAct()) {
        if (this.bufferedAction === 'dash' && this.dashCooldown <= 0) {
          this.bufferedAction = null;
          const dir = moveLeft ? -1 : moveRight ? 1 : this.facing;
          this.startDash(dir, particles, sound);
          this.applyPhysics(dt, arena, particles);
          return;
        }

        if (this.bufferedAction === 'special' && this.energy >= 50) {
          this.bufferedAction = null;
          this.startSpecial(opponent, particles, sound, spawnProjectile);
          this.applyPhysics(dt, arena, particles);
          return;
        }

        if (this.bufferedAction === 'heavy') {
          this.bufferedAction = null;
          this.startAttack(this.moves.heavy, opponent, sound);
          this.applyPhysics(dt, arena, particles);
          return;
        }

        if (this.bufferedAction === 'light') {
          this.bufferedAction = null;
          this.startLightAttack(opponent, sound);
          this.applyPhysics(dt, arena, particles);
          return;
        }
      }

      // Blocking & Parry
      if (pressedBlock && this.grounded) {
        this.parryTimer = PARRY_WINDOW;
        // Double-tap down on platform to drop through
        if (this.y < arena.floorY - 4) {
          this.dropThroughTimer = 0.22;
          this.grounded = false;
          this.y += 6;
        }
      }

      if (holdBlock && this.grounded && this.guard > 0) {
        this.state = 'block';
        this.blockHeldTime += dt;
        this.vx *= Math.pow(0.0005, dt);
      } else {
        this.blockHeldTime = 0;
        // Horizontal movement
        let dir = 0;
        if (moveLeft) dir -= 1;
        if (moveRight) dir += 1;

        const charSpd = this.character ? this.character.speedMult : 1;
        const synSpd = this.synergy && this.synergy.speedMult ? this.synergy.speedMult : 1;
        const freezeMult = this.freezeTimer > 0 ? 0.55 : 1;
        const speedBuff = this.speedBuffTimer > 0 ? 1.3 : 1;
        const curseSlow = this.curseTimer > 0 ? 0.74 : 1;
        const targetVx = dir * MOVE_SPEED * this.weapon.speedMult * charSpd * synSpd * freezeMult * speedBuff * curseSlow;
        const effFriction = (arena.friction || 1) * (arena.envFrictionMult || 1);
        const accel = this.grounded ? 26 * effFriction : 14;
        this.vx += (targetVx - this.vx) * Math.min(1, dt * accel);

        if (dir !== 0 && !this.grounded) {
          this.facing = dir;
        }

        if (pressedJump && this.jumpsLeft > 0) {
          const isAirJump = !this.grounded;
          this.vy = JUMP_VEL * (this.jumpsLeft >= 2 ? 1 : 0.9);
          this.grounded = false;
          this.jumpsLeft -= 1;
          this.scaleX = 0.8;
          this.scaleY = 1.24;
          particles.spawnDust(this.x, this.y, 7, 140);
          sound.jump(isAirJump);
        }

        this.state = !this.grounded ? 'jump' : Math.abs(this.vx) > 25 ? 'run' : 'idle';
      }

      this.applyPhysics(dt, arena, particles);
    }

    startLightAttack(opponent, sound) {
      if (this.comboWindow > 0 && this.comboStep === 1) {
        this.comboStep = 2;
        this.startAttack(this.moves.light2, opponent, sound);
      } else if (this.comboWindow > 0 && this.comboStep === 2) {
        this.comboStep = 0;
        this.startAttack(this.moves.light3, opponent, sound);
      } else {
        this.comboStep = 1;
        this.startAttack(this.moves.light1, opponent, sound);
      }
      this.comboWindow = 0.45;
    }

    startAttack(move, opponent, sound) {
      if (opponent && Math.abs(opponent.x - this.x) > 4) {
        this.facing = opponent.x >= this.x ? 1 : -1;
      }
      this.state = 'attack';
      this.currentMove = move;
      this.moveTime = 0;
      this.moveHasHit = false;
      this.vx = this.facing * move.lunge;
      this.scaleX = move.heavy ? 1.18 : 1.1;
      this.scaleY = move.heavy ? 0.88 : 0.94;
      sound.swing(move.heavy, this.weaponKey);
    }

    startDash(dir, particles, sound) {
      this.facing = dir;
      this.state = 'dash';
      this.stateTimer = DASH_DURATION;
      const wMult = this.weapon ? this.weapon.dashCooldownMult : 1;
      const cMult = this.character ? this.character.dashCooldownMult : 1;
      const sMult = this.synergy && this.synergy.dashMult ? this.synergy.dashMult : 1;
      const speedDash = this.speedBuffTimer > 0 ? 0.6 : 1;
      const invBonus = this.character ? this.character.dashInvulnBonus : 0;
      this.dashCooldown = DASH_COOLDOWN * wMult * cMult * sMult * speedDash;
      this.invulnTimer = DASH_DURATION + 0.03 + invBonus;
      this.vx = dir * DASH_SPEED;
      this.vy = 0;
      this.scaleX = 1.28;
      this.scaleY = 0.78;
      this.afterimageTimer = 0;
      particles.spawnDust(this.x, this.y, 8, 180);
      sound.dash();
    }

    startSpecial(opponent, particles, sound, spawnProjectile) {
      if (opponent && Math.abs(opponent.x - this.x) > 4) {
        this.facing = opponent.x >= this.x ? 1 : -1;
      }

      // 100% OVERDRIVE — unique per weapon!
      if (this.energy >= 100) {
        this.energy = 0;
        this.invulnTimer = 0.22;

        if (this.weaponKey === 'daggers' && opponent) {
          // PHANTOM BACKSTAB: teleport behind opponent!
          particles.spawnAfterimage(this.x, this.y, this.w, this.h, this.color, this.facing, 1, 1);
          particles.spawnRing(this.x, this.y - this.h * 0.5, this.color, 55, 3, 0.22);
          const behindX = opponent.x - opponent.facing * 54;
          this.x = Math.max(90, Math.min(1030, behindX));
          this.y = opponent.y;
          this.facing = opponent.x >= this.x ? 1 : -1;
          this.startAttack(this.moves.overdrive, opponent, sound);
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 85, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'BACKSTAB!', '#eab308');
          sound.special(true);
          return;
        }

        this.startAttack(this.moves.overdrive, opponent, sound);

        if (this.weaponKey === 'hammer') {
          // METEOR QUAKE: dual ground shockwaves + massive slam
          const w = this.weapon.wave;
          for (const dir of [-1, 1]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + dir * 32,
              y: this.y - 16,
              vx: dir * (w.speed * 1.15),
              vy: 0,
              radius: 24,
              color: '#eab308',
              damage: 16,
              knockbackX: 520,
              knockbackY: -280,
              guardDamage: 60,
              style: 'quake',
              life: 0.9
            });
          }
          particles.spawnRing(this.x, this.y - 10, '#eab308', 115, 6, 0.36);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'EARTHQUAKE!', '#eab308');
          particles.addShake(14);
        } else if (this.weaponKey === 'katana') {
          particles.spawnAfterimage(this.x, this.y, this.w, this.h, '#eab308', this.facing, 1.3, 0.85);
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 95, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'BLITZ-IAI!', '#eab308');
        } else if (this.weaponKey === 'spear') {
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 95, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'STURM-LANZE!', '#eab308');
        } else if (this.weaponKey === 'scythe') {
          this.hp = Math.min(this.maxHp, this.hp + 12);
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#10b981', 105, 5, 0.34);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'TODESWIRBEL +12 LP!', '#059669');
        } else if (this.weaponKey === 'gauntlets') {
          // SUPERNOVA: dual explosive shockwaves + massive 360 ring
          for (const dir of [-1, 1]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + dir * 28,
              y: this.y - this.h * 0.5,
              vx: dir * 760,
              vy: 0,
              radius: 22,
              color: '#eab308',
              damage: 16,
              knockbackX: 560,
              knockbackY: -260,
              guardDamage: 55,
              style: 'nova',
              life: 0.75
            });
          }
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 130, 6, 0.36);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'SUPERNOVA!', '#eab308');
          particles.addShake(15);
        } else if (this.weaponKey === 'bow') {
          // SONNENSTRAHL: ultra-fast mega laser bolt
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 36,
            y: this.y - this.h * 0.52,
            vx: this.facing * 1350,
            vy: 0,
            radius: 24,
            color: '#eab308',
            damage: 30,
            knockbackX: 720,
            knockbackY: -260,
            guardDamage: 90,
            style: 'laser',
            life: 1.2
          });
          particles.spawnRing(this.x + this.facing * 26, this.y - this.h * 0.52, '#eab308', 90, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'SONNENSTRAHL!', '#eab308');
          particles.addShake(14);
        } else if (this.weaponKey === 'whip') {
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 120, 5, 0.34);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'STURM-PEITSCHE!', '#eab308');
        } else if (this.weaponKey === 'greatsword') {
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 40,
            y: this.y - this.h * 0.5,
            vx: this.facing * 720,
            vy: 0,
            radius: 30,
            color: '#eab308',
            damage: 22,
            knockbackX: 660,
            knockbackY: -300,
            guardDamage: 85,
            style: 'crescent',
            life: 1.1
          });
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 135, 6, 0.36);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'GÖTTER-SPALTER!', '#eab308');
          particles.addShake(16);
        } else if (this.weaponKey === 'boomerang') {
          for (const dir of [-1, 1]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + dir * 32,
              y: this.y - this.h * 0.52,
              vx: dir * 780,
              vy: 0,
              radius: 20,
              color: '#eab308',
              damage: 14,
              knockbackX: 360,
              knockbackY: -180,
              guardDamage: 32,
              style: 'boomerang',
              boomerang: true,
              age: 0,
              hitCooldown: 0,
              life: 1.7
            });
          }
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 100, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'DOPPEL-ZYKLON!', '#eab308');
        } else if (this.weaponKey === 'froststaff') {
          for (const vy of [-160, 0, 140]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + this.facing * 36,
              y: this.y - this.h * 0.54,
              vx: this.facing * 780,
              vy,
              radius: 20,
              color: '#38bdf8',
              damage: 15,
              knockbackX: 380,
              knockbackY: -190,
              guardDamage: 38,
              style: 'frost',
              freeze: true,
              life: 1.3
            });
          }
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#38bdf8', 120, 5, 0.36);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'BLIZZARD!', '#38bdf8');
        } else if (this.weaponKey === 'chakram') {
          for (const vy of [-130, 110]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + this.facing * 32,
              y: this.y - this.h * 0.52,
              vx: this.facing * 880,
              vy,
              radius: 19,
              color: '#eab308',
              damage: 16,
              knockbackX: 400,
              knockbackY: -180,
              guardDamage: 36,
              style: 'chakram',
              bounces: 3,
              life: 2.0
            });
          }
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 105, 5, 0.32);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'SONNEN-RING!', '#eab308');
        } else if (this.weaponKey === 'railgun') {
          this.vx = -this.facing * 520;
          this.vy = -190;
          this.grounded = false;
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 42,
            y: this.y - this.h * 0.52,
            vx: this.facing * 1550,
            vy: 0,
            radius: 28,
            color: '#38bdf8',
            damage: 34,
            knockbackX: 840,
            knockbackY: -310,
            guardDamage: 100,
            style: 'laser',
            life: 1.0
          });
          particles.spawnRing(this.x + this.facing * 30, this.y - this.h * 0.52, '#38bdf8', 110, 6, 0.32);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'HYPER-STRAHL!', '#38bdf8');
          particles.addShake(16);
        } else {
          particles.spawnRing(this.x, this.y - this.h * 0.5, '#eab308', 90, 5, 0.3);
          particles.spawnCallout(this.x, this.y - this.h - 18, 'OVERDRIVE!', '#eab308');
        }
        sound.special(true);
        return;
      }

      // 50% SPECIAL — unique per weapon!
      if (this.energy >= 50) {
        this.energy -= 50;
        this.state = 'attack';
        this.currentMove = {
          name: 'wave',
          damage: 0,
          startup: 0.08,
          active: 0.06,
          recovery: 0.16,
          reach: 0,
          height: 0,
          heavy: false,
          lunge: -60
        };
        this.moveTime = 0;
        this.moveHasHit = true;
        this.vx = -this.facing * 75;
        this.scaleX = 1.2;
        this.scaleY = 0.85;
        const wave = this.weapon.wave;

        if (this.weaponKey === 'hammer') {
          // SEISMIC SLAM: shockwaves in BOTH directions along the ground
          for (const dir of [-1, 1]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + dir * 28,
              y: this.y - 14,
              vx: dir * wave.speed,
              vy: 0,
              radius: wave.radius,
              color: this.color,
              damage: wave.damage,
              knockbackX: wave.knockbackX,
              knockbackY: -220,
              guardDamage: wave.guardDamage,
              style: 'quake',
              life: 0.85
            });
          }
          particles.spawnRing(this.x, this.y - 8, this.color, 65, 4, 0.28);
          particles.addShake(9);
        } else if (this.weaponKey === 'daggers') {
          // 3-KUNAI FAN SPREAD
          for (const vy of [-150, 0, 120]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + this.facing * 28,
              y: this.y - this.h * 0.54,
              vx: this.facing * wave.speed,
              vy,
              radius: wave.radius,
              color: this.color,
              damage: wave.damage,
              knockbackX: wave.knockbackX,
              knockbackY: -110,
              guardDamage: wave.guardDamage,
              style: 'kunai',
              life: 0.9
            });
          }
          particles.spawnRing(this.x + this.facing * 22, this.y - this.h * 0.54, this.color, 36, 3, 0.2);
        } else if (this.weaponKey === 'bow') {
          // 2-LASER ARROW VOLLEY
          for (const vy of [-90, 0]) {
            spawnProjectile({
              ownerId: this.id,
              x: this.x + this.facing * 32,
              y: this.y - this.h * 0.54,
              vx: this.facing * wave.speed,
              vy,
              radius: wave.radius,
              color: this.color,
              damage: wave.damage,
              knockbackX: wave.knockbackX,
              knockbackY: -130,
              guardDamage: wave.guardDamage,
              style: 'laser',
              life: 1.1
            });
          }
          particles.spawnRing(this.x + this.facing * 24, this.y - this.h * 0.54, this.color, 38, 3, 0.2);
        } else if (this.weaponKey === 'spear' || this.weaponKey === 'whip') {
          // HARPOON SPEAR: pulls hit opponent toward you!
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 36,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: 0,
            radius: wave.radius,
            color: this.color,
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -190,
            guardDamage: wave.guardDamage,
            style: 'harpoon',
            pull: true,
            life: 1.2
          });
          particles.spawnRing(this.x + this.facing * 26, this.y - this.h * 0.52, this.color, 44, 3, 0.22);
        } else if (this.weaponKey === 'boomerang') {
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 34,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: 0,
            radius: wave.radius,
            color: this.color,
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -150,
            guardDamage: wave.guardDamage,
            style: 'boomerang',
            boomerang: true,
            age: 0,
            hitCooldown: 0,
            life: 1.65
          });
          particles.spawnRing(this.x + this.facing * 24, this.y - this.h * 0.52, this.color, 40, 3, 0.2);
        } else if (this.weaponKey === 'froststaff') {
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 34,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: 0,
            radius: wave.radius,
            color: '#38bdf8',
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -150,
            guardDamage: wave.guardDamage,
            style: 'frost',
            freeze: true,
            life: 1.35
          });
          particles.spawnRing(this.x + this.facing * 24, this.y - this.h * 0.52, '#38bdf8', 46, 3, 0.24);
        } else if (this.weaponKey === 'chakram') {
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 34,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: -45,
            radius: wave.radius,
            color: this.color,
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -150,
            guardDamage: wave.guardDamage,
            style: 'chakram',
            bounces: wave.bounces || 2,
            life: 1.85
          });
          particles.spawnRing(this.x + this.facing * 24, this.y - this.h * 0.52, this.color, 42, 3, 0.2);
        } else if (this.weaponKey === 'railgun') {
          // Recoil jump backwards!
          this.vx = -this.facing * 420;
          this.vy = -170;
          this.grounded = false;
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 38,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: 0,
            radius: wave.radius,
            color: '#38bdf8',
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -210,
            guardDamage: wave.guardDamage,
            style: 'laser',
            life: 1.0
          });
          particles.spawnRing(this.x + this.facing * 28, this.y - this.h * 0.52, '#38bdf8', 54, 4, 0.24);
          particles.addShake(9);
        } else {
          // KATANA CRESCENT WAVE
          spawnProjectile({
            ownerId: this.id,
            x: this.x + this.facing * 34,
            y: this.y - this.h * 0.52,
            vx: this.facing * wave.speed,
            vy: 0,
            radius: wave.radius,
            color: this.color,
            damage: wave.damage,
            knockbackX: wave.knockbackX,
            knockbackY: -170,
            guardDamage: wave.guardDamage,
            style: 'crescent',
            life: 1.4
          });
          particles.spawnRing(this.x + this.facing * 26, this.y - this.h * 0.52, this.color, 44, 3, 0.22);
        }
        sound.special(false);
      }
    }

    getActiveHitbox() {
      if (this.state !== 'attack' || !this.currentMove || this.moveHasHit) return null;
      const m = this.currentMove;
      if (m.reach <= 0) return null;
      if (this.moveTime < m.startup || this.moveTime > m.startup + m.active) return null;

      const x = this.facing > 0 ? this.x + 8 : this.x - 8 - m.reach;
      const y = this.y - this.h + 8;
      return { x, y, w: m.reach, h: m.height, move: m };
    }

    getHurtbox() {
      return {
        x: this.x - this.w / 2,
        y: this.y - this.h,
        w: this.w,
        h: this.h
      };
    }

    applyPhysics(dt, arena, particles) {
      const prevY = this.y;
      const wasGrounded = this.grounded;

      this.vy += GRAVITY * (arena.gravityMult || 1) * (arena.envGravityMult || 1) * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      this.grounded = false;

      // One-way platforms (including moving platforms)
      if (this.vy >= 0 && this.dropThroughTimer <= 0) {
        for (const p of arena.platforms) {
          if (
            this.x + this.w * 0.35 >= p.x &&
            this.x - this.w * 0.35 <= p.x + p.w &&
            prevY <= p.y + 8 + Math.max(0, -p.dy) &&
            this.y >= p.y - 2
          ) {
            this.y = p.y;
            this.x += p.dx || 0;
            this.vy = 0;
            this.grounded = true;
            this.jumpsLeft = this.weapon ? this.weapon.maxJumps : 2;
            break;
          }
        }
      }

      // Main floor (follows walkable craters, hills, shrine steps & curved bridges!)
      const localFloorY = arena.getFloorY ? arena.getFloorY(this.x) : arena.floorY;
      if (!arena.isOverPit(this.x)) {
        const snapDown = wasGrounded && this.vy >= 0 ? 18 : 12;
        const snapUp = wasGrounded && this.vy >= 0 ? 14 : 0;
        if (prevY <= localFloorY + snapDown && this.y >= localFloorY - snapUp) {
          this.y = localFloorY;
          this.vy = 0;
          this.grounded = true;
          this.jumpsLeft = this.weapon ? this.weapon.maxJumps : 2;
        }
      }

      // Constant stage-specific interactive mechanics (wind vents, forge grates, arcane runes, dust, frost!)
      if (arena.applyStageMechanics) {
        arena.applyStageMechanics(dt, this, particles);
      }

      // Jump Pads (Sprungfelder)
      if (this.state !== 'ko' && this.vy >= -80) {
        for (const j of arena.jumpPads) {
          if (
            this.x + this.w * 0.35 >= j.x &&
            this.x - this.w * 0.35 <= j.x + j.w &&
            this.y >= j.y - 8 &&
            this.y <= j.y + 18
          ) {
            this.vy = -j.power;
            this.grounded = false;
            this.jumpsLeft = 1;
            this.scaleX = 0.72;
            this.scaleY = 1.32;
            j.pulse = 1;
            particles.spawnRing(j.x + j.w / 2, j.y, arena.theme.accent, 60, 4, 0.25);
            particles.spawnDust(this.x, this.y, 10, 200);
            if (this._sound) this._sound.jumpPad();
            break;
          }
        }
      }

      // Ring-Out abyss check
      if (this.state !== 'ko' && this.y > arena.height + 55) {
        this.hp = 0;
        this.state = 'ko';
        particles.spawnRing(this.x, arena.height - 10, this.color, 140, 6, 0.45);
        particles.spawnCallout(Math.max(90, Math.min(arena.width - 90, this.x)), arena.floorY - 30, 'RING OUT!', this.color);
        particles.addShake(16);
      }

      // Landing squash + dust + land sound
      if (!wasGrounded && this.grounded) {
        this.scaleX = 1.22;
        this.scaleY = 0.8;
        particles.spawnDust(this.x, this.y, 6, 130);
        if (this._sound) this._sound.land();
      }

      // Walls (only when stage has side walls)
      const halfW = this.w / 2;
      if (arena.leftWall > 0 && this.x - halfW < arena.leftWall) {
        this.x = arena.leftWall + halfW;
        if (this.vx < 0) this.vx = 0;
      } else if (arena.rightWall < arena.width && this.x + halfW > arena.rightWall) {
        this.x = arena.rightWall - halfW;
        if (this.vx > 0) this.vx = 0;
      }
    }

    receiveHit(hit, attacker, particles, sound) {
      if (this.state === 'ko' || this.invulnTimer > 0) return { outcome: 'miss' };

      const hitX = (this.x + (attacker ? attacker.x : hit.sourceX)) * 0.5;
      const hitY = this.y - this.h * 0.55;
      const incomingDir = hit.dir || (attacker ? (attacker.x <= this.x ? 1 : -1) : 1);

      // 1) PERFECT PARRY
      if (this.parryTimer > 0 && this.state === 'block') {
        this.parryTimer = 0;
        const parryGain = this.character ? this.character.parryEnergy : 35;
        this.energy = Math.min(100, this.energy + parryGain);
        this.guard = Math.min(this.maxGuard, this.guard + 25);
        this.flashTimer = 0.16;
        particles.spawnRing(this.x + this.facing * 20, hitY, '#eab308', 95, 5, 0.34);
        particles.spawnHitSparks(this.x + this.facing * 20, hitY, '#eab308', 18, 0, 440);
        particles.spawnCallout(this.x, this.y - this.h - 20, 'PARRY!', '#eab308');
        particles.addShake(11);
        sound.parry();

        if (attacker && hit.melee) {
          attacker.state = 'stunned';
          attacker.stateTimer = 0.68;
          attacker.currentMove = null;
          attacker.vx = -incomingDir * 240;
          particles.spawnCallout(attacker.x, attacker.y - attacker.h - 20, 'STUNNED', '#171a21');
        }
        return { outcome: 'parry', hitstop: 0.13 };
      }

      // 2) REGULAR BLOCK
      if (this.state === 'block' && this.guard > 0) {
        this.guard = Math.max(0, this.guard - (hit.guardDamage || 18));
        const chipDamage = Math.max(1, Math.round(hit.damage * 0.2));
        this.hp = Math.max(1, this.hp - chipDamage);
        this.vx = incomingDir * (hit.knockbackX * 0.45);
        this.energy = Math.min(100, this.energy + 6);

        if (this.guard <= 0) {
          // GUARD BREAK!
          this.state = 'stunned';
          this.stateTimer = 0.95;
          this.guard = this.maxGuard;
          particles.spawnRing(this.x, hitY, '#e63946', 85, 5, 0.32);
          particles.spawnHitSparks(hitX, hitY, '#eab308', 16, incomingDir, 420);
          particles.spawnCallout(this.x, this.y - this.h - 20, 'GUARD BREAK!', '#e63946');
          particles.addShake(14);
          sound.guardBreak();
          return { outcome: 'guardBreak', hitstop: 0.12 };
        }

        particles.spawnHitSparks(this.x - incomingDir * 16, hitY, '#94a3b8', 7, -incomingDir, 260);
        particles.addShake(4);
        sound.block();
        return { outcome: 'block', hitstop: 0.04 };
      }

      // 3) HAMMER SUPER ARMOR: heavy attacks absorb light hits without interruption!
      const hasSuperArmor =
        this.weapon &&
        this.weapon.heavySuperArmor &&
        this.state === 'attack' &&
        this.currentMove &&
        this.currentMove.name === 'heavy' &&
        !hit.heavy;

      if (hasSuperArmor) {
        const reduced = Math.max(1, Math.round(hit.damage * 0.5));
        this.hp = Math.max(1, this.hp - reduced);
        this.flashTimer = 0.09;
        particles.spawnHitSparks(hitX, hitY, '#eab308', 8, incomingDir, 260);
        particles.spawnCallout(this.x, this.y - this.h - 20, 'SUPER ARMOR!', '#d97706');
        sound.block();
        return { outcome: 'armor', hitstop: 0.03 };
      }

      // 4) CLEAN HIT (Counter, Spear Sweetspot, Katana Bleed, Harpoon Pull)
      const isCounter = this.state === 'attack' && this.currentMove && this.moveTime < this.currentMove.startup;
      const isSweetspot =
        hit.melee &&
        attacker &&
        attacker.weapon &&
        attacker.weapon.sweetspotDist > 0 &&
        Math.abs(attacker.x - this.x) >= attacker.weapon.sweetspotDist;

      let dmgMult = attacker && attacker.levelDmgMult ? attacker.levelDmgMult : 1;
      if (attacker && attacker.powerBuffTimer > 0) dmgMult *= 1.35;
      if (this.shieldBuffTimer > 0) dmgMult *= 0.6;
      if (this.curseTimer > 0) dmgMult *= 1.3;
      if (isCounter) dmgMult *= 1 + (attacker && attacker.character ? attacker.character.counterBonus : 0.25);
      if (isSweetspot) dmgMult *= 1.3;

      const finalDamage = Math.round(hit.damage * dmgMult);
      this.hp = Math.max(0, this.hp - finalDamage);
      this.energy = Math.min(100, this.energy + 10);
      this.currentMove = null;
      this.flashTimer = 0.12;
      this.scaleX = 0.78;
      this.scaleY = 1.22;

      if (hit.freeze || (hit.melee && hit.heavy && attacker && attacker.weapon && attacker.weapon.freezeOnHeavy)) {
        this.freezeTimer = 2.8;
        particles.spawnHitSparks(hitX, hitY, '#38bdf8', 12, incomingDir, 320);
        particles.spawnCallout(this.x, this.y - this.h - 36, 'EINGEFROREN!', '#0284c7');
      }

      if (attacker) {
        const energyMult = (attacker.weapon && attacker.weapon.energyGainMult ? attacker.weapon.energyGainMult : 1) * (attacker.character ? attacker.character.energyMult : 1);
        attacker.energy = Math.min(100, attacker.energy + Math.round((hit.energyGain || 12) * energyMult) + (isSweetspot ? 6 : 0));
        attacker.comboCounter += 1;
        attacker.comboDisplayTimer = 1.3;
        if (hit.melee && hit.heavy && attacker.weapon && attacker.weapon.bleedOnHeavy) {
          this.bleedTimer = 2.55;
          this.bleedTickTimer = 0.42;
          particles.spawnCallout(this.x, this.y - this.h - 36, 'BLUTUNG!', '#e63946');
        }
        if (hit.melee && hit.heavy && attacker.weapon && attacker.weapon.lifestealOnHeavy > 0) {
          const heal = attacker.weapon.lifestealOnHeavy + (attacker.synergy && attacker.synergy.lifestealBonus ? attacker.synergy.lifestealBonus : 0);
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
          particles.spawnCallout(attacker.x, attacker.y - attacker.h - 24, `+${heal} LP`, '#059669');
          sound.heal();
        }
        // Character passive: BLUTMOND heals on 3rd combo / overdrive hits!
        if (
          attacker.character &&
          attacker.character.comboHeal > 0 &&
          (hit.moveName === 'light3' || hit.moveName === 'overdrive')
        ) {
          const cheal = attacker.character.comboHeal;
          attacker.hp = Math.min(attacker.maxHp, attacker.hp + cheal);
          particles.spawnCallout(attacker.x, attacker.y - attacker.h - 36, `+${cheal} LP`, '#be123c');
          sound.heal();
        }
      }

      this.vx = incomingDir * hit.knockbackX;
      this.vy = hit.knockbackY;
      this.grounded = false;

      if (this.hp <= 0) {
        this.state = 'ko';
        this.vx = incomingDir * 560;
        this.vy = -380;
        particles.spawnRing(hitX, hitY, this.color, 130, 6, 0.45);
        particles.spawnHitSparks(hitX, hitY, this.color, 28, incomingDir, 560);
        particles.addShake(18);
        sound.ko();
        return { outcome: 'ko', hitstop: 0.22 };
      }

      this.state = 'hitstun';
      this.stateTimer = hit.hitstun || 0.26;
      particles.spawnHitSparks(hitX, hitY, attacker ? attacker.color : '#171a21', hit.heavy ? 18 : 11, incomingDir, hit.heavy ? 480 : 340);
      if (hit.heavy || isSweetspot) {
        particles.spawnRing(hitX, hitY, isSweetspot ? '#eab308' : attacker ? attacker.color : '#171a21', 64, 4, 0.24);
      }
      if (hit.pull) {
        particles.spawnCallout(this.x, this.y - this.h - 20, 'HARPUNE!', attacker ? attacker.color : '#2563eb');
      } else if (isSweetspot) {
        particles.spawnCallout(this.x, this.y - this.h - 20, 'SWEETSPOT!', '#eab308');
      } else if (isCounter) {
        particles.spawnCallout(this.x, this.y - this.h - 20, 'COUNTER!', '#e63946');
      }
      particles.addShake(hit.heavy ? 12 : 6);
      sound.hit(hit.heavy, attacker ? attacker.weaponKey : 'katana');

      return { outcome: 'hit', hitstop: hit.hitstop || 0.055 };
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Lean slightly with horizontal velocity
      const lean = this.state === 'ko' ? this.facing * -0.45 : Math.max(-0.14, Math.min(0.14, this.vx / 2600));
      ctx.rotate(lean);
      ctx.scale(this.scaleX, this.scaleY);

      const bodyColor = this.flashTimer > 0 ? '#ffffff' : this.color;
      const strokeColor = '#171a21';

      // Attack windup glow / active geometric slash arc
      if (this.state === 'attack' && this.currentMove) {
        const m = this.currentMove;
        if (this.moveTime < m.startup && m.heavy) {
          // Clear telegraph triangle behind shoulder
          const p = this.moveTime / m.startup;
          ctx.save();
          ctx.globalAlpha = 0.25 + 0.55 * p;
          ctx.strokeStyle = m.name === 'overdrive' ? '#eab308' : this.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(-this.facing * 8, -this.h * 0.55, 22 + (1 - p) * 18, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (this.moveTime >= m.startup && this.moveTime <= m.startup + m.active && m.reach > 0) {
          // Sleek dynamic tapering crescent slash wave + speed streaks
          const t = (this.moveTime - m.startup) / m.active;
          ctx.save();
          const cx = this.facing * 10;
          const cy = -this.h * 0.52;
          const outerR = m.reach;
          const innerR = m.reach * 0.52;
          const slashColor = m.name === 'overdrive' ? '#facc15' : this.color;
          const grad = ctx.createLinearGradient(cx, cy - outerR * 0.7, cx + this.facing * outerR, cy + outerR * 0.5);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.45, slashColor);
          grad.addColorStop(1, '#ffffff');

          ctx.globalAlpha = (1 - t * 0.5) * 0.85;
          ctx.fillStyle = grad;
          ctx.beginPath();
          if (this.facing > 0) {
            ctx.arc(cx, cy, outerR, -0.78, 0.58);
            ctx.arc(cx - 8, cy + 4, innerR, 0.52, -0.74, true);
          } else {
            ctx.arc(cx, cy, outerR, Math.PI - 0.58, Math.PI + 0.78);
            ctx.arc(cx + 8, cy + 4, innerR, Math.PI + 0.74, Math.PI - 0.52, true);
          }
          ctx.closePath();
          ctx.fill();

          // Crisp inner motion streak
          ctx.globalAlpha = (1 - t * 0.6) * 0.6;
          ctx.strokeStyle = slashColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          if (this.facing > 0) ctx.arc(cx, cy, outerR * 0.82, -0.62, 0.42);
          else ctx.arc(cx, cy, outerR * 0.82, Math.PI - 0.42, Math.PI + 0.62);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Secret Synergy Golden Aura Ring under boosted fighter
      if (this.synergy && this.state !== 'ko') {
        ctx.save();
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.55)';
        ctx.lineWidth = 2;
        const pulse = Math.sin(performance.now() * 0.008) * 3;
        ctx.beginPath();
        ctx.ellipse(0, -2, 24 + pulse, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const now = performance.now() * 0.001;
      const f = this.facing;
      const breath = this.state === 'ko' ? 0 : Math.sin(now * 4.5 + (this.id === 'p1' ? 0 : 1.7)) * 1.6;
      const crouchY = this.state === 'block' ? 6 : 0;
      const runPhase = this.state === 'run' ? Math.sin(now * 17) : 0;
      const isAir = !this.grounded;
      const torsoTop = -this.h + 21 + crouchY + breath;
      const torsoBot = -24 + crouchY + breath * 0.4;
      const hipY = torsoBot;
      const headY = torsoTop - 10;

      // 1) Flowing Cape / Battle Scarf / Aero-Fins behind warrior
      if (ns.renderCharacterBack) {
        ns.renderCharacterBack(ctx, this, now, torsoTop);
      }

      // 2) Articulated Warrior Legs (thighs, knees, armored shin guards & combat boots)
      const drawLeg = (hipX, footX, kneeX, kneeY, footY, isFront) => {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY - 3);
        ctx.stroke();

        // Colored armored shin guard on calf
        ctx.strokeStyle = isFront ? bodyColor : (this.darkColor || bodyColor);
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(kneeX, kneeY + 1);
        ctx.lineTo(footX, footY - 4);
        ctx.stroke();

        // Angled combat boot
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(footX - (f > 0 ? 4 : 9), footY - 6, 13, 6, 2);
        ctx.fill();
      };

      if (isAir) {
        // Dynamic aerial tuck pose
        drawLeg(-f * 5, -f * 13, -f * 10, hipY + 10, -4, false);
        drawLeg(f * 5, f * 9, f * 14, hipY + 6, -9, true);
      } else {
        // Energetic martial-arts stance & sprint stride
        const backFootX = -f * 11 - runPhase * 12;
        const frontFootX = f * 11 + runPhase * 12;
        const backLift = Math.max(0, -runPhase * f * 7);
        const frontLift = Math.max(0, runPhase * f * 7);
        drawLeg(-f * 5, backFootX, (backFootX - f * 3) * 0.5 + f * 3, hipY + 12 - backLift * 0.5, -backLift, false);
        drawLeg(f * 5, frontFootX, (frontFootX + f * 5) * 0.5 + f * 3, hipY + 11 - frontLift * 0.5, -frontLift, true);
      }

      // 3) Back Arm (balances stance / raises for block)
      const backHandX = this.state === 'block' ? f * 14 : -f * 16 - runPhase * 6;
      const backHandY = this.state === 'block' ? torsoTop + 8 : torsoTop + 17;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-f * 9, torsoTop + 6);
      ctx.lineTo((backHandX - f * 10) * 0.5, torsoTop + 15);
      ctx.lineTo(backHandX, backHandY);
      ctx.stroke();

      // 4) Sculpted Athletic V-Shaped Armored Torso
      const shW = this.character && this.character.visorStyle === 'titan' ? 19 : 16;
      const waistW = this.character && this.character.visorStyle === 'titan' ? 13 : 10;
      if (this.flashTimer > 0) {
        ctx.fillStyle = '#ffffff';
      } else {
        const torsoGrad = ctx.createLinearGradient(0, torsoTop, 0, torsoBot);
        torsoGrad.addColorStop(0, bodyColor);
        torsoGrad.addColorStop(0.62, bodyColor);
        torsoGrad.addColorStop(1, this.darkColor || bodyColor);
        ctx.fillStyle = torsoGrad;
      }
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-shW, torsoTop + 3);
      ctx.quadraticCurveTo(0, torsoTop - 1, shW, torsoTop + 3);
      ctx.lineTo(waistW, torsoBot);
      ctx.lineTo(-waistW, torsoBot);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Chestplate core emblem & armored belt
      if (this.flashTimer <= 0) {
        // Dark armored chest V-trim
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.beginPath();
        ctx.moveTo(-shW + 4, torsoTop + 6);
        ctx.lineTo(0, torsoTop + 17);
        ctx.lineTo(shW - 4, torsoTop + 6);
        ctx.lineTo(shW - 7, torsoTop + 12);
        ctx.lineTo(0, torsoTop + 21);
        ctx.lineTo(-shW + 7, torsoTop + 12);
        ctx.closePath();
        ctx.fill();

        // Glowing chest energy diamond core
        ctx.fillStyle = this.energy >= 50 ? '#facc15' : '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(0, torsoTop + 7);
        ctx.lineTo(3.5, torsoTop + 11.5);
        ctx.lineTo(0, torsoTop + 16);
        ctx.lineTo(-3.5, torsoTop + 11.5);
        ctx.closePath();
        ctx.fill();

        // Tactical waist belt + buckle
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-waistW - 1, torsoBot - 5, (waistW + 1) * 2, 5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3.5, torsoBot - 4.5, 7, 4);
      }

      // Armored Shoulder Pauldrons (wider & heavier on Titan!)
      const pauldronR = this.character && this.character.visorStyle === 'titan' ? 8.5 : 6.2;
      ctx.fillStyle = this.flashTimer > 0 ? '#ffffff' : (this.darkColor || bodyColor);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      for (const sx of [-shW + 2, shW - 2]) {
        ctx.beginPath();
        ctx.arc(sx, torsoTop + 5, pauldronR, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 5) Sculpted Character Helmet / Head
      if (ns.renderCharacterDetails) {
        ns.renderCharacterDetails(ctx, this, headY, now);
      } else {
        ctx.fillStyle = bodyColor;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, headY, 12.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 6) Weapon & Articulated Front Arm + Armored Gauntlet
      if (ns.renderWeapon) {
        ns.renderWeapon(ctx, this);
      }
      const punchExtend =
        this.state === 'attack' && this.currentMove && this.moveTime >= this.currentMove.startup && this.moveTime <= this.currentMove.startup + this.currentMove.active
          ? 16
          : 0;
      const frontHandX = f * (15 + punchExtend);
      const frontHandY = -this.h * 0.48 + crouchY * 0.5 + breath * 0.4;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f * 10, torsoTop + 6);
      ctx.lineTo(f * (12 + punchExtend * 0.45), torsoTop + 15);
      ctx.lineTo(frontHandX, frontHandY);
      ctx.stroke();

      // Colored armored gauntlet on front hand
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(frontHandX, frontHandY, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Block / Parry Force-Field Shield Arc
      if (this.state === 'block') {
        const isParry = this.parryTimer > 0;
        const startA = this.facing > 0 ? -0.95 : Math.PI - 0.95;
        const endA = this.facing > 0 ? 0.95 : Math.PI + 0.95;
        ctx.save();
        ctx.strokeStyle = isParry ? 'rgba(234, 179, 8, 0.35)' : 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = isParry ? 12 : 9;
        ctx.beginPath();
        ctx.arc(this.facing * 8, -this.h * 0.5, 34, startA, endA);
        ctx.stroke();

        ctx.strokeStyle = isParry ? '#eab308' : '#171a21';
        ctx.lineWidth = isParry ? 4.5 : 3.2;
        ctx.beginPath();
        ctx.arc(this.facing * 8, -this.h * 0.5, 36, startA, endA);
        ctx.stroke();
        ctx.restore();
      }

      // Stunned halo ring
      if (this.state === 'stunned') {
        const spin = performance.now() * 0.01;
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, -this.h - 14, 18, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(Math.cos(spin) * 18, -this.h - 14 + Math.sin(spin) * 5, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Micro indicators underneath / above (unscaled)
      // Guard meter (only when damaged)
      if (this.guard < this.maxGuard && this.state !== 'ko') {
        const bw = 38;
        ctx.fillStyle = 'rgba(23, 26, 33, 0.2)';
        ctx.fillRect(this.x - bw / 2, this.y - this.h - 12, bw, 4);
        ctx.fillStyle = this.guard < 30 ? '#e63946' : '#eab308';
        ctx.fillRect(this.x - bw / 2, this.y - this.h - 12, bw * (this.guard / this.maxGuard), 4);
      }

      // Dash cooldown tiny pip under feet
      if (this.dashCooldown > 0 && this.state !== 'ko') {
        const ready = 1 - this.dashCooldown / DASH_COOLDOWN;
        ctx.fillStyle = 'rgba(23, 26, 33, 0.16)';
        ctx.fillRect(this.x - 14, this.y + 6, 28, 3);
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - 14, this.y + 6, 28 * ready, 3);
      }

      // Active Buffs & Debuffs mini badges above fighter
      const statusIcons = [];
      if (this.powerBuffTimer > 0) statusIcons.push('⚔️');
      if (this.speedBuffTimer > 0) statusIcons.push('💨');
      if (this.shieldBuffTimer > 0) statusIcons.push('🛡️');
      if (this.curseTimer > 0) statusIcons.push('☠️');
      if (this.freezeTimer > 0) statusIcons.push('❄️');
      if (this.bleedTimer > 0) statusIcons.push('🩸');
      if (statusIcons.length > 0 && this.state !== 'ko') {
        ctx.save();
        ctx.font = '700 13px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(statusIcons.join(' '), this.x, this.y - this.h - 20);
        ctx.restore();
      }

      // Combo badge
      if (this.comboCounter >= 2 && this.comboDisplayTimer > 0) {
        ctx.save();
        ctx.font = '900 13px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = this.color;
        ctx.fillText(`${this.comboCounter}x COMBO`, this.x, this.y - this.h - 24);
        ctx.restore();
      }
    }
  }

  ns.Fighter = Fighter;
})(window.EdgeDuel);
