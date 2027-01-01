window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const ROUND_TIME = 60;
  const ROUNDS_TO_WIN = 2;
  const FIXED_DT = 1 / 60;

  class InputManager {
    constructor() {
      this.down = new Set();
      this.pressed = new Set();
      window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (!this.down.has(e.code)) {
          this.pressed.add(e.code);
        }
        this.down.add(e.code);
      });
      window.addEventListener('keyup', (e) => {
        this.down.delete(e.code);
      });
      window.addEventListener('blur', () => {
        this.down.clear();
        this.pressed.clear();
      });
    }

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

    setVirtualKey(code, isDown) {
      if (!code) return;
      if (isDown) {
        if (!this.down.has(code)) {
          this.pressed.add(code);
        }
        this.down.add(code);
      } else {
        this.down.delete(code);
      }
    }

    clearPressed() {
      this.pressed.clear();
    }
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  const CONTROL_PRESETS = {
    numpad: {
      label: 'Mit Numpad (Max. Abstand)',
      p1: {
        left: ['KeyA'],
        right: ['KeyD'],
        jump: ['KeyW'],
        block: ['KeyS'],
        light: ['KeyC', 'KeyE'],
        heavy: ['KeyV', 'KeyF'],
        dash: ['ShiftLeft', 'Space'],
        special: ['KeyQ', 'KeyX']
      },
      p2: {
        left: ['ArrowLeft'],
        right: ['ArrowRight'],
        jump: ['ArrowUp'],
        block: ['ArrowDown'],
        light: ['Numpad1', 'Numpad4'],
        heavy: ['Numpad2', 'Numpad5'],
        dash: ['Numpad0', 'Numpad3', 'ShiftRight'],
        special: ['NumpadEnter', 'Numpad6', 'NumpadAdd']
      }
    },
    laptop: {
      label: 'Laptop (Ohne Numpad)',
      p1: {
        left: ['KeyA'],
        right: ['KeyD'],
        jump: ['KeyW'],
        block: ['KeyS'],
        light: ['KeyE', 'KeyC'],
        heavy: ['KeyF', 'KeyV'],
        dash: ['ShiftLeft', 'Space'],
        special: ['KeyQ', 'KeyX']
      },
      p2: {
        left: ['ArrowLeft'],
        right: ['ArrowRight'],
        jump: ['ArrowUp'],
        block: ['ArrowDown'],
        light: ['Comma', 'Semicolon'],
        heavy: ['Period', 'Quote'],
        dash: ['ShiftRight', 'Slash'],
        special: ['KeyP', 'BracketLeft']
      }
    }
  };

  const STORAGE_KEY = 'edgeDuel_controls_v1';
  const PROGRESS_KEY = 'edgeDuel_progress_v1';
  const SLOTS_KEY = 'edgeDuel_saveSlots_v1';
  const ACTIVE_SLOT_KEY = 'edgeDuel_activeSlot_v1';

  function cloneControls(src) {
    const out = {};
    for (const k of Object.keys(src)) {
      out[k] = src[k].slice();
    }
    return out;
  }

  class Game {
    constructor(canvas, ui) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ui = ui;

      this.input = new InputManager();
      this.gamepad = ns.GamepadManager ? new ns.GamepadManager() : null;
      this.ai = new ns.AIController('medium');
      this.shop = new ns.ShopManager();
      this.progression = ns.ProgressionManager ? new ns.ProgressionManager() : null;
      this.achievements = new ns.AchievementManager((ach) => {
        if (this.ui.onAchievement) this.ui.onAchievement(ach);
      });
      this.sound = new ns.SoundFX();
      this.particles = new ns.ParticleSystem();
      this.events = ns.ArenaEventManager ? new ns.ArenaEventManager() : null;
      this.arena = new ns.Arena(canvas.width, canvas.height, 'dojo');
      this.controlPreset = 'numpad';
      this.gameMode = 'pvp'; // 'pvp' | 'ai' | 'story' | 'online'
      this.selectedStage = 'dojo';
      this.selectedAIDifficulty = 'medium';
      this.selectedP2Weapon = 'katana';
      this.selectedP1Char = 'karmesin';
      this.selectedP2Char = 'phantom';
      this.lastKillMove = null;
      this.storyChapter = 0;
      this.storyUnlocked = 0;
      this.storyCleared = [];
      this.storyStars = {};
      this.storyCompleted = false;
      this.bossRageTriggered = false;
      this.activeSlot = 1;

      const skin = this.shop.getEquippedSkin();
      this.p1 = new ns.Fighter('p1', 'KARMESIN', skin.color, skin.darkColor, 310, 1, cloneControls(CONTROL_PRESETS.numpad.p1));
      this.p2 = new ns.Fighter('p2', 'KOBALT', '#2563eb', '#1b49b5', 810, -1, cloneControls(CONTROL_PRESETS.numpad.p2));
      this.loadSavedControls();

      this.netSyncCounter = 0;
      this.lastSentInputJson = '';
      this.guestHeartbeat = 0;
      this.remoteTargets = { p1: null, p2: null };
      this.online = new ns.OnlineClient({
        onStatus: () => {
          if (this.ui.onOnlineStatus) this.ui.onOnlineStatus();
        },
        onError: (msg) => {
          if (this.ui.onOnlineError) this.ui.onOnlineError(msg);
        },
        onPeerJoined: () => {
          this.online.send({
            type: 'meta',
            stage: this.selectedStage,
            p1Weapon: this.p1.weaponKey,
            p1Color: this.p1.color
          });
        },
        onJoined: () => {
          this.online.send({ type: 'meta', p2Weapon: this.selectedP2Weapon });
        },
        onMeta: (msg) => {
          if (msg.stage) {
            this.selectedStage = msg.stage;
            this.arena.setStage(msg.stage);
          }
          if (msg.p1Weapon) this.p1.setWeapon(msg.p1Weapon);
          if (msg.p1Color) this.p1.color = msg.p1Color;
          if (msg.p2Weapon) {
            this.selectedP2Weapon = msg.p2Weapon;
            this.p2.setWeapon(msg.p2Weapon);
          }
          this.syncHUD();
          this.render();
          if (this.ui.onOnlineStatus) this.ui.onOnlineStatus();
        },
        onState: (s) => this.applyRemoteState(s),
        onBanner: (b) => {
          if (b.hide) this.ui.hideBanner();
          else this.ui.showBanner(b.sub, b.main);
        },
        onMatchEnd: (m) => {
          this.mode = 'matchOver';
          this.ui.hideBanner();
          this.ui.showMenu(m.title, m.subtitle, false, 'WARTEN AUF HOST', null);
        }
      });
      this.online.remoteInput.bindControls(this.p2.controls);

      this.projectiles = [];
      this.mode = 'menu'; // menu | intro | fight | roundEnd | paused | matchOver
      this.round = 1;
      this.timer = ROUND_TIME;
      this.phaseTimer = 0;
      this.hitstopTimer = 0;

      this.lastTime = 0;
      this.accumulator = 0;
      this.initSaveSlots();
      this.syncHUD();
    }

    setStage(stageKey) {
      this.selectedStage = stageKey;
      this.arena.setStage(stageKey);
      if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
        this.online.send({ type: 'meta', stage: stageKey });
      }
      this.render();
    }

    checkSynergyUnlock() {
      if (this.p1 && this.p1.synergy && this.achievements) {
        this.achievements.unlock(this.p1.synergy.id, this.shop, this.sound);
      }
    }

    setCharacter(playerId, charKey) {
      if (playerId === 'p1') {
        this.selectedP1Char = charKey;
        const customSkin = this.shop.equippedSkin !== 'crimson';
        this.p1.setCharacter(charKey, customSkin);
        this.applyShopEffects();
        this.checkSynergyUnlock();
      } else {
        if (this.gameMode === 'story') return; // Story bosses keep their fixed signature skin!
        this.selectedP2Char = charKey;
        this.p2.setCharacter(charKey, false);
      }
      this.syncHUD();
      this.render();
    }

    setWeapon(playerId, weaponKey) {
      if (this.gameMode === 'online' && this.online.role === 'guest') {
        this.selectedP2Weapon = weaponKey;
        this.p2.setWeapon(weaponKey);
        if (this.online.peerConnected) this.online.send({ type: 'meta', p2Weapon: weaponKey });
      } else if (playerId === 'p1') {
        this.p1.setWeapon(weaponKey);
        this.checkSynergyUnlock();
        if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
          this.online.send({ type: 'meta', p1Weapon: weaponKey });
        }
      } else {
        this.selectedP2Weapon = weaponKey;
        this.p2.setWeapon(weaponKey);
      }
      this.render();
    }

    setControlPreset(presetKey) {
      if (!CONTROL_PRESETS[presetKey]) return;
      this.controlPreset = presetKey;
      this.p1.controls = cloneControls(CONTROL_PRESETS[presetKey].p1);
      this.p2.controls = cloneControls(CONTROL_PRESETS[presetKey].p2);
      this.saveControls();
    }

    setKeyBind(playerId, action, code) {
      const target = playerId === 'p1' ? this.p1 : this.p2;
      const other = playerId === 'p1' ? this.p2 : this.p1;
      if (!target.controls[action]) return;

      const prevCode = target.controls[action][0];

      // Prevent duplicate bindings by swapping with any conflicting action
      for (const fighter of [target, other]) {
        for (const act of Object.keys(fighter.controls)) {
          if (fighter === target && act === action) continue;
          const idx = fighter.controls[act].indexOf(code);
          if (idx !== -1) {
            if (fighter.controls[act].length > 1) {
              fighter.controls[act].splice(idx, 1);
            } else if (prevCode) {
              fighter.controls[act][0] = prevCode;
            }
          }
        }
      }

      target.controls[action] = [code];
      this.saveControls();
    }

    saveControls() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            preset: this.controlPreset,
            p1: this.p1.controls,
            p2: this.p2.controls
          })
        );
      } catch (_) {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
    }

    getAllSlots() {
      try {
        const raw = localStorage.getItem(SLOTS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (_) {}
      return { 1: null, 2: null, 3: null };
    }

    writeAllSlots(slots) {
      try {
        localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
      } catch (_) {}
    }

    initSaveSlots() {
      try {
        const savedSlot = parseInt(localStorage.getItem(ACTIVE_SLOT_KEY), 10);
        if (savedSlot >= 1 && savedSlot <= 3) this.activeSlot = savedSlot;
      } catch (_) {}

      const slots = this.getAllSlots();
      // Migrate legacy v2.2 progress into Slot 1 if Slot 1 is empty
      if (!slots[1] && !slots[2] && !slots[3]) {
        this.loadProgress();
        this.saveToSlot(1);
      } else if (slots[this.activeSlot]) {
        this.loadFromSlot(this.activeSlot);
      }
    }

    saveToSlot(slotNum) {
      const slot = Math.max(1, Math.min(3, slotNum || this.activeSlot));
      this.activeSlot = slot;
      this.saveControls();
      this.shop.save();
      const slots = this.getAllSlots();
      slots[slot] = {
        savedAt: new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
        shop: this.shop.exportState(),
        progression: this.progression ? this.progression.exportState() : null,
        p1Weapon: this.p1.weaponKey,
        p2Weapon: this.selectedP2Weapon,
        stage: this.selectedStage,
        difficulty: this.selectedAIDifficulty,
        storyChapter: this.storyChapter,
        storyUnlocked: this.storyUnlocked,
        storyCleared: this.storyCleared.slice(),
        storyStars: { ...this.storyStars },
        storyCompleted: this.storyCompleted
      };
      this.writeAllSlots(slots);
      try {
        localStorage.setItem(ACTIVE_SLOT_KEY, String(slot));
      } catch (_) {}
      return true;
    }

    loadFromSlot(slotNum) {
      const slot = Math.max(1, Math.min(3, slotNum));
      this.activeSlot = slot;
      try {
        localStorage.setItem(ACTIVE_SLOT_KEY, String(slot));
      } catch (_) {}

      const slots = this.getAllSlots();
      const d = slots[slot];
      if (!d) {
        // Fresh empty slot
        this.shop.resetAll(false);
        if (this.progression) this.progression.reset();
        this.p1.setWeapon('katana');
        this.selectedP2Weapon = 'katana';
        this.p2.setWeapon('katana');
        this.selectedStage = 'dojo';
        this.arena.setStage('dojo');
        this.selectedAIDifficulty = 'medium';
        this.ai.setDifficulty('medium');
        this.storyChapter = 0;
        this.storyUnlocked = 0;
        this.storyCleared = [];
        this.storyStars = {};
        this.storyCompleted = false;
      } else {
        this.shop.importState(d.shop);
        if (this.progression) this.progression.importState(d.progression);
        this.p1.setWeapon(d.p1Weapon && this.shop.hasWeapon(d.p1Weapon) ? d.p1Weapon : 'katana');
        this.selectedP2Weapon = d.p2Weapon && this.shop.hasWeapon(d.p2Weapon) ? d.p2Weapon : 'katana';
        this.p2.setWeapon(this.selectedP2Weapon);
        this.selectedStage = d.stage && ns.STAGES[d.stage] && this.shop.hasMap(d.stage) ? d.stage : 'dojo';
        this.arena.setStage(this.selectedStage);
        this.selectedAIDifficulty = d.difficulty && ns.AI_DIFFICULTIES[d.difficulty] ? d.difficulty : 'medium';
        this.ai.setDifficulty(this.selectedAIDifficulty);
        this.storyChapter = Math.max(0, Math.min(ns.STORY_CHAPTERS.length - 1, d.storyChapter || 0));
        this.storyUnlocked = Math.max(this.storyChapter, Math.min(ns.STORY_CHAPTERS.length - 1, d.storyUnlocked || 0));
        this.storyCleared = Array.isArray(d.storyCleared) ? d.storyCleared.slice() : [];
        this.storyStars = d.storyStars && typeof d.storyStars === 'object' ? { ...d.storyStars } : {};
        this.storyCompleted = !!d.storyCompleted;
      }
      if (this.gameMode === 'story') this.applyStoryChapter(this.storyChapter);
      this.applyShopEffects();
      this.syncHUD();
      this.render();
    }

    deleteSlot(slotNum) {
      const slot = Math.max(1, Math.min(3, slotNum || this.activeSlot));
      const slots = this.getAllSlots();
      slots[slot] = null;
      this.writeAllSlots(slots);
      if (slot === this.activeSlot) {
        this.loadFromSlot(slot);
      }
    }

    saveAll() {
      return this.saveToSlot(this.activeSlot);
    }

    deleteSave() {
      this.deleteSlot(this.activeSlot);
    }

    loadProgress() {
      try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (d.p1Weapon && this.shop.hasWeapon(d.p1Weapon)) this.p1.setWeapon(d.p1Weapon);
        if (d.p2Weapon && this.shop.hasWeapon(d.p2Weapon)) {
          this.selectedP2Weapon = d.p2Weapon;
          this.p2.setWeapon(d.p2Weapon);
        }
        if (d.stage && ns.STAGES[d.stage]) {
          this.selectedStage = d.stage;
          this.arena.setStage(d.stage);
        }
        if (d.difficulty && ns.AI_DIFFICULTIES[d.difficulty]) {
          this.selectedAIDifficulty = d.difficulty;
          this.ai.setDifficulty(d.difficulty);
        }
        if (typeof d.storyChapter === 'number') {
          this.storyChapter = Math.max(0, Math.min(ns.STORY_CHAPTERS.length - 1, d.storyChapter));
        }
        if (typeof d.storyCompleted === 'boolean') {
          this.storyCompleted = d.storyCompleted;
        }
      } catch (_) {}
    }

    loadSavedControls() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data && data.p1 && data.p2) {
          if (data.preset && CONTROL_PRESETS[data.preset]) {
            this.controlPreset = data.preset;
          }
          for (const k of Object.keys(CONTROL_PRESETS.numpad.p1)) {
            if (Array.isArray(data.p1[k]) && data.p1[k].length > 0) {
              this.p1.controls[k] = data.p1[k].slice();
            }
            if (Array.isArray(data.p2[k]) && data.p2[k].length > 0) {
              this.p2.controls[k] = data.p2[k].slice();
            }
          }
        }
      } catch (_) {
        // Ignore corrupted storage
      }
    }

    setGameMode(mode) {
      this.gameMode = mode === 'story' ? 'story' : mode === 'ai' ? 'ai' : mode === 'online' ? 'online' : 'pvp';
      if (this.gameMode === 'story') {
        if (this.storyCompleted) {
          this.storyChapter = 0;
          this.storyCompleted = false;
        }
        this.applyStoryChapter(this.storyChapter);
      } else {
        this.p2.name = this.gameMode === 'ai' ? 'KOBALT (KI)' : this.gameMode === 'online' ? 'ONLINE-GEGNER' : 'KOBALT';
        this.p2.color = '#2563eb';
        this.p2.darkColor = '#1b49b5';
        this.p2.maxHp = 100;
        this.p2.setWeapon(this.selectedP2Weapon);
        this.ai.setDifficulty(this.selectedAIDifficulty);
        this.arena.setStage(this.selectedStage);
      }
      this.syncHUD();
      this.render();
    }

    setAIDifficulty(diff) {
      this.selectedAIDifficulty = diff;
      if (this.gameMode !== 'story') {
        this.ai.setDifficulty(diff);
      }
    }

    getCurrentStoryChapter() {
      return ns.STORY_CHAPTERS[this.storyChapter] || ns.STORY_CHAPTERS[0];
    }

    applyStoryChapter(index) {
      this.storyChapter = Math.max(0, Math.min(ns.STORY_CHAPTERS.length - 1, index));
      const ch = this.getCurrentStoryChapter();
      const r = ch.rival;
      this.arena.setStage(ch.stage);
      // Lock boss visual style & signature color (cannot be overridden by P2 character/skin picker)
      const bossStyle = r.bossRage ? 'titan' : 'classic';
      this.p2.character = {
        key: 'boss_' + ch.chapter,
        name: r.name,
        baseHp: r.maxHp,
        speedMult: 1,
        dashCooldownMult: 1,
        dashInvulnBonus: 0,
        guardMult: 1,
        energyMult: 1,
        parryEnergy: 35,
        counterBonus: 0.25,
        comboHeal: 0,
        visorStyle: bossStyle
      };
      this.p2.characterKey = this.p2.character.key;
      this.p2.name = r.name;
      this.p2.color = r.color;
      this.p2.darkColor = r.darkColor;
      this.p2.maxHp = r.maxHp;
      this.p2.setWeapon(r.weapon);
      this.ai.setDifficulty(r.difficulty);
    }

    selectStoryChapter(index) {
      if (index < 0 || index > this.storyUnlocked || index >= ns.STORY_CHAPTERS.length) return;
      this.storyChapter = index;
      this.applyStoryChapter(index);
      this.syncHUD();
      this.render();
    }

    resetStory() {
      this.storyChapter = 0;
      this.storyCompleted = false;
      this.applyStoryChapter(0);
    }

    startMatch() {
      if (this.gameMode === 'online') {
        if (!this.online.peerConnected) {
          if (this.ui.onOnlineError) this.ui.onOnlineError('Warte erst, bis ein Gegner deinem Raum beitritt!');
          return;
        }
        if (this.online.role === 'guest') return;
      }
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      if (this.gameMode === 'story') {
        if (this.storyCompleted) {
          this.resetStory();
        } else {
          this.applyStoryChapter(this.storyChapter);
        }
      }
      this.p1.roundsWon = 0;
      this.p2.roundsWon = 0;
      this.round = 1;
      this.ui.hideMenu();

      if (this.gameMode === 'story' && this.cutscene) {
        const ch = this.getCurrentStoryChapter();
        if (ch.cutscene && ch.cutscene.length > 0) {
          this.p1.reset(160, this.arena.floorY, 1);
          this.p2.reset(940, this.arena.floorY, -1);
          this.syncHUD();
          this.mode = 'cutscene';
          this.sound.bossIntro(ch.rival.name);
          this.cutscene.start(ch.cutscene, () => this.startRound());
          return;
        }
      }
      this.startRound();
    }

    applyShopEffects() {
      const skin = this.shop.getEquippedSkin();
      if (this.shop.equippedSkin !== 'crimson') {
        this.p1.color = skin.color;
        this.p1.darkColor = skin.darkColor;
      } else if (this.p1.character) {
        this.p1.color = this.p1.character.color;
        this.p1.darkColor = this.p1.character.darkColor;
      }
      const useSoloUpgrades = this.gameMode === 'ai' || this.gameMode === 'story';
      const baseHp = this.p1.character ? this.p1.character.baseHp : 100;
      const lvl = useSoloUpgrades && this.progression ? this.progression.getBonuses() : { damageMult: 1, bonusHp: 0, energyMult: 1 };
      this.p1.maxHp = baseHp + lvl.bonusHp + (useSoloUpgrades && this.shop.hasUpgrade('vitality') ? 15 : 0);
      this.p1.levelDmgMult = lvl.damageMult;
      this.p1.levelEnergyMult = lvl.energyMult;
      this.syncHUD();
      this.render();
    }

    startRound() {
      this.projectiles.length = 0;
      this.particles.clear();
      if (this.events) this.events.reset();
      this.arena.envGravityMult = 1;
      this.arena.envFrictionMult = 1;
      this.arena.envEnergyMult = 1;
      this.ai.reset();
      this.bossRageTriggered = false;
      this.applyShopEffects();
      this.p1.reset(310, this.arena.getFloorY ? this.arena.getFloorY(310) : this.arena.floorY, 1);
      this.p2.reset(810, this.arena.getFloorY ? this.arena.getFloorY(810) : this.arena.floorY, -1);
      const useSoloUpgrades = this.gameMode === 'ai' || this.gameMode === 'story';
      if (useSoloUpgrades && this.shop.hasUpgrade('startEnergy')) {
        this.p1.energy = 25;
      }
      this.timer = ROUND_TIME;
      this.hitstopTimer = 0;
      this.mode = 'intro';
      this.phaseTimer = 1.25;
      this.ui.showBanner(`RUNDE ${this.round}`, 'BEREIT...');
      if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
        this.online.send({ type: 'banner', sub: `RUNDE ${this.round}`, main: 'BEREIT...' });
        this.sendStateSnapshot();
      }
      this.sound.roundStart();
      this.syncHUD();
    }

    togglePause() {
      if (this.mode === 'fight') {
        this.mode = 'paused';
        this.ui.showMenu('PAUSE', 'Kampf pausiert · Esc zum Fortsetzen', true);
      } else if (this.mode === 'paused') {
        this.mode = 'fight';
        this.ui.hideMenu();
      }
    }

    toggleMute() {
      const muted = this.sound.toggleMute();
      this.ui.setMuted(muted);
    }

    run() {
      this.lastTime = performance.now();
      const loop = (now) => {
        const frameDt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;

        this.accumulator += frameDt;
        while (this.accumulator >= FIXED_DT) {
          this.step(FIXED_DT);
          this.accumulator -= FIXED_DT;
        }
        this.render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    step(dt) {
      // Poll gamepad only when not in hitstop so button presses are never swallowed!
      if (this.gamepad && this.hitstopTimer <= 0) {
        this.gamepad.poll(this);
      }

      // Online Guest mode: 0ms Client-Side Prediction for own fighter (p2) + smooth interpolation for Host (p1)!
      if (this.gameMode === 'online' && this.online.role === 'guest') {
        this.particles.update(dt);
        this.arena.update(dt);

        // Run local physics/movement prediction for Guest's own fighter (p2) so controls feel instant!
        if (this.mode === 'fight') {
          const prevP2Controls = this.p2.controls;
          this.p2.controls = this.p1.controls;
          this.p2.update(dt, this.input, this.p1, this.arena, this.particles, this.sound, () => {});
          this.p2.controls = prevP2Controls;
        }

        // Smoothly interpolate Host (p1) & softly reconcile Guest (p2) toward authoritative Host snapshot
        if (this.remoteTargets.p1) {
          const blend1 = Math.min(1, dt * 26);
          this.p1.x += (this.remoteTargets.p1.x - this.p1.x) * blend1;
          this.p1.y += (this.remoteTargets.p1.y - this.p1.y) * blend1;
        }
        if (this.remoteTargets.p2) {
          const err = Math.hypot(this.remoteTargets.p2.x - this.p2.x, this.remoteTargets.p2.y - this.p2.y);
          if (err > 110) {
            this.p2.x = this.remoteTargets.p2.x;
            this.p2.y = this.remoteTargets.p2.y;
          } else if (err > 4) {
            const blend2 = Math.min(1, dt * 10);
            this.p2.x += (this.remoteTargets.p2.x - this.p2.x) * blend2;
            this.p2.y += (this.remoteTargets.p2.y - this.p2.y) * blend2;
          }
        }

        this.guestHeartbeat += dt;
        this.sendGuestInputNow(false);
        this.input.clearPressed();
        return;
      }

      if (this.mode === 'cutscene' && this.cutscene) {
        this.cutscene.update(dt, this);
        this.input.clearPressed();
        return;
      }

      // Always update particles slightly when not paused/menu
      if (this.mode === 'menu' || this.mode === 'paused' || this.mode === 'matchOver') {
        this.input.clearPressed();
        return;
      }

      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
        this.particles.update(dt * 0.25);
        this.input.clearPressed();
        return;
      }

      this.particles.update(dt);
      this.arena.update(dt);

      if (this.mode === 'intro') {
        const prevPhase = this.phaseTimer;
        this.phaseTimer -= dt;
        if (prevPhase > 0.42 && this.phaseTimer <= 0.42) {
          this.ui.showBanner(`RUNDE ${this.round}`, 'FIGHT!');
          if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
            this.online.send({ type: 'banner', sub: `RUNDE ${this.round}`, main: 'FIGHT!' });
          }
        }
        if (this.phaseTimer <= 0) {
          this.mode = 'fight';
          this.ui.hideBanner();
          if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
            this.online.send({ type: 'banner', hide: true });
          }
        }
        if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
          this.netSyncCounter += 1;
          if (this.netSyncCounter % 3 === 0) this.sendStateSnapshot();
        }
        this.input.clearPressed();
        return;
      }

      if (this.mode === 'roundEnd') {
        this.phaseTimer -= dt;
        // Cleanly decelerate both fighters on K.O. so neither drifts endlessly across the arena
        this.p1.vx *= Math.pow(this.p1.grounded ? 0.001 : 0.08, dt);
        this.p2.vx *= Math.pow(this.p2.grounded ? 0.001 : 0.08, dt);
        if (Math.abs(this.p1.vx) < 8) this.p1.vx = 0;
        if (Math.abs(this.p2.vx) < 8) this.p2.vx = 0;
        this.p1.applyPhysics(dt, this.arena, this.particles);
        this.p2.applyPhysics(dt, this.arena, this.particles);
        if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
          this.netSyncCounter += 1;
          if (this.netSyncCounter % 3 === 0) this.sendStateSnapshot();
        }
        if (this.phaseTimer <= 0) {
          if (this.p1.roundsWon >= ROUNDS_TO_WIN || this.p2.roundsWon >= ROUNDS_TO_WIN) {
            this.mode = 'matchOver';
            const p1Won = this.p1.roundsWon > this.p2.roundsWon;
            this.ui.hideBanner();

            let reward = null;
            let xpResult = null;
            let firstClearBonus = 0;
            let earnedStars = 0;
            if (p1Won && this.gameMode === 'story') {
              const ch = this.getCurrentStoryChapter();
              const hpRatio = this.p1.hp / this.p1.maxHp;
              earnedStars = this.p2.roundsWon === 0 && hpRatio >= 0.6 ? 3 : this.p2.roundsWon === 0 ? 2 : 1;
              this.storyStars[this.storyChapter] = Math.max(this.storyStars[this.storyChapter] || 0, earnedStars);
              if (!this.storyCleared.includes(this.storyChapter)) {
                this.storyCleared.push(this.storyChapter);
                firstClearBonus = ch.firstClearBonus || 50;
              }
            }
            if (p1Won) {
              this.achievements.recordWin(this.shop, this.sound);
              if (this.gameMode === 'story' && this.storyChapter >= 5) {
                this.achievements.unlock('boss_slayer', this.shop, this.sound);
              }
              if (this.gameMode === 'story' && this.storyChapter === 7) {
                this.achievements.unlock('chronos_slayer', this.shop, this.sound);
              }
              if (this.gameMode === 'story' && earnedStars === 3) {
                this.achievements.unlock('star_hunter', this.shop, this.sound);
              }
              if (this.gameMode === 'story' && this.storyChapter === ns.STORY_CHAPTERS.length - 1) {
                this.achievements.unlock('story_master', this.shop, this.sound);
              }
              reward = this.shop.awardVictoryCoins({
                gameMode: this.gameMode,
                difficulty: this.ai.difficulty,
                storyChapter: this.storyChapter,
                firstClearBonus,
                p1Rounds: this.p1.roundsWon,
                p2Rounds: this.p2.roundsWon,
                p1HpRatio: Math.max(0, this.p1.hp / this.p1.maxHp)
              });
              if (this.progression) {
                xpResult = this.progression.awardVictoryXP(
                  {
                    gameMode: this.gameMode,
                    difficulty: this.ai.difficulty,
                    storyChapter: this.storyChapter,
                    p1Rounds: this.p1.roundsWon,
                    p2Rounds: this.p2.roundsWon
                  },
                  this.shop
                );
                reward.xp = xpResult;
                if (this.progression.level >= 10) {
                  this.achievements.unlock('rank_master', this.shop, this.sound);
                }
              }
              this.sound.coin();
            }

            if (this.gameMode === 'story') {
              const finishedCh = this.getCurrentStoryChapter();
              const starStr = earnedStars > 0 ? ' · ' + '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars) : '';
              if (p1Won) {
                const showAfterWin = () => {
                  if (this.storyChapter + 1 < ns.STORY_CHAPTERS.length) {
                    this.storyChapter += 1;
                    this.storyUnlocked = Math.max(this.storyUnlocked, this.storyChapter);
                    this.applyStoryChapter(this.storyChapter);
                    this.saveAll();
                    this.ui.showMenu(
                      `${finishedCh.rival.name} BESIEGT!${starStr}`,
                      `${finishedCh.victoryQuote} · Weiter zu Kapitel ${this.storyChapter + 1}/${ns.STORY_CHAPTERS.length}`,
                      false,
                      'NÄCHSTES KAPITEL',
                      reward
                    );
                  } else {
                    this.storyCompleted = true;
                    this.saveAll();
                    this.ui.showMenu(
                      `LEGENDE DER KANTEN!${starStr}`,
                      `${finishedCh.victoryQuote} Alle ${ns.STORY_CHAPTERS.length} Kapitel gemeistert!`,
                      false,
                      'STORY NEU STARTEN',
                      reward
                    );
                  }
                };
                if (this.cutscene && finishedCh.victoryQuote) {
                  this.mode = 'cutscene';
                  this.cutscene.start(
                    [
                      {
                        scene: `KAPITEL ${finishedCh.chapter} ABGESCHLOSSEN${starStr}`,
                        speaker: `${finishedCh.rival.name} (BESIEGT)`,
                        color: finishedCh.rival.color,
                        p1X: 380,
                        p2X: 740,
                        text: finishedCh.victoryQuote
                      }
                    ],
                    () => {
                      this.mode = 'matchOver';
                      showAfterWin();
                    }
                  );
                } else {
                  showAfterWin();
                }
              } else {
                this.ui.showMenu(
                  `NIEDERLAGE GEGEN ${finishedCh.rival.name}`,
                  `Kapitel ${finishedCh.chapter} / ${ns.STORY_CHAPTERS.length} · Tipp: Wechsle im Menü deine Waffe oder kaufe Upgrades im Shop!`,
                  false,
                  'KAPITEL WIEDERHOLEN',
                  null
                );
              }
            } else {
              if (p1Won) this.saveAll();
              const winner = p1Won ? this.p1 : this.p2;
              const title = `${winner.name} GEWINNT!`;
              const subtitle = `Endstand ${this.p1.roundsWon} : ${this.p2.roundsWon} · Enter für Revanche`;
              if (this.gameMode === 'online' && this.online.role === 'host') {
                this.online.send({ type: 'matchEnd', title, subtitle });
              }
              this.ui.showMenu(title, subtitle, false, null, reward);
            }
          } else {
            this.round += 1;
            this.startRound();
          }
        }
        this.input.clearPressed();
        return;
      }

      // Active fight
      this.timer = Math.max(0, this.timer - dt);
      const spawnProj = (proj) => this.projectiles.push(proj);

      if (this.events) {
        this.events.update(dt, this);
        this.arena.envGravityMult = this.events.getGravityMult();
        this.arena.envFrictionMult = this.events.getFrictionMult();
        this.arena.envEnergyMult = this.events.getEnergyMult();
      }

      this.p1.update(dt, this.input, this.p2, this.arena, this.particles, this.sound, spawnProj);
      if (this.gameMode === 'ai' || this.gameMode === 'story') {
        this.ai.update(dt, this.p2, this.p1, this.projectiles, this.arena);
        this.p2.update(dt, this.ai, this.p1, this.arena, this.particles, this.sound, spawnProj);
      } else if (this.gameMode === 'online' && this.online.role === 'host') {
        this.online.remoteInput.bindControls(this.p2.controls);
        this.p2.update(dt, this.online.remoteInput, this.p1, this.arena, this.particles, this.sound, spawnProj);
        this.online.remoteInput.clearPressed();
      } else {
        this.p2.update(dt, this.input, this.p1, this.arena, this.particles, this.sound, spawnProj);
      }

      this.resolveBodyPush();
      this.resolveMeleeHits();
      this.updateProjectiles(dt);

      // Story Boss Phase 2 Rage at <50% HP (Chapters 6-8)
      if (
        this.gameMode === 'story' &&
        !this.bossRageTriggered &&
        this.p2.hp > 0 &&
        this.p2.hp <= this.p2.maxHp * 0.5 &&
        this.getCurrentStoryChapter().rival.bossRage
      ) {
        this.bossRageTriggered = true;
        this.p2.energy = Math.min(100, this.p2.energy + 55);
        this.p2.flashTimer = 0.25;
        this.particles.spawnRing(this.p2.x, this.p2.y - this.p2.h * 0.5, '#eab308', 135, 6, 0.4);
        this.particles.spawnCallout(this.p2.x, this.p2.y - this.p2.h - 24, 'BOSS-ZORN!', '#eab308');
        this.particles.addShake(14);
        this.sound.bossRage(this.p2.name);
      }

      this.checkRoundEnd();
      this.syncHUD();

      // Host streams live state snapshots to Guest at ~30 Hz
      if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
        this.netSyncCounter += 1;
        if (this.netSyncCounter % 2 === 0) {
          this.sendStateSnapshot();
        }
      }

      this.input.clearPressed();
    }

    sendGuestInputNow(force) {
      if (this.gameMode !== 'online' || this.online.role !== 'guest' || !this.online.peerConnected) return;
      if (this.mode !== 'fight' && this.mode !== 'intro') return;
      const actions = ['left', 'right', 'jump', 'block', 'light', 'heavy', 'dash', 'special'];
      const down = {};
      const pressed = {};
      let hasPressed = false;
      for (const act of actions) {
        down[act] = this.input.isDown(this.p1.controls[act]);
        if (this.input.wasPressed(this.p1.controls[act])) {
          pressed[act] = true;
          hasPressed = true;
        }
      }
      const downJson = JSON.stringify(down);
      if (force || hasPressed || downJson !== this.lastSentInputJson || this.guestHeartbeat >= 0.2) {
        this.lastSentInputJson = downJson;
        this.guestHeartbeat = 0;
        this.online.send({ type: 'input', down, pressed });
      }
    }

    serializeFighter(f) {
      return {
        x: Math.round(f.x * 10) / 10,
        y: Math.round(f.y * 10) / 10,
        vx: Math.round(f.vx),
        vy: Math.round(f.vy),
        facing: f.facing,
        hp: f.hp,
        maxHp: f.maxHp,
        energy: Math.round(f.energy),
        guard: Math.round(f.guard),
        state: f.state,
        roundsWon: f.roundsWon,
        weaponKey: f.weaponKey,
        color: f.color,
        moveName: f.currentMove ? f.currentMove.name : null,
        moveTime: Math.round(f.moveTime * 1000) / 1000,
        parryTimer: f.parryTimer > 0 ? 0.1 : 0,
        flashTimer: f.flashTimer > 0 ? 0.08 : 0
      };
    }

    sendStateSnapshot() {
      this.online.send({
        type: 'state',
        state: {
          mode: this.mode,
          round: this.round,
          timer: Math.round(this.timer * 10) / 10,
          arenaTime: Math.round(this.arena.time * 100) / 100,
          stage: this.arena.stageKey,
          p1: this.serializeFighter(this.p1),
          p2: this.serializeFighter(this.p2),
          projectiles: this.projectiles.map((p) => ({
            x: Math.round(p.x),
            y: Math.round(p.y),
            vx: p.vx,
            vy: p.vy || 0,
            radius: p.radius,
            color: p.color,
            style: p.style
          }))
        }
      });
    }

    applyRemoteFighter(f, d, key) {
      const isLocalGuest = key === 'p2' && this.gameMode === 'online' && this.online.role === 'guest';
      this.remoteTargets[key] = { x: d.x, y: d.y };

      // Always sync authoritative combat stats
      f.hp = d.hp;
      f.maxHp = d.maxHp;
      f.energy = d.energy;
      f.guard = d.guard;
      f.roundsWon = d.roundsWon;
      f.color = d.color;
      if (f.weaponKey !== d.weaponKey) f.setWeapon(d.weaponKey);

      if (isLocalGuest) {
        // Only override local predicted state if Host forces hitstun/stunned/ko or round reset
        if (d.state === 'hitstun' || d.state === 'stunned' || d.state === 'ko' || this.mode !== 'fight') {
          f.state = d.state;
          f.vx = d.vx;
          f.vy = d.vy;
          f.x = d.x;
          f.y = d.y;
          f.currentMove = null;
        }
        return;
      }

      // Remote opponent (p1): snap on large teleports, lerp smoothly otherwise
      if (Math.hypot(d.x - f.x, d.y - f.y) > 140) {
        f.x = d.x;
        f.y = d.y;
      }
      f.vx = d.vx;
      f.vy = d.vy;
      f.facing = d.facing;
      f.state = d.state;
      f.currentMove = d.moveName && f.moves[d.moveName] ? f.moves[d.moveName] : null;
      f.moveTime = d.moveTime;
      f.parryTimer = d.parryTimer;
      f.flashTimer = d.flashTimer;
    }

    applyRemoteState(s) {
      if (this.mode === 'menu' || this.mode === 'matchOver') {
        this.ui.hideMenu();
      }
      this.mode = s.mode;
      this.round = s.round;
      this.timer = s.timer;
      if (this.arena.stageKey !== s.stage) this.arena.setStage(s.stage);
      this.arena.time = s.arenaTime;
      this.arena.update(0);
      this.applyRemoteFighter(this.p1, s.p1, 'p1');
      this.applyRemoteFighter(this.p2, s.p2, 'p2');
      this.projectiles = s.projectiles || [];
      this.syncHUD();
    }

    resolveBodyPush() {
      if (this.p1.state === 'dash' || this.p2.state === 'dash') return;
      if (this.p1.state === 'ko' || this.p2.state === 'ko') return;
      const verticalOverlap = Math.abs(this.p1.y - this.p2.y) < this.p1.h * 0.85;
      if (!verticalOverlap) return;

      const minDist = (this.p1.w + this.p2.w) * 0.48;
      const dx = this.p2.x - this.p1.x;
      const absDx = Math.abs(dx);
      if (absDx < minDist) {
        const push = (minDist - absDx) * 0.5;
        const dir = dx >= 0 ? 1 : -1;
        this.p1.x = Math.max(this.arena.leftWall + this.p1.w / 2, this.p1.x - dir * push);
        this.p2.x = Math.min(this.arena.rightWall - this.p2.w / 2, this.p2.x + dir * push);
      }
    }

    resolveMeleeHits() {
      const pairs = [
        [this.p1, this.p2],
        [this.p2, this.p1]
      ];
      for (const [attacker, defender] of pairs) {
        const hitbox = attacker.getActiveHitbox();
        if (!hitbox) continue;
        const hurtbox = defender.getHurtbox();
        if (rectsOverlap(hitbox, hurtbox)) {
          attacker.moveHasHit = true;
          const res = defender.receiveHit(
            {
              damage: hitbox.move.damage,
              knockbackX: hitbox.move.knockbackX,
              knockbackY: hitbox.move.knockbackY,
              hitstun: hitbox.move.hitstun,
              hitstop: hitbox.move.hitstop,
              energyGain: hitbox.move.energyGain,
              guardDamage: hitbox.move.guardDamage,
              heavy: hitbox.move.heavy,
              moveName: hitbox.move.name,
              dir: attacker.facing,
              melee: true
            },
            attacker,
            this.particles,
            this.sound
          );
          if (res.outcome === 'parry' && defender === this.p1) {
            this.achievements.recordParry(this.shop, this.sound);
          }
          if (attacker === this.p1 && attacker.comboCounter >= 4) {
            this.achievements.unlock('combo_king', this.shop, this.sound);
          }
          if (res.outcome === 'ko' && attacker === this.p1 && hitbox.move.name === 'overdrive') {
            this.achievements.unlock('overdrive_ko', this.shop, this.sound);
          }
          if (res.hitstop) {
            this.hitstopTimer = Math.max(this.hitstopTimer, res.hitstop);
          }
        }
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);

        // Boomerang reversal curve!
        if (p.boomerang) {
          p.age = (p.age || 0) + dt;
          const owner = p.ownerId === 'p1' ? this.p1 : this.p2;
          if (p.age > 0.34) {
            const dx = owner.x - p.x;
            p.vx += Math.sign(dx || -p.vx) * 2400 * dt;
            p.vx = Math.max(-920, Math.min(920, p.vx));
          }
        }

        p.x += p.vx * dt;
        p.y += (p.vy || 0) * dt;

        // Chakram wall ricochet!
        if (p.bounces > 0 && (p.x <= this.arena.leftWall + 8 || p.x >= this.arena.rightWall - 8)) {
          p.vx = -p.vx;
          p.bounces -= 1;
          p.x = Math.max(this.arena.leftWall + 10, Math.min(this.arena.rightWall - 10, p.x));
          this.particles.spawnHitSparks(p.x, p.y, '#eab308', 7, Math.sign(p.vx), 260);
          this.sound.block();
        }

        if (p.life <= 0 || p.x < this.arena.leftWall || p.x > this.arena.rightWall || p.y < 0 || p.y > this.arena.height) {
          this.particles.spawnHitSparks(p.x, p.y, p.color, 6, -Math.sign(p.vx), 220);
          this.projectiles.splice(i, 1);
          continue;
        }

        const target = p.ownerId === 'p1' ? this.p2 : this.p1;
        const owner = p.ownerId === 'p1' ? this.p1 : this.p2;
        const hb = target.getHurtbox();
        const projBox = { x: p.x - p.radius, y: p.y - p.radius, w: p.radius * 2, h: p.radius * 2 };

        if ((!p.hitCooldown || p.hitCooldown <= 0) && rectsOverlap(projBox, hb)) {
          const res = target.receiveHit(
            {
              damage: p.damage,
              knockbackX: p.knockbackX,
              knockbackY: p.knockbackY,
              hitstun: p.pull ? 0.42 : 0.3,
              hitstop: 0.065,
              energyGain: 0,
              guardDamage: p.guardDamage,
              heavy: true,
              pull: !!p.pull,
              freeze: !!p.freeze,
              dir: Math.sign(p.vx) || 1,
              sourceX: p.x,
              melee: false
            },
            owner,
            this.particles,
            this.sound
          );
          if (res.outcome !== 'miss') {
            if (res.hitstop) this.hitstopTimer = Math.max(this.hitstopTimer, res.hitstop);
            if (p.boomerang && p.age < 0.85) {
              p.hitCooldown = 0.28; // Can hit again on return flight!
            } else {
              this.projectiles.splice(i, 1);
            }
          }
        }
      }
    }

    checkRoundEnd() {
      if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.timer <= 0) {
        this.mode = 'roundEnd';
        this.phaseTimer = 1.9;

        let sub = '';
        let main = '';
        if (this.p1.hp <= 0 && this.p2.hp <= 0) {
          sub = 'DOPPEL K.O.';
          main = 'UNENTSCHIEDEN';
        } else if (this.p2.hp <= 0 || (this.timer <= 0 && this.p1.hp > this.p2.hp)) {
          this.p1.roundsWon += 1;
          sub = this.timer <= 0 ? 'ZEIT UM' : 'K.O.';
          main = `${this.p1.name} PUNKTET`;
          if (this.p1.hp >= this.p1.maxHp) this.achievements.unlock('flawless', this.shop, this.sound);
          if (this.p2.y > this.arena.height) this.achievements.unlock('ring_out', this.shop, this.sound);
        } else if (this.p1.hp <= 0 || (this.timer <= 0 && this.p2.hp > this.p1.hp)) {
          this.p2.roundsWon += 1;
          sub = this.timer <= 0 ? 'ZEIT UM' : 'K.O.';
          main = `${this.p2.name} PUNKTET`;
        } else {
          sub = 'ZEIT UM';
          main = 'UNENTSCHIEDEN';
        }
        this.ui.showBanner(sub, main);
        if (this.gameMode === 'online' && this.online.role === 'host' && this.online.peerConnected) {
          this.online.send({ type: 'banner', sub, main });
          this.sendStateSnapshot();
        }
        this.syncHUD();
      }
    }

    syncHUD() {
      this.ui.updateHUD(this.p1, this.p2, this.round, Math.ceil(this.timer));
    }

    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(this.particles.shakeX, this.particles.shakeY);

      this.arena.render(ctx, [this.p1, this.p2]);
      if (this.events && this.mode === 'fight') {
        this.events.render(ctx, this.arena);
      }
      this.particles.render(ctx);

      // Unique Weapon Projectiles
      for (const p of this.projectiles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        const dir = Math.sign(p.vx) || 1;
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#171a21';
        ctx.lineWidth = 2.5;
        if (p.style === 'quake') {
          // Ground shockwave spike
          ctx.beginPath();
          ctx.moveTo(dir * p.radius, 8);
          ctx.lineTo(dir * 2, -p.radius * 1.1);
          ctx.lineTo(-dir * p.radius * 0.9, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.style === 'kunai') {
          ctx.rotate(Math.atan2(p.vy || 0, p.vx));
          ctx.beginPath();
          ctx.moveTo(p.radius * 1.6, 0);
          ctx.lineTo(-p.radius * 0.8, -p.radius * 0.55);
          ctx.lineTo(-p.radius * 0.8, p.radius * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.style === 'harpoon') {
          ctx.beginPath();
          ctx.moveTo(dir * p.radius * 2, 0);
          ctx.lineTo(dir * 2, -p.radius * 0.7);
          ctx.lineTo(dir * 4, -3);
          ctx.lineTo(-dir * p.radius * 1.6, -3);
          ctx.lineTo(-dir * p.radius * 1.6, 3);
          ctx.lineTo(dir * 4, 3);
          ctx.lineTo(dir * 2, p.radius * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.style === 'laser') {
          ctx.rotate(Math.atan2(p.vy || 0, p.vx));
          ctx.fillRect(-p.radius * 1.4, -p.radius * 0.25, p.radius * 3.2, p.radius * 0.5);
          ctx.strokeRect(-p.radius * 1.4, -p.radius * 0.25, p.radius * 3.2, p.radius * 0.5);
        } else if (p.style === 'boomerang') {
          ctx.rotate(performance.now() * 0.025);
          ctx.lineWidth = 5;
          ctx.strokeStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.radius * 0.7, -p.radius * 0.8);
          ctx.lineTo(p.radius * 0.9, 0);
          ctx.lineTo(-p.radius * 0.7, p.radius * 0.8);
          ctx.stroke();
        } else if (p.style === 'frost') {
          ctx.rotate(performance.now() * 0.01);
          ctx.beginPath();
          ctx.moveTo(0, -p.radius);
          ctx.lineTo(p.radius * 0.75, 0);
          ctx.lineTo(0, p.radius);
          ctx.lineTo(-p.radius * 0.75, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (p.style === 'chakram') {
          ctx.rotate(performance.now() * 0.03);
          ctx.lineWidth = 4;
          ctx.strokeStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.85, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#171a21';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 0.55, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Katana crescent wave
          ctx.beginPath();
          ctx.moveTo(dir * p.radius * 1.35, 0);
          ctx.lineTo(-dir * p.radius * 0.7, -p.radius * 0.9);
          ctx.lineTo(-dir * p.radius * 0.35, 0);
          ctx.lineTo(-dir * p.radius * 0.7, p.radius * 0.9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      this.p1.render(ctx);
      this.p2.render(ctx);

      ctx.restore();
    }
  }

  ns.Game = Game;
})(window.EdgeDuel);
