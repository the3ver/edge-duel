window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  class CutsceneManager {
    constructor(uiEls) {
      this.els = uiEls;
      this.active = false;
      this.slides = [];
      this.index = 0;
      this.charProgress = 0;
      this.onComplete = null;
      this.timer = 0;
    }

    start(slides, onComplete) {
      if (!slides || slides.length === 0) {
        if (onComplete) onComplete();
        return;
      }
      this.active = true;
      this.slides = slides;
      this.index = 0;
      this.charProgress = 0;
      this.timer = 0;
      this.onComplete = onComplete;
      this.els.overlay.classList.remove('hidden');
      this.renderSlide();
    }

    update(dt, game) {
      if (!this.active) return;
      this.timer += dt;
      const slide = this.slides[this.index];
      if (!slide) return;

      // Typewriter text reveal with character-specific voice blips!
      const fullText = slide.text || '';
      if (this.charProgress < fullText.length) {
        const prevChars = Math.floor(this.charProgress);
        this.charProgress = Math.min(fullText.length, this.charProgress + dt * 52);
        const curChars = Math.floor(this.charProgress);
        this.els.text.textContent = fullText.slice(0, curChars);
        if (curChars > prevChars && curChars % 3 === 0 && game && game.sound) {
          game.sound.voiceBlip(slide.speaker);
        }
      }

      // Subtle dramatic camera / character entrance animation on canvas
      if (game && game.p1 && game.p2) {
        const targetP1X = slide.p1X !== undefined ? slide.p1X : 310;
        const targetP2X = slide.p2X !== undefined ? slide.p2X : 810;
        game.p1.x += (targetP1X - game.p1.x) * Math.min(1, dt * 6);
        game.p2.x += (targetP2X - game.p2.x) * Math.min(1, dt * 6);
        game.p1.y = game.arena.floorY;
        game.p2.y = game.arena.floorY;
        game.p1.facing = 1;
        game.p2.facing = -1;
        game.p1.state = Math.abs(targetP1X - game.p1.x) > 8 ? 'run' : 'idle';
        game.p2.state = Math.abs(targetP2X - game.p2.x) > 8 ? 'run' : 'idle';
        game.arena.update(dt);
        game.particles.update(dt);
      }
    }

    renderSlide() {
      const slide = this.slides[this.index];
      if (!slide) return;
      this.charProgress = 0;
      this.els.sceneTag.textContent = slide.scene || `SZENE ${this.index + 1} / ${this.slides.length}`;
      this.els.speaker.textContent = slide.speaker || 'ERZÄHLER';
      this.els.dot.style.background = slide.color || '#eab308';
      this.els.text.textContent = '';
      this.els.nextBtn.textContent = this.index + 1 < this.slides.length ? 'Weiter ▸' : 'Kämpfen! ⚔️';
    }

    advance() {
      if (!this.active) return;
      const slide = this.slides[this.index];
      const fullText = (slide && slide.text) || '';
      // If typewriter is still revealing, finish immediately on first tap/press
      if (this.charProgress < fullText.length - 1) {
        this.charProgress = fullText.length;
        this.els.text.textContent = fullText;
        return;
      }
      this.index += 1;
      if (this.index >= this.slides.length) {
        this.finish();
      } else {
        this.renderSlide();
      }
    }

    skip() {
      if (!this.active) return;
      this.finish();
    }

    finish() {
      this.active = false;
      this.els.overlay.classList.add('hidden');
      const cb = this.onComplete;
      this.onComplete = null;
      if (cb) cb();
    }
  }

  ns.CutsceneManager = CutsceneManager;
})(window.EdgeDuel);
