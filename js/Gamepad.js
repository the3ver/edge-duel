window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const DEADZONE = 0.28;
  const STORAGE_KEY = 'edgeDuel_gamepad_v1';

  const DEFAULT_BINDINGS = {
    nintendo: {
      jump: { type: 'btn', index: 0 },     // B
      block: { type: 'btn', index: 7 },    // ZR
      light: { type: 'btn', index: 2 },    // Y
      heavy: { type: 'rstick' },           // Rechter Stick
      dash: { type: 'btn', index: 5 },     // R
      special: { type: 'btn', index: 1 },  // A
      start: { type: 'btn', index: 9 }     // +
    },
    xbox: {
      jump: { type: 'btn', index: 0 },     // A / ✕
      block: { type: 'btn', index: 4 },    // LB / L1
      light: { type: 'btn', index: 2 },    // X / ☐
      heavy: { type: 'btn', index: 3 },    // Y / △
      dash: { type: 'btn', index: 1 },     // B / ○
      special: { type: 'btn', index: 7 },  // RT / R2
      start: { type: 'btn', index: 9 }     // Start / Options
    }
  };

  const BTN_LABELS = {
    nintendo: {
      0: 'B', 1: 'A', 2: 'Y', 3: 'X',
      4: 'L', 5: 'R', 6: 'ZL', 7: 'ZR',
      8: '-', 9: '+', 10: 'L-Stick Klick', 11: 'R-Stick Klick',
      12: 'D-Pad ↑', 13: 'D-Pad ↓', 14: 'D-Pad ←', 15: 'D-Pad →'
    },
    xbox: {
      0: 'A / ✕', 1: 'B / ○', 2: 'X / ☐', 3: 'Y / △',
      4: 'LB / L1', 5: 'RB / R1', 6: 'LT / L2', 7: 'RT / R2',
      8: 'Back / Share', 9: 'Start / Options', 10: 'L3', 11: 'R3',
      12: 'D-Pad ↑', 13: 'D-Pad ↓', 14: 'D-Pad ←', 15: 'D-Pad →'
    }
  };

  function cloneBindings(src) {
    const out = {};
    for (const [k, v] of Object.entries(src)) out[k] = { ...v };
    return out;
  }

  function formatBinding(layout, bind) {
    if (!bind) return '—';
    if (bind.type === 'rstick') return 'R-Stick';
    const map = BTN_LABELS[layout === 'nintendo' ? 'nintendo' : 'xbox'];
    return map[bind.index] || `Btn ${bind.index}`;
  }

  function sameBinding(a, b) {
    if (!a || !b || a.type !== b.type) return false;
    return a.type === 'rstick' || a.index === b.index;
  }

  class GamepadManager {
    constructor() {
      this.prevStates = [new Map(), new Map()];
      this.connectedCount = 0;
      this.names = [];
      this.layout = 'nintendo'; // Default to user's Nintendo layout; switches cleanly per selection
      this.bindings = {
        nintendo: cloneBindings(DEFAULT_BINDINGS.nintendo),
        xbox: cloneBindings(DEFAULT_BINDINGS.xbox)
      };
      this.captureAction = null;
      this.capturePrevBtns = null;
      this.onCaptureDone = null;
      this.onChange = null;

      this.loadBindings();
      window.addEventListener('gamepadconnected', () => this.refreshInfo());
      window.addEventListener('gamepaddisconnected', () => this.refreshInfo());
    }

    loadBindings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        for (const lay of ['nintendo', 'xbox']) {
          if (d && d[lay]) {
            for (const act of Object.keys(DEFAULT_BINDINGS[lay])) {
              if (d[lay][act] && d[lay][act].type) {
                this.bindings[lay][act] = { ...d[lay][act] };
              }
            }
          }
        }
      } catch (_) {}
    }

    saveBindings() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bindings));
      } catch (_) {}
    }

    setLayout(layout) {
      this.layout = layout === 'nintendo' ? 'nintendo' : 'xbox';
    }

    getBindings(layout) {
      const lay = layout === 'nintendo' ? 'nintendo' : 'xbox';
      return this.bindings[lay];
    }

    resetLayout(layout) {
      const lay = layout === 'nintendo' ? 'nintendo' : 'xbox';
      this.bindings[lay] = cloneBindings(DEFAULT_BINDINGS[lay]);
      this.saveBindings();
    }

    setBinding(layout, action, newBind) {
      const lay = layout === 'nintendo' ? 'nintendo' : 'xbox';
      const map = this.bindings[lay];
      if (!map[action]) return;
      const prev = map[action];
      // Swap if another action already uses this exact button/stick
      for (const act of Object.keys(map)) {
        if (act !== action && sameBinding(map[act], newBind)) {
          map[act] = { ...prev };
        }
      }
      map[action] = { ...newBind };
      this.saveBindings();
    }

    startCapture(layout, action, onDone) {
      this.setLayout(layout);
      this.captureAction = action;
      this.onCaptureDone = onDone || null;
      this.capturePrevBtns = null;
    }

    cancelCapture() {
      this.captureAction = null;
      this.capturePrevBtns = null;
      this.onCaptureDone = null;
    }

    getPads() {
      if (!navigator.getGamepads) return [];
      const raw = navigator.getGamepads();
      const pads = [];
      for (let i = 0; i < raw.length; i++) {
        if (raw[i] && raw[i].connected) pads.push(raw[i]);
      }
      return pads;
    }

    refreshInfo() {
      const pads = this.getPads();
      const count = pads.length;
      const names = pads.map((p) => p.id || 'Controller');
      if (count !== this.connectedCount) {
        this.connectedCount = count;
        this.names = names;
        if (this.onChange) this.onChange(count, names);
      }
    }

    isBtnDown(pad, idx) {
      const b = pad.buttons && pad.buttons[idx];
      return !!(b && (b.pressed || b.value > 0.45));
    }

    isBindDown(pad, bind) {
      if (!bind) return false;
      if (bind.type === 'rstick') {
        const rAxX = (pad.axes && pad.axes[2]) || 0;
        const rAxY = (pad.axes && pad.axes[3]) || 0;
        return Math.abs(rAxX) > 0.45 || Math.abs(rAxY) > 0.45 || this.isBtnDown(pad, 11);
      }
      return this.isBtnDown(pad, bind.index);
    }

    isNintendoPad(pad) {
      if (this.layout === 'nintendo') return true;
      const id = (pad && pad.id ? pad.id : '').toLowerCase();
      return id.includes('nintendo') || id.includes('pro controller') || id.includes('joy-con') || id.includes('057e');
    }

    readPadActions(pad) {
      const axX = (pad.axes && pad.axes[0]) || 0;
      const axY = (pad.axes && pad.axes[1]) || 0;
      const lay = this.isNintendoPad(pad) ? 'nintendo' : 'xbox';
      const b = this.bindings[lay];

      return {
        left: axX < -DEADZONE || this.isBtnDown(pad, 14),
        right: axX > DEADZONE || this.isBtnDown(pad, 15),
        jump: this.isBindDown(pad, b.jump) || this.isBtnDown(pad, 12) || axY < -0.58,
        block: this.isBindDown(pad, b.block),
        light: this.isBindDown(pad, b.light),
        heavy: this.isBindDown(pad, b.heavy),
        dash: this.isBindDown(pad, b.dash),
        special: this.isBindDown(pad, b.special),
        start: this.isBindDown(pad, b.start),
        confirm: lay === 'nintendo' ? this.isBtnDown(pad, 1) || this.isBindDown(pad, b.start) : this.isBtnDown(pad, 0) || this.isBindDown(pad, b.start),
        cancel: lay === 'nintendo' ? this.isBtnDown(pad, 0) : this.isBtnDown(pad, 1)
      };
    }

    pollCapture(pad) {
      const curBtns = [];
      for (let i = 0; i < (pad.buttons ? pad.buttons.length : 0); i++) {
        curBtns[i] = this.isBtnDown(pad, i);
      }
      const rAxX = (pad.axes && pad.axes[2]) || 0;
      const rAxY = (pad.axes && pad.axes[3]) || 0;
      const rStickNow = Math.abs(rAxX) > 0.55 || Math.abs(rAxY) > 0.55;

      if (!this.capturePrevBtns) {
        this.capturePrevBtns = { btns: curBtns, rStick: rStickNow };
        return;
      }

      // Check newly tilted right stick
      if (rStickNow && !this.capturePrevBtns.rStick) {
        const act = this.captureAction;
        const cb = this.onCaptureDone;
        this.setBinding(this.layout, act, { type: 'rstick' });
        this.cancelCapture();
        if (cb) cb();
        return;
      }

      // Check newly pressed button
      for (let i = 0; i < curBtns.length; i++) {
        if (curBtns[i] && !this.capturePrevBtns.btns[i]) {
          const act = this.captureAction;
          const cb = this.onCaptureDone;
          this.setBinding(this.layout, act, { type: 'btn', index: i });
          this.cancelCapture();
          if (cb) cb();
          return;
        }
      }

      this.capturePrevBtns = { btns: curBtns, rStick: rStickNow };
    }

    poll(game) {
      const pads = this.getPads();
      if (pads.length !== this.connectedCount) {
        this.connectedCount = pads.length;
        this.names = pads.map((p) => p.id || 'Controller');
        if (this.onChange) this.onChange(this.connectedCount, this.names);
      }
      if (pads.length === 0) return;

      // Intercept input when capturing a new controller binding
      if (this.captureAction) {
        this.pollCapture(pads[0]);
        return;
      }

      const fighters = [game.p1, game.p2];
      for (let i = 0; i < Math.min(2, pads.length); i++) {
        const pad = pads[i];
        const actions = this.readPadActions(pad);
        const prev = this.prevStates[i];
        const fighter = fighters[i];

        if (i === 0) {
          const justStart = actions.start && !prev.get('start');
          const justConfirm = actions.confirm && !prev.get('confirm');
          const justCancel = actions.cancel && !prev.get('cancel');

          if (game.cutscene && game.cutscene.active) {
            if (justConfirm) game.cutscene.advance();
            else if (justCancel) game.cutscene.skip();
          } else if (justStart) {
            if (game.mode === 'fight' || game.mode === 'paused') game.togglePause();
            else if (game.mode === 'menu' || game.mode === 'matchOver') game.startMatch();
          } else if (justConfirm && (game.mode === 'menu' || game.mode === 'matchOver')) {
            game.startMatch();
          }
        }

        const allowFighter = i === 0 || game.gameMode === 'pvp';
        if (allowFighter && fighter && fighter.controls) {
          const combatKeys = ['left', 'right', 'jump', 'block', 'light', 'heavy', 'dash', 'special'];
          for (const act of combatKeys) {
            const isNow = !!actions[act];
            const was = !!prev.get(act);
            const code = fighter.controls[act] && fighter.controls[act][0];
            if (!code) continue;
            if (isNow !== was) {
              game.input.setVirtualKey(code, isNow);
              if (i === 0 && game.gameMode === 'online' && game.online.role === 'guest') {
                game.sendGuestInputNow(true);
              }
            }
          }
        }

        for (const [k, v] of Object.entries(actions)) {
          prev.set(k, v);
        }
      }
    }
  }

  ns.formatGamepadBinding = formatBinding;
  ns.GamepadManager = GamepadManager;
})(window.EdgeDuel);
