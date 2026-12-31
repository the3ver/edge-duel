window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const DEADZONE = 0.28;

  class GamepadManager {
    constructor() {
      this.prevStates = [new Map(), new Map()];
      this.connectedCount = 0;
      this.names = [];
      this.layout = 'xbox'; // 'xbox' | 'nintendo'
      this.onChange = null;

      window.addEventListener('gamepadconnected', () => this.refreshInfo());
      window.addEventListener('gamepaddisconnected', () => this.refreshInfo());
    }

    setLayout(layout) {
      this.layout = layout === 'nintendo' ? 'nintendo' : 'xbox';
    }

    isNintendoPad(pad) {
      if (this.layout === 'nintendo') return true;
      const id = (pad && pad.id ? pad.id : '').toLowerCase();
      return id.includes('nintendo') || id.includes('pro controller') || id.includes('joy-con') || id.includes('057e');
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
      return !!(b && (b.pressed || b.value > 0.4));
    }

    readPadActions(pad) {
      const axX = (pad.axes && pad.axes[0]) || 0;
      const axY = (pad.axes && pad.axes[1]) || 0;
      const rAxX = (pad.axes && pad.axes[2]) || 0;
      const rAxY = (pad.axes && pad.axes[3]) || 0;
      const isNin = this.isNintendoPad(pad);

      if (isNin) {
        const rightStick = Math.abs(rAxX) > 0.45 || Math.abs(rAxY) > 0.45 || this.isBtnDown(pad, 11);
        return {
          left: axX < -DEADZONE || this.isBtnDown(pad, 14),
          right: axX > DEADZONE || this.isBtnDown(pad, 15),
          jump: this.isBtnDown(pad, 0) || this.isBtnDown(pad, 12) || axY < -0.58,
          block: this.isBtnDown(pad, 7), // ZR
          light: this.isBtnDown(pad, 2), // Y
          heavy: rightStick,             // Rechter Stick (neigen oder drücken)
          dash: this.isBtnDown(pad, 5),  // Nur R
          special: this.isBtnDown(pad, 1), // A
          start: this.isBtnDown(pad, 9), // +
          confirm: this.isBtnDown(pad, 1) || this.isBtnDown(pad, 9),
          cancel: this.isBtnDown(pad, 0)
        };
      }

      return {
        left: axX < -DEADZONE || this.isBtnDown(pad, 14),
        right: axX > DEADZONE || this.isBtnDown(pad, 15),
        jump: this.isBtnDown(pad, 0) || this.isBtnDown(pad, 12) || axY < -0.58,
        block: this.isBtnDown(pad, 4) || this.isBtnDown(pad, 6) || this.isBtnDown(pad, 13) || axY > 0.6,
        light: this.isBtnDown(pad, 2),
        heavy: this.isBtnDown(pad, 3),
        dash: this.isBtnDown(pad, 1) || this.isBtnDown(pad, 5),
        special: this.isBtnDown(pad, 7),
        start: this.isBtnDown(pad, 9),
        confirm: this.isBtnDown(pad, 0) || this.isBtnDown(pad, 9),
        cancel: this.isBtnDown(pad, 1)
      };
    }

    poll(game) {
      const pads = this.getPads();
      if (pads.length !== this.connectedCount) {
        this.connectedCount = pads.length;
        this.names = pads.map((p) => p.id || 'Controller');
        if (this.onChange) this.onChange(this.connectedCount, this.names);
      }
      if (pads.length === 0) return;

      const fighters = [game.p1, game.p2];
      for (let i = 0; i < Math.min(2, pads.length); i++) {
        const pad = pads[i];
        const actions = this.readPadActions(pad);
        const prev = this.prevStates[i];
        const fighter = fighters[i];

        // Menu / Cutscene / Pause navigation from Controller 1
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

        // Only inject P2 gamepad in local 2P mode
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

  ns.GamepadManager = GamepadManager;
})(window.EdgeDuel);
