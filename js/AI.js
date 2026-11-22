window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const DIFFICULTIES = {
    easy: {
      name: 'Leicht',
      thinkInterval: 0.28,
      blockChance: 0.28,
      parryChance: 0.08,
      comboFollowup: 0.35,
      specialChance: 0.25,
      dashChance: 0.18,
      aggression: 0.45
    },
    medium: {
      name: 'Mittel',
      thinkInterval: 0.16,
      blockChance: 0.58,
      parryChance: 0.22,
      comboFollowup: 0.7,
      specialChance: 0.55,
      dashChance: 0.42,
      aggression: 0.68
    },
    hard: {
      name: 'Schwer',
      thinkInterval: 0.09,
      blockChance: 0.82,
      parryChance: 0.42,
      comboFollowup: 0.92,
      specialChance: 0.85,
      dashChance: 0.68,
      aggression: 0.86
    }
  };

  class AIController {
    constructor(difficulty = 'medium') {
      this.setDifficulty(difficulty);
      this.reset();
    }

    setDifficulty(diff) {
      this.difficulty = DIFFICULTIES[diff] ? diff : 'medium';
      this.cfg = DIFFICULTIES[this.difficulty];
    }

    reset() {
      this.down = new Set();
      this.pressed = new Set();
      this.thinkTimer = 0.2;
      this.blockTimer = 0;
      this.desiredMove = 0; // -1 | 0 | 1
      this.retreatTimer = 0;
    }

    // Virtual InputManager interface matching Fighter.update()
    isDown(codes) {
      for (const c of codes) {
        if (this.down.has(c)) return true;
      }
      return false;
    }

    wasPressed(codes) {
      for (const c of codes) {
        if (this.pressed.has(c)) return true;
      }
      return false;
    }

    press(actionKey, controls) {
      const code = controls[actionKey] && controls[actionKey][0];
      if (!code) return;
      this.pressed.add(code);
      this.down.add(code);
    }

    hold(actionKey, controls) {
      const code = controls[actionKey] && controls[actionKey][0];
      if (!code) return;
      this.down.add(code);
    }

    update(dt, self, opponent, projectiles, arena) {
      this.pressed.clear();
      this.down.clear();

      if (self.state === 'ko' || opponent.state === 'ko') return;

      const c = self.controls;
      const dx = opponent.x - self.x;
      const absDx = Math.abs(dx);
      const dirToOpp = dx >= 0 ? 1 : -1;
      const dy = opponent.y - self.y;

      // 0) Pit / Ring-Out self-preservation
      if (arena.pits && arena.pits.length > 0) {
        const nearLeftPit = self.x < 185;
        const nearRightPit = self.x > arena.width - 185;
        if (nearLeftPit || nearRightPit) {
          const safeDir = nearLeftPit ? 'right' : 'left';
          this.hold(safeDir, c);
          if (!self.grounded && self.vy > 40 && self.jumpsLeft > 0) {
            this.press('jump', c);
          } else if (arena.isOverPit(self.x) && self.dashCooldown <= 0) {
            this.press('dash', c);
          }
          return;
        }
      }

      // 1) Immediate reactive defense against incoming projectiles
      const incomingProj = projectiles.find(
        (p) => p.ownerId !== self.id && Math.sign(p.vx) === -dirToOpp && Math.abs(p.x - self.x) < 165
      );
      if (incomingProj) {
        if (self.grounded && Math.random() < this.cfg.blockChance) {
          if (Math.abs(incomingProj.x - self.x) < 95 && Math.random() < this.cfg.parryChance) {
            this.press('block', c);
            this.blockTimer = 0.2;
          } else if (self.dashCooldown <= 0 && Math.random() < this.cfg.dashChance) {
            this.hold(dirToOpp > 0 ? 'right' : 'left', c);
            this.press('dash', c);
          } else {
            this.press('jump', c);
          }
          return;
        }
      }

      // 2) Continue active block hold
      if (this.blockTimer > 0) {
        this.blockTimer -= dt;
        this.hold('block', c);
        return;
      }

      if (this.retreatTimer > 0) {
        this.retreatTimer -= dt;
      }

      // 3) Reactive defense when opponent attacks in range
      const oppAttacking =
        opponent.state === 'attack' &&
        opponent.currentMove &&
        opponent.moveTime < opponent.currentMove.startup + opponent.currentMove.active;

      if (oppAttacking && absDx < 125 && self.canAct() && self.grounded) {
        const roll = Math.random();
        if (roll < this.cfg.parryChance * dt * 10) {
          this.press('block', c);
          this.blockTimer = 0.16;
          return;
        }
        if (roll < this.cfg.blockChance * dt * 8) {
          this.press('block', c);
          this.blockTimer = 0.24 + Math.random() * 0.16;
          return;
        }
        if (self.dashCooldown <= 0 && roll < (this.cfg.blockChance + this.cfg.dashChance) * dt * 5) {
          // Backdash or dash through
          const nearWall =
            (dirToOpp > 0 && self.x < arena.leftWall + 110) ||
            (dirToOpp < 0 && self.x > arena.rightWall - 110);
          this.hold(nearWall ? (dirToOpp > 0 ? 'right' : 'left') : dirToOpp > 0 ? 'left' : 'right', c);
          this.press('dash', c);
          return;
        }
      }

      // 4) Follow-up combo during light hit
      if (
        self.state === 'attack' &&
        self.moveHasHit &&
        self.currentMove &&
        (self.currentMove.name === 'light1' || self.currentMove.name === 'light2') &&
        Math.random() < this.cfg.comboFollowup * dt * 14
      ) {
        this.press('light', c);
        return;
      }

      // 5) Periodic strategic decision making
      this.thinkTimer -= dt;
      if (this.thinkTimer <= 0) {
        this.thinkTimer = this.cfg.thinkInterval * (0.75 + Math.random() * 0.5);

        // Punish stunned opponent aggressively!
        if (opponent.state === 'stunned') {
          if (absDx < 105) {
            if (self.energy >= 100 && Math.random() < this.cfg.specialChance) {
              this.press('special', c);
            } else {
              this.press('heavy', c);
            }
            return;
          }
          if (self.dashCooldown <= 0 && absDx < 260) {
            this.hold(dirToOpp > 0 ? 'right' : 'left', c);
            this.press('dash', c);
            return;
          }
        }

        // Break opponent's block with Heavy
        if (opponent.state === 'block' && absDx < 100 && Math.random() < this.cfg.aggression) {
          this.press('heavy', c);
          return;
        }

        // Close-range combat
        if (absDx < 88 && Math.abs(dy) < 60) {
          const r = Math.random();
          if (self.energy >= 100 && r < this.cfg.specialChance * 0.45) {
            this.press('special', c);
          } else if (r < 0.58 * this.cfg.aggression) {
            this.press('light', c);
          } else if (r < 0.8 * this.cfg.aggression) {
            this.press('heavy', c);
          } else if (self.dashCooldown <= 0 && r < 0.92) {
            this.hold(dirToOpp > 0 ? 'left' : 'right', c);
            this.press('dash', c);
          } else {
            this.retreatTimer = 0.28;
          }
        }
        // Mid-range: projectile, dash-in, or jump-in
        else if (absDx < 320) {
          const r = Math.random();
          if (self.energy >= 50 && self.energy < 100 && r < this.cfg.specialChance * 0.4 && Math.abs(dy) < 50) {
            this.press('special', c);
          } else if (self.energy >= 100 && absDx < 170 && r < this.cfg.specialChance * 0.55) {
            this.press('special', c);
          } else if (self.dashCooldown <= 0 && r < this.cfg.dashChance * 0.55) {
            this.hold(dirToOpp > 0 ? 'right' : 'left', c);
            this.press('dash', c);
          } else if (dy < -75 && self.grounded && r < 0.55) {
            this.press('jump', c);
          } else if (r < 0.14 && self.grounded) {
            this.press('jump', c);
          }
        }
        // Long range: fire wave or close distance
        else {
          if (self.energy >= 50 && Math.random() < this.cfg.specialChance * 0.5 && Math.abs(dy) < 60) {
            this.press('special', c);
          }
        }

        // Spacing preference
        if (this.retreatTimer > 0) {
          this.desiredMove = -dirToOpp;
        } else if (absDx > 82) {
          this.desiredMove = Math.random() < this.cfg.aggression + 0.15 ? dirToOpp : 0;
        } else if (absDx < 48) {
          this.desiredMove = Math.random() < 0.45 ? -dirToOpp : 0;
        } else {
          this.desiredMove = Math.random() < 0.35 ? dirToOpp : 0;
        }
      }

      // Apply continuous movement
      if (this.desiredMove < 0) this.hold('left', c);
      else if (this.desiredMove > 0) this.hold('right', c);

      // Jump up toward opponent if opponent is on a higher platform
      if (dy < -95 && absDx < 200 && self.grounded && Math.random() < 0.04) {
        this.press('jump', c);
      }
    }
  }

  ns.AI_DIFFICULTIES = DIFFICULTIES;
  ns.AIController = AIController;
})(window.EdgeDuel);
