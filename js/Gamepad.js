window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const DEADZONE = 0.3;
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
      this.prevStates = new Map();     // pad.index -> Map(action -> bool)
      this.baseAxes = new Map();       // pad.index -> resting axes snapshot
      this.connectedCount = 0;
      this.names = [];
      this.lastInputLabel = '';
      this.layout = 'nintendo';
      this.bindings = {
        nintendo: cloneBindings(DEFAULT_BINDINGS.nintendo),
        xbox: cloneBindings(DEFAULT_BINDINGS.xbox)
      };
      this.captureAction = null;
      this.capturePrev = new Map();
      this.onCaptureDone = null;
      this.onChange = null;
      this.onActivity = null;

      this.loadBindings();
      window.addEventListener('gamepadconnected', () => this.refreshInfo());
      window.addEventListener('gamepaddisconnected', (e) => {
        if (e.gamepad) {
          this.prevStates.delete(e.gamepad.index);
          this.baseAxes.delete(e.gamepad.index);
        }
        this.refreshInfo();
      });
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
      this.capturePrev.clear();
    }

    cancelCapture() {
      this.captureAction = null;
      this.capturePrev.clear();
      this.onCaptureDone = null;
    }

    getPads() {
      const fn = navigator.getGamepads || navigator.webkitGetGamepads;
      if (!fn) return [];
      const raw = fn.call(navigator) || [];
      const pads = [];
      for (let i = 0; i < raw.length; i++) {
        if (raw[i] && raw[i].connected !== false) pads.push(raw[i]);
      }
      return pads;
    }

    getDebugSummary() {
      const pads = this.getPads();
      if (pads.length === 0) {
        return {
          connected: false,
          text: 'Kein Controller vom Browser erkannt – Taste drücken oder in Chrome/Edge testen',
          live: ''
        };
      }
      const p = pads[0];
      const pressedBtns = [];
      for (let i = 0; i < (p.buttons ? p.buttons.length : 0); i++) {
        if (this.isBtnDown(p, i)) pressedBtns.push(`Btn ${i}`);
      }
      const activeAxes = [];
      for (let i = 0; i < (p.axes ? p.axes.length : 0); i++) {
        const d = this.getAxisDelta(p, i);
        if (Math.abs(d) > 0.35) activeAxes.push(`Achse ${i}: ${d.toFixed(1)}`);
      }
      const shortName = (p.id || 'Controller').slice(0, 34);
      const liveParts = [...pressedBtns, ...activeAxes];
      return {
        connected: true,
        text: `✓ ${pads.length}x verbunden: ${shortName} (${p.mapping || 'raw'})`,
        live: liveParts.length > 0 ? `Live-Signal: ${liveParts.join(' · ')}` : 'Live-Signal: bereit (drücke eine Taste zum Testen)'
      };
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

    getAxisDelta(pad, idx) {
      if (!pad.axes || idx >= pad.axes.length) return 0;
      const val = pad.axes[idx] || 0;
      // Primary stick axes always center at 0.0 (never lock a mid-tilt wakeup as resting!)
      if (idx === 0 || idx === 1) return val;
      if (pad.mapping === 'standard' && (idx === 2 || idx === 3)) return val;

      if (!this.baseAxes.has(pad.index)) {
        // Only calibrate non-standard extra axes that rest at -1.0 or +1.0 (e.g. analog triggers)
        const snap = [];
        for (let i = 0; i < pad.axes.length; i++) {
          const v = pad.axes[i] || 0;
          snap[i] = Math.abs(v) > 0.85 ? v : 0;
        }
        this.baseAxes.set(pad.index, snap);
      }
      const snap = this.baseAxes.get(pad.index);
      // Self-heal: if an axis ever returns to center (0.0), clear its resting offset
      if (Math.abs(val) < 0.2 && snap[idx] !== 0) snap[idx] = 0;
      return val - (snap[idx] || 0);
    }

    isBtnDown(pad, idx) {
      const b = pad.buttons && pad.buttons[idx];
      return !!(b && (b.pressed || b.value > 0.45));
    }

    isRightStickTilted(pad) {
      // Standard mapping uses axes 2 & 3; non-standard Windows DirectInput may map right stick to 4 & 5
      const axesToCheck = pad.mapping === 'standard' ? [2, 3] : [2, 3, 4, 5];
      for (const idx of axesToCheck) {
        if (pad.axes && idx < pad.axes.length && Math.abs(this.getAxisDelta(pad, idx)) > 0.45) {
          return true;
        }
      }
      return false;
    }

    isBindDown(pad, bind) {
      if (!bind) return false;
      if (bind.type === 'rstick') {
        return this.isRightStickTilted(pad) || this.isBtnDown(pad, 11);
      }
      return this.isBtnDown(pad, bind.index);
    }

    isNintendoPad(pad) {
      if (this.layout === 'nintendo') return true;
      const id = (pad && pad.id ? pad.id : '').toLowerCase();
      return id.includes('nintendo') || id.includes('pro controller') || id.includes('joy-con') || id.includes('057e');
    }

    readPadActions(pad) {
      const axX = this.getAxisDelta(pad, 0);
      const axY = this.getAxisDelta(pad, 1);
      const lay = this.isNintendoPad(pad) ? 'nintendo' : 'xbox';
      const b = this.bindings[lay];

      // Support HAT-switch D-Pad on non-standard DirectInput controllers (axes[9])
      let hatLeft = false;
      let hatRight = false;
      let hatUp = false;
      if (pad.axes && pad.axes.length >= 10 && pad.mapping !== 'standard') {
        const h = pad.axes[9];
        if (h >= -1.05 && h <= 1.05) {
          if (Math.abs(h + 1.0) < 0.15) hatUp = true;
          if (Math.abs(h - 0.714) < 0.15) hatLeft = true;
          if (Math.abs(h + 0.428) < 0.15) hatRight = true;
        }
      }

      return {
        left: axX < -DEADZONE || this.isBtnDown(pad, 14) || hatLeft,
        right: axX > DEADZONE || this.isBtnDown(pad, 15) || hatRight,
        jump: this.isBindDown(pad, b.jump) || this.isBtnDown(pad, 12) || hatUp || axY < -0.58,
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

    pollCapture(pads) {
      for (const pad of pads) {
        const curBtns = [];
        for (let i = 0; i < (pad.buttons ? pad.buttons.length : 0); i++) {
          curBtns[i] = this.isBtnDown(pad, i);
        }
        const rStickNow = this.isRightStickTilted(pad);
        const prev = this.capturePrev.get(pad.index);
        if (!prev) {
          this.capturePrev.set(pad.index, { btns: curBtns, rStick: rStickNow });
          continue;
        }
        if (rStickNow && !prev.rStick) {
          const act = this.captureAction;
          const cb = this.onCaptureDone;
          this.setBinding(this.layout, act, { type: 'rstick' });
          this.cancelCapture();
          if (cb) cb();
          return;
        }
        for (let i = 0; i < curBtns.length; i++) {
          if (curBtns[i] && !prev.btns[i]) {
            const act = this.captureAction;
            const cb = this.onCaptureDone;
            this.setBinding(this.layout, act, { type: 'btn', index: i });
            this.cancelCapture();
            if (cb) cb();
            return;
          }
        }
        this.capturePrev.set(pad.index, { btns: curBtns, rStick: rStickNow });
      }
    }

    poll(game) {
      const pads = this.getPads();
      if (pads.length !== this.connectedCount) {
        this.connectedCount = pads.length;
        this.names = pads.map((p) => p.id || 'Controller');
        if (this.onChange) this.onChange(this.connectedCount, this.names);
      }
      if (this.onLiveDebug) this.onLiveDebug(this.getDebugSummary());
      if (pads.length === 0) return;

      if (this.captureAction) {
        this.pollCapture(pads);
        return;
      }

      const combatKeys = ['left', 'right', 'jump', 'block', 'light', 'heavy', 'dash', 'special'];
      const isPvP = game.gameMode === 'pvp';

      for (let slot = 0; slot < pads.length; slot++) {
        const pad = pads[slot];
        const actions = this.readPadActions(pad);
        if (!this.prevStates.has(pad.index)) this.prevStates.set(pad.index, new Map());
        const prev = this.prevStates.get(pad.index);

        // In solo/story/online modes, ANY connected controller controls Player 1!
        // In 2P Lokal, slot 0 -> P1, slot 1 -> P2.
        const targetFighter = isPvP ? (slot === 0 ? game.p1 : slot === 1 ? game.p2 : null) : game.p1;
        const isPrimary = !isPvP || slot === 0;

        if (isPrimary) {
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

        if (targetFighter && targetFighter.controls) {
          for (const act of combatKeys) {
            const isNow = !!actions[act];
            const was = !!prev.get(act);
            const code = targetFighter.controls[act] && targetFighter.controls[act][0];
            if (!code) continue;

            if (isNow) {
              // Keep continuous hold synced (left/right/block) AND fire edge-trigger on fresh press
              if (!was) {
                game.input.setVirtualKey(code, true);
                this.lastInputLabel = act.toUpperCase();
                if (this.onActivity) this.onActivity(this.lastInputLabel);
              } else {
                game.input.down.add(code);
              }
              if (targetFighter === game.p1 && game.gameMode === 'online' && game.online.role === 'guest' && !was) {
                game.sendGuestInputNow(true);
              }
            } else if (was) {
              game.input.setVirtualKey(code, false);
              if (targetFighter === game.p1 && game.gameMode === 'online' && game.online.role === 'guest') {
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
