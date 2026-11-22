window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    tone(freqStart, freqEnd, duration, type = 'triangle', volume = 0.16, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    noise(duration, volume = 0.14, filterFreq = 1200, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    jump(isAirJump = false) {
      this.tone(isAirJump ? 340 : 240, isAirJump ? 640 : 480, 0.11, 'sine', 0.1);
    }

    land() {
      this.tone(110, 52, 0.06, 'sine', 0.07);
    }

    jumpPad() {
      this.tone(220, 880, 0.22, 'triangle', 0.16);
      this.tone(440, 1180, 0.18, 'sine', 0.1, 0.03);
    }

    dash() {
      this.noise(0.11, 0.13, 1900);
      this.tone(540, 180, 0.1, 'triangle', 0.09);
    }

    swing(heavy = false, weaponKey = 'katana') {
      if (weaponKey === 'hammer' || weaponKey === 'greatsword') {
        this.noise(heavy ? 0.22 : 0.13, heavy ? 0.2 : 0.12, 480);
        this.tone(heavy ? 165 : 220, 60, heavy ? 0.18 : 0.11, 'sawtooth', 0.11);
      } else if (weaponKey === 'daggers') {
        this.noise(0.07, 0.11, 2800);
        this.tone(760, 340, 0.065, 'triangle', 0.08);
      } else if (weaponKey === 'whip') {
        this.noise(0.09, 0.18, 3200);
        this.tone(900, 240, 0.09, 'sawtooth', 0.09);
      } else if (weaponKey === 'bow') {
        this.tone(680, 1120, 0.09, 'sine', 0.1);
      } else if (weaponKey === 'scythe') {
        this.noise(0.16, 0.14, 950);
        this.tone(360, 130, 0.14, 'sawtooth', 0.09);
      } else if (weaponKey === 'gauntlets') {
        this.noise(0.1, 0.15, 700);
        this.tone(260, 95, 0.09, 'square', 0.09);
      } else {
        // Katana / Spear crisp blade whoosh
        this.noise(heavy ? 0.16 : 0.09, heavy ? 0.15 : 0.1, heavy ? 1400 : 2100);
        this.tone(heavy ? 480 : 620, heavy ? 170 : 260, heavy ? 0.13 : 0.08, 'triangle', 0.08);
      }
    }

    hit(heavy = false, weaponKey = 'katana') {
      if (weaponKey === 'hammer' || weaponKey === 'greatsword' || weaponKey === 'gauntlets') {
        this.noise(heavy ? 0.22 : 0.13, heavy ? 0.26 : 0.18, 420);
        this.tone(heavy ? 130 : 185, 34, heavy ? 0.22 : 0.13, 'sawtooth', heavy ? 0.24 : 0.16);
      } else if (weaponKey === 'bow') {
        this.tone(920, 220, 0.12, 'sawtooth', 0.15);
        this.noise(0.08, 0.14, 2200);
      } else {
        this.noise(heavy ? 0.18 : 0.1, heavy ? 0.24 : 0.16, heavy ? 700 : 1200);
        this.tone(heavy ? 175 : 240, 44, heavy ? 0.18 : 0.1, 'sawtooth', heavy ? 0.2 : 0.14);
      }
    }

    block() {
      this.tone(380, 190, 0.09, 'square', 0.1);
      this.noise(0.06, 0.09, 2400);
    }

    parry() {
      this.tone(880, 1320, 0.26, 'sine', 0.18);
      this.tone(1320, 1760, 0.32, 'triangle', 0.14, 0.02);
      this.tone(2200, 1980, 0.22, 'sine', 0.09, 0.03);
    }

    guardBreak() {
      this.noise(0.24, 0.26, 500);
      this.tone(300, 65, 0.28, 'sawtooth', 0.2);
      this.tone(180, 50, 0.3, 'square', 0.14, 0.04);
    }

    heal() {
      this.tone(520, 780, 0.14, 'sine', 0.1);
      this.tone(780, 1040, 0.16, 'sine', 0.09, 0.06);
    }

    coin() {
      this.tone(988, 1318, 0.09, 'sine', 0.13);
      this.tone(1318, 1760, 0.16, 'triangle', 0.12, 0.07);
    }

    special(overdrive = false) {
      if (overdrive) {
        this.tone(220, 880, 0.22, 'sawtooth', 0.16);
        this.tone(440, 1320, 0.28, 'triangle', 0.14, 0.05);
        this.noise(0.2, 0.16, 1600);
      } else {
        this.tone(460, 920, 0.14, 'triangle', 0.14);
        this.noise(0.12, 0.12, 2200);
      }
    }

    bossIntro(bossName = '') {
      const name = String(bossName).toUpperCase();
      if (name.includes('VULKANUS')) {
        // Volcanic rumble
        this.noise(0.45, 0.24, 280);
        this.tone(110, 42, 0.5, 'sawtooth', 0.22);
        this.tone(165, 55, 0.45, 'triangle', 0.16, 0.08);
      } else if (name.includes('ASTRA')) {
        // Ethereal eclipse chord
        this.tone(330, 495, 0.42, 'sine', 0.14);
        this.tone(495, 740, 0.46, 'triangle', 0.12, 0.06);
        this.tone(990, 660, 0.38, 'sine', 0.09, 0.12);
      } else if (name.includes('CHRONOS')) {
        // Clockwork ticks + deep time gong!
        this.tone(1200, 900, 0.04, 'square', 0.1, 0);
        this.tone(1200, 900, 0.04, 'square', 0.1, 0.14);
        this.tone(140, 48, 0.65, 'sawtooth', 0.22, 0.22);
        this.tone(280, 210, 0.55, 'triangle', 0.15, 0.24);
      } else {
        this.tone(260, 195, 0.28, 'triangle', 0.14);
        this.tone(390, 520, 0.24, 'sine', 0.12, 0.08);
      }
    }

    bossRage(bossName = '') {
      this.bossIntro(bossName);
      this.tone(180, 720, 0.35, 'sawtooth', 0.18, 0.05);
      this.noise(0.32, 0.22, 900, 0.04);
    }

    voiceBlip(speaker = '') {
      const s = String(speaker).toUpperCase();
      let freq = 420;
      let type = 'triangle';
      if (s.includes('KARMESIN')) {
        freq = 510;
        type = 'sine';
      } else if (s.includes('VULKANUS') || s.includes('BASTION') || s.includes('CHRONOS')) {
        freq = 175;
        type = 'sawtooth';
      } else if (s.includes('ASTRA') || s.includes('LYRA') || s.includes('NYX')) {
        freq = 640;
        type = 'sine';
      } else if (s.includes('VEX') || s.includes('ORION')) {
        freq = 320;
        type = 'triangle';
      }
      this.tone(freq, freq * 0.94, 0.032, type, 0.045);
    }

    ko() {
      this.noise(0.45, 0.28, 420);
      this.tone(190, 36, 0.55, 'sawtooth', 0.24);
      this.tone(120, 28, 0.6, 'sine', 0.22, 0.05);
    }

    roundStart() {
      this.tone(523.25, 523.25, 0.11, 'triangle', 0.12);
      this.tone(783.99, 783.99, 0.2, 'triangle', 0.14, 0.12);
    }
  }

  ns.SoundFX = SoundFX;
})(window.EdgeDuel);
