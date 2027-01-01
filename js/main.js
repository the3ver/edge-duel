(function (ns) {
  // Cross-browser polyfill for CanvasRenderingContext2D.roundRect (older Safari / mobile WebViews)
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const radius = typeof r === 'number' ? r : Array.isArray(r) ? r[0] || 0 : 0;
      const rr = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + rr, y);
      this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr);
      this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr);
      this.closePath();
      return this;
    };
  }

  const canvas = document.getElementById('game-canvas');

  const els = {
    p1HpFill: document.getElementById('p1-hp-fill'),
    p1HpTrail: document.getElementById('p1-hp-trail'),
    p1HpText: document.getElementById('p1-hp-text'),
    p1EnergyFill: document.getElementById('p1-energy-fill'),
    p1EnergyLabel: document.getElementById('p1-energy-label'),
    p1Rounds: document.querySelectorAll('#p1-rounds .pip'),

    p2HpFill: document.getElementById('p2-hp-fill'),
    p2HpTrail: document.getElementById('p2-hp-trail'),
    p2HpText: document.getElementById('p2-hp-text'),
    p2EnergyFill: document.getElementById('p2-energy-fill'),
    p2EnergyLabel: document.getElementById('p2-energy-label'),
    p2Rounds: document.querySelectorAll('#p2-rounds .pip'),

    roundLabel: document.getElementById('round-label'),
    timerDisplay: document.getElementById('timer-display'),
    banner: document.getElementById('round-banner'),
    bannerSub: document.getElementById('banner-sub'),
    bannerMain: document.getElementById('banner-main'),

    menuOverlay: document.getElementById('menu-overlay'),
    menuTitle: document.getElementById('menu-title'),
    menuSubtitle: document.getElementById('menu-subtitle'),
    btnStart: document.getElementById('btn-start'),
    btnResume: document.getElementById('btn-resume'),
    btnSound: document.getElementById('btn-sound'),
    btnPause: document.getElementById('btn-pause'),
    btnSaveHud: document.getElementById('btn-save-hud'),
    btnSave: document.getElementById('btn-save'),
    activeSlotTag: document.getElementById('active-slot-tag'),
    slotsOverlay: document.getElementById('slots-overlay'),
    slotsList: document.getElementById('slots-list'),
    btnCloseSlots: document.getElementById('btn-close-slots'),
    storyContext: document.getElementById('story-context'),
    storyStepsContainer: document.getElementById('story-steps'),
    btnTouchToggle: document.getElementById('btn-touch-toggle'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    touchControls: document.getElementById('touch-controls'),
    touchSpecialBtn: document.getElementById('touch-special-btn'),
    btnShopHud: document.getElementById('btn-shop-hud'),
    btnShop: document.getElementById('btn-shop'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    shopOverlay: document.getElementById('shop-overlay'),
    shopSections: document.getElementById('shop-sections'),
    hudCoins: document.getElementById('hud-coins'),
    menuCoins: document.getElementById('menu-coins'),
    shopCoins: document.getElementById('shop-coins'),
    rewardBanner: document.getElementById('reward-banner'),
    p1HudBadge: document.getElementById('p1-hud-badge'),
    p1HudName: document.getElementById('p1-hud-name'),
    hudRankPill: document.getElementById('hud-rank-pill'),
    menuRankTitle: document.getElementById('menu-rank-title'),
    menuRankBonus: document.getElementById('menu-rank-bonus'),
    menuXpFill: document.getElementById('menu-xp-fill'),
    charButtons: document.querySelectorAll('.char-btn'),
    p2CharPicker: document.getElementById('p2-char-picker'),
    btnAchHud: document.getElementById('btn-ach-hud'),
    btnAch: document.getElementById('btn-ach'),
    btnCloseAch: document.getElementById('btn-close-ach'),
    achOverlay: document.getElementById('ach-overlay'),
    achList: document.getElementById('ach-list'),
    achCountTag: document.getElementById('ach-count-tag'),
    achModalCount: document.getElementById('ach-modal-count'),
    achToast: document.getElementById('ach-toast'),
    onlinePanel: document.getElementById('online-panel'),
    btnCreateRoom: document.getElementById('btn-create-room'),
    btnJoinRoom: document.getElementById('btn-join-room'),
    btnLeaveRoom: document.getElementById('btn-leave-room'),
    inputRoomCode: document.getElementById('input-room-code'),
    onlineInviteRow: document.getElementById('online-invite-row'),
    onlineRoomCode: document.getElementById('online-room-code'),
    onlineInviteUrl: document.getElementById('online-invite-url'),
    btnCopyLink: document.getElementById('btn-copy-link'),
    onlineStatus: document.getElementById('online-status'),
    controllerPanel: document.getElementById('controller-panel'),
    controllerTitle: document.getElementById('controller-title'),
    controllerGrid: document.getElementById('controller-grid'),
    controllerStatus: document.getElementById('controller-status'),
    controllerLive: document.getElementById('controller-live'),
    btnResetGamepad: document.getElementById('btn-reset-gamepad'),
    controlsGrid: document.querySelector('.controls-grid'),
    btnUpdates: document.getElementById('btn-updates'),
    btnChangelog: document.getElementById('btn-changelog'),
    btnCloseChangelog: document.getElementById('btn-close-changelog'),
    changelogOverlay: document.getElementById('changelog-overlay'),
    changelogList: document.getElementById('changelog-list'),
    updateDot: document.getElementById('update-dot'),
    menuVersionTag: document.getElementById('menu-version-tag'),
    weaponInfoStrip: document.getElementById('weapon-info-strip'),
    stageButtons: document.querySelectorAll('.stage-btn'),
    layoutButtons: document.querySelectorAll('.layout-btn'),
    modeButtons: document.querySelectorAll('.mode-btn'),
    diffButtons: document.querySelectorAll('.diff-btn'),
    weaponButtons: document.querySelectorAll('.weapon-btn'),
    stagePicker: document.getElementById('stage-picker'),
    difficultyPicker: document.getElementById('difficulty-picker'),
    layoutPicker: document.getElementById('layout-picker'),
    p2WeaponPicker: document.getElementById('p2-weapon-picker'),
    storyPanel: document.getElementById('story-panel'),
    storyChapterTitle: document.getElementById('story-chapter-title'),
    storySteps: document.querySelectorAll('#story-steps .step-dot'),
    storyRivalMark: document.getElementById('story-rival-mark'),
    storyRivalName: document.getElementById('story-rival-name'),
    storyRivalMeta: document.getElementById('story-rival-meta'),
    storyQuote: document.getElementById('story-quote'),
    p2HudName: document.getElementById('p2-hud-name'),
    p2HudBadge: document.getElementById('p2-hud-badge'),
    p1ControlsList: document.getElementById('p1-controls-list'),
    p2ControlsHeader: document.getElementById('p2-controls-header'),
    p2ControlsList: document.getElementById('p2-controls-list'),
    footerControls: document.getElementById('footer-controls')
  };

  const ACTIONS = [
    { key: 'left', label: 'Links' },
    { key: 'right', label: 'Rechts' },
    { key: 'jump', label: 'Springen' },
    { key: 'block', label: 'Block / Perfekter Parry' },
    { key: 'light', label: 'Leichter Angriff (3er-Combo)' },
    { key: 'heavy', label: 'Schwerer Schlag (Guard Break)' },
    { key: 'dash', label: 'Dash (i-Frames)' },
    { key: 'special', label: 'Spezial (50% Welle / 100% Burst)' }
  ];

  const CODE_LABELS = {
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
    Space: 'Space',
    ShiftLeft: 'L-Shift',
    ShiftRight: 'R-Shift',
    ControlLeft: 'L-Strg',
    ControlRight: 'R-Strg',
    AltLeft: 'Alt',
    AltRight: 'AltGr',
    Enter: 'Enter',
    NumpadEnter: 'Num Enter',
    NumpadAdd: 'Num +',
    NumpadSubtract: 'Num -',
    NumpadMultiply: 'Num *',
    NumpadDivide: 'Num /',
    NumpadDecimal: 'Num ,',
    Comma: ',',
    Period: '.',
    Slash: '-',
    Semicolon: 'Ö',
    Quote: 'Ä',
    BracketLeft: 'Ü',
    BracketRight: '+',
    Backslash: '#',
    Minus: 'ß',
    Tab: 'Tab',
    Backspace: '⌫'
  };

  function formatKeyCode(code) {
    if (!code) return '—';
    if (CODE_LABELS[code]) return CODE_LABELS[code];
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
    return code;
  }

  function formatCodesList(codes) {
    if (!codes || codes.length === 0) return '—';
    return codes.slice(0, 2).map(formatKeyCode).join(' / ');
  }

  const AI_DOCS = {
    easy: '<li><span>Tempo</span><span>Ruhig &amp; ideal zum Üben</span></li><li><span>Block &amp; Parry</span><span>Gelegentlich</span></li><li><span>Combos</span><span>Kurze Angriffe</span></li><li><span>Spezialmoves</span><span>Selten</span></li>',
    medium: '<li><span>Tempo</span><span>Ausgewogen &amp; reaktiv</span></li><li><span>Block &amp; Parry</span><span>Solide Abwehr</span></li><li><span>Combos</span><span>2er- bis 3er-Ketten</span></li><li><span>Spezialmoves</span><span>Wellen &amp; Overdrive</span></li>',
    hard: '<li><span>Tempo</span><span>Aggressiv &amp; präzise</span></li><li><span>Block &amp; Parry</span><span>Starke Konter &amp; Parries</span></li><li><span>Combos</span><span>Volle Combos &amp; Punishes</span></li><li><span>Spezialmoves</span><span>Taktischer Einsatz</span></li>'
  };

  let game = null;

  const ui = {
    updateHUD(p1, p2, round, seconds) {
      const p1Pct = `${Math.max(0, (p1.hp / p1.maxHp) * 100)}%`;
      const p2Pct = `${Math.max(0, (p2.hp / p2.maxHp) * 100)}%`;

      els.p1HpFill.style.width = p1Pct;
      els.p1HpTrail.style.width = p1Pct;
      els.p1HpFill.style.background = p1.color;
      if (els.p1HudBadge) els.p1HudBadge.style.background = p1.color;
      if (els.p1HudName) els.p1HudName.textContent = p1.name;
      els.p1HpText.textContent = Math.ceil(p1.hp);

      els.p2HpFill.style.width = p2Pct;
      els.p2HpTrail.style.width = p2Pct;
      els.p2HpFill.style.background = p2.color;
      els.p2HudBadge.style.background = p2.color;
      els.p2HpText.textContent = Math.ceil(p2.hp);

      const updateEnergy = (fillEl, labelEl, val) => {
        const rounded = Math.floor(val);
        fillEl.style.width = `${rounded}%`;
        labelEl.textContent = `${rounded}%`;
        fillEl.classList.toggle('ready-half', rounded >= 50 && rounded < 100);
        fillEl.classList.toggle('ready-full', rounded >= 100);
      };
      updateEnergy(els.p1EnergyFill, els.p1EnergyLabel, p1.energy);
      updateEnergy(els.p2EnergyFill, els.p2EnergyLabel, p2.energy);
      if (els.touchSpecialBtn) {
        const myEnergy = game && game.gameMode === 'online' && game.online.role === 'guest' ? p2.energy : p1.energy;
        els.touchSpecialBtn.classList.toggle('ready', myEnergy >= 50);
      }

      els.p1Rounds.forEach((pip, idx) => pip.classList.toggle('won', idx < p1.roundsWon));
      els.p2Rounds.forEach((pip, idx) => pip.classList.toggle('won', idx < p2.roundsWon));

      els.roundLabel.textContent = `RUNDE ${round}`;
      els.timerDisplay.textContent = String(seconds).padStart(2, '0');
      els.timerDisplay.classList.toggle('low', seconds <= 10);
    },

    showBanner(sub, main) {
      els.bannerSub.textContent = sub;
      els.bannerMain.textContent = main;
      els.banner.classList.remove('hidden');
    },

    hideBanner() {
      els.banner.classList.add('hidden');
    },

    showMenu(title, subtitle, showResume, startLabel, reward) {
      els.menuTitle.textContent = title;
      els.menuSubtitle.textContent = subtitle;
      const btnText = startLabel || (showResume ? 'NEUES MATCH' : 'KAMPF STARTEN');
      els.btnStart.innerHTML = `${btnText} <span class="key-hint">Enter</span>`;
      els.btnResume.classList.toggle('hidden', !showResume);
      if (reward && reward.total > 0) {
        let xpPart = '';
        if (reward.xp) {
          xpPart = reward.xp.leveledUp
            ? ` · ⬆️ LEVEL UP! Lv.${reward.xp.newLevel} ${reward.xp.rank.name} (+${reward.xp.levelUpCoins} 🪙)`
            : ` · +${reward.xp.gainedXp} XP`;
        }
        els.rewardBanner.textContent = `🪙 +${reward.total} Münzen (${reward.parts.join(' · ')})${xpPart}`;
        els.rewardBanner.classList.remove('hidden');
      } else {
        els.rewardBanner.classList.add('hidden');
      }
      if (typeof refreshProgressionUI === 'function') refreshProgressionUI();
      els.menuOverlay.classList.remove('hidden');
      if (typeof refreshControlsUI === 'function') {
        refreshControlsUI();
      }
      if (typeof refreshShopUI === 'function') {
        refreshShopUI();
      }
    },

    hideMenu() {
      els.menuOverlay.classList.add('hidden');
    },

    setMuted(muted) {
      els.btnSound.textContent = muted ? '🔇' : '🔊';
    },

    onOnlineStatus() {
      if (typeof refreshOnlineUI === 'function') refreshOnlineUI();
    },

    onOnlineError(msg) {
      els.onlineStatus.textContent = msg;
      els.onlineStatus.className = 'online-status err';
    },

    onAchievement(ach) {
      if (els.achToast) {
        const displayName = ach.secret && ach.revealedName ? ach.revealedName : ach.name;
        els.achToast.textContent = `${ach.icon} ERFOLG: ${displayName} (+${ach.reward} 🪙)`;
        els.achToast.classList.remove('hidden');
        setTimeout(() => els.achToast.classList.add('hidden'), 3600);
      }
      if (typeof refreshAchievementsUI === 'function') refreshAchievementsUI();
      if (typeof refreshShopUI === 'function') refreshShopUI();
    }
  };

  game = new ns.Game(canvas, ui);
  game.cutscene = new ns.CutsceneManager({
    overlay: document.getElementById('cutscene-overlay'),
    sceneTag: document.getElementById('cutscene-scene-tag'),
    speaker: document.getElementById('cutscene-speaker'),
    dot: document.getElementById('cutscene-dot'),
    text: document.getElementById('cutscene-text'),
    nextBtn: document.getElementById('btn-cutscene-next')
  });
  document.getElementById('btn-cutscene-next').addEventListener('click', (e) => {
    e.stopPropagation();
    game.cutscene.advance();
  });
  document.getElementById('cutscene-box').addEventListener('click', () => game.cutscene.advance());
  document.getElementById('btn-cutscene-skip').addEventListener('click', (e) => {
    e.stopPropagation();
    game.cutscene.skip();
  });
  game.run();

  // UI Listeners
  els.btnStart.addEventListener('click', () => game.startMatch());
  els.btnResume.addEventListener('click', () => game.togglePause());
  els.btnSound.addEventListener('click', () => game.toggleMute());
  els.btnPause.addEventListener('click', () => game.togglePause());

  function syncActiveSelectors() {
    els.stageButtons.forEach((b) => b.classList.toggle('active', b.dataset.stage === game.selectedStage));
    els.diffButtons.forEach((b) => b.classList.toggle('active', b.dataset.diff === game.selectedAIDifficulty));
    els.weaponButtons.forEach((b) => {
      if (b.dataset.player === 'p1') b.classList.toggle('active', b.dataset.weapon === game.p1.weaponKey);
      if (b.dataset.player === 'p2') b.classList.toggle('active', b.dataset.weapon === game.selectedP2Weapon);
    });
    if (els.activeSlotTag) els.activeSlotTag.textContent = `Slot ${game.activeSlot}`;
  }

  function renderSlotsModal() {
    const slots = game.getAllSlots();
    els.slotsList.innerHTML = [1, 2, 3]
      .map((num) => {
        const d = slots[num];
        const isActive = game.activeSlot === num;
        const meta = d
          ? `🪙 ${d.shop ? d.shop.coins : 0} Münzen · Story: Kap. ${(d.storyUnlocked || 0) + 1}/${ns.STORY_CHAPTERS.length} · ${(d.shop && d.shop.ownedWeapons ? d.shop.ownedWeapons.length : 4)} Waffen · Gespeichert ${d.savedAt || ''}`
          : 'Leer — Neues Spiel starten';
        return `
        <div class="slot-row ${isActive ? 'active-slot' : ''}">
          <div class="slot-info">
            <div class="slot-title">SLOT ${num} ${isActive ? '<span class="badge p1-badge">AKTIV</span>' : ''}</div>
            <div class="slot-meta">${meta}</div>
          </div>
          <div class="slot-actions">
            <button type="button" class="secondary-btn btn-sm" data-slot-act="load" data-slot="${num}">${isActive ? 'Neu laden' : 'Wechseln'}</button>
            <button type="button" class="primary-btn btn-sm" data-slot-act="save" data-slot="${num}">💾 Speichern</button>
            <button type="button" class="secondary-btn danger-btn btn-sm" data-slot-act="delete" data-slot="${num}">🗑️</button>
          </div>
        </div>`;
      })
      .join('');

    els.slotsList.querySelectorAll('[data-slot-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.slotAct;
        const num = parseInt(btn.dataset.slot, 10);
        if (act === 'save') {
          game.saveToSlot(num);
          game.sound.roundStart();
        } else if (act === 'load') {
          game.loadFromSlot(num);
          game.sound.roundStart();
        } else if (act === 'delete') {
          if (!window.confirm(`Slot ${num} wirklich komplett löschen?`)) return;
          game.deleteSlot(num);
        }
        syncActiveSelectors();
        refreshShopUI();
        refreshControlsUI();
        renderSlotsModal();
      });
    });
  }

  function openSlotsModal() {
    if (game.mode === 'fight') game.togglePause();
    renderSlotsModal();
    els.slotsOverlay.classList.remove('hidden');
  }

  function closeSlotsModal() {
    els.slotsOverlay.classList.add('hidden');
  }

  if (els.btnSave) els.btnSave.addEventListener('click', openSlotsModal);
  if (els.btnSaveHud) els.btnSaveHud.addEventListener('click', openSlotsModal);
  if (els.btnCloseSlots) els.btnCloseSlots.addEventListener('click', closeSlotsModal);
  if (els.slotsOverlay) {
    els.slotsOverlay.addEventListener('click', (e) => {
      if (e.target === els.slotsOverlay) closeSlotsModal();
    });
  }

  syncActiveSelectors();

  els.stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!game.shop.hasMap(btn.dataset.stage)) {
        openShop();
        return;
      }
      els.stageButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      game.setStage(btn.dataset.stage);
    });
  });

  let listeningBind = null; // { playerId: 'p1'|'p2', action: string }

  function renderPlayerKeybinds(listEl, playerId, controls) {
    listEl.innerHTML = '';
    for (const act of ACTIONS) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'keybind-btn';
      const isListening =
        listeningBind && listeningBind.playerId === playerId && listeningBind.action === act.key;
      if (isListening) {
        btn.classList.add('listening');
        btn.textContent = 'Taste drücken…';
      } else {
        btn.textContent = formatCodesList(controls[act.key]);
      }
      btn.title = 'Klicken und neue Taste drücken (Esc zum Abbrechen)';
      btn.addEventListener('click', () => {
        listeningBind = isListening ? null : { playerId, action: act.key };
        refreshControlsUI();
      });

      const span = document.createElement('span');
      span.textContent = act.label;

      li.appendChild(btn);
      li.appendChild(span);
      listEl.appendChild(li);
    }
  }

  function buildFooterSummary(label, c) {
    const move = `${formatKeyCode(c.left[0])}/${formatKeyCode(c.right[0])}/${formatKeyCode(c.jump[0])}/${formatKeyCode(c.block[0])}`;
    return `<strong>${label}:</strong> ${move} · ${formatKeyCode(c.light[0])} Leicht · ${formatKeyCode(c.heavy[0])} Schwer · ${formatKeyCode(c.dash[0])} Dash · ${formatKeyCode(c.special[0])} Spezial`;
  }

  function renderWeaponInfoStrip() {
    const w1 = game.p1.weapon;
    const w2 = game.p2.weapon;
    const c1 = game.p1.character;
    const myWeapon = game.gameMode === 'online' && game.online.role === 'guest' ? w2 : w1;
    const syn1 = game.p1.synergy
      ? `<div class="synergy-badge">⚡ BOOSTER AKTIV: ${game.p1.synergy.name} (${game.p1.synergy.boostText})</div>`
      : '';
    const p1Box = `<div class="weapon-info-box"><strong>${c1.name} (${c1.tag}):</strong> ${c1.desc}<br><strong>Waffe · ${myWeapon.name} (${myWeapon.passiveTitle}):</strong> ${myWeapon.passiveDesc}. ${myWeapon.specialDesc}${syn1}</div>`;
    if (game.gameMode === 'story' || game.gameMode === 'online') {
      els.weaponInfoStrip.innerHTML = p1Box;
    } else {
      const c2 = game.p2.character;
      const p2Label = game.gameMode === 'ai' ? 'KI' : 'P2';
      const syn2 = game.p2.synergy
        ? `<div class="synergy-badge">⚡ BOOSTER AKTIV: ${game.p2.synergy.name} (${game.p2.synergy.boostText})</div>`
        : '';
      const p2Box = `<div class="weapon-info-box"><strong>${p2Label} · ${c2.name} (${c2.tag}):</strong> ${c2.desc}<br><strong>Waffe · ${w2.name} (${w2.passiveTitle}):</strong> ${w2.passiveDesc}. ${w2.specialDesc}${syn2}</div>`;
      els.weaponInfoStrip.innerHTML = p1Box + p2Box;
    }
  }

  let activeControllerMode = null; // null | 'controller' | 'nintendo'

  const GAMEPAD_ACTIONS = [
    { key: 'jump', label: 'Springen' },
    { key: 'block', label: 'Block / Perfekter Parry' },
    { key: 'light', label: 'Leichter Angriff (3er-Combo)' },
    { key: 'heavy', label: 'Schwerer Schlag (Guard Break)' },
    { key: 'dash', label: 'Dash (i-Frames)' },
    { key: 'special', label: 'Spezial (50% / 100% Overdrive)' },
    { key: 'start', label: 'Start / Pause' }
  ];

  function updateControllerStatusUI() {
    if (!els.controllerStatus || !game.gamepad) return;
    const n = game.gamepad.connectedCount;
    if (n > 0) {
      els.controllerStatus.textContent = `✓ ${n} Controller verbunden (P1${n > 1 ? ' & P2' : ''} aktiv)`;
      els.controllerStatus.classList.add('connected');
    } else {
      els.controllerStatus.textContent = 'Kein Controller erkannt – drücke eine Taste am Gamepad';
      els.controllerStatus.classList.remove('connected');
    }
    if (!activeControllerMode || !els.controllerGrid) return;
    const layKey = activeControllerMode === 'nintendo' ? 'nintendo' : 'xbox';
    if (els.controllerTitle) {
      els.controllerTitle.textContent =
        layKey === 'nintendo'
          ? '🔴 NINTENDO-LAYOUT (KLICK ZUM ÄNDERN)'
          : '🎮 XBOX / PLAYSTATION-LAYOUT (KLICK ZUM ÄNDERN)';
    }

    const binds = game.gamepad.getBindings(layKey);
    els.controllerGrid.innerHTML = '<div><kbd>L-Stick</kbd> / <kbd>D-Pad</kbd> <span>Bewegen</span></div>';
    for (const act of GAMEPAD_ACTIONS) {
      const row = document.createElement('div');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'keybind-btn';
      const isCapturing = game.gamepad.captureAction === act.key && game.gamepad.layout === layKey;
      if (isCapturing) {
        btn.classList.add('listening');
        btn.textContent = 'Gamepad drücken…';
      } else {
        btn.textContent = ns.formatGamepadBinding(layKey, binds[act.key]);
      }
      btn.title = 'Klicken und Taste oder R-Stick am Controller drücken (Esc zum Abbrechen)';
      btn.addEventListener('click', () => {
        if (isCapturing) {
          game.gamepad.cancelCapture();
        } else {
          game.gamepad.startCapture(layKey, act.key, () => updateControllerStatusUI());
        }
        updateControllerStatusUI();
      });
      const span = document.createElement('span');
      span.textContent = act.label;
      row.appendChild(btn);
      row.appendChild(span);
      els.controllerGrid.appendChild(row);
    }
  }

  if (els.btnResetGamepad) {
    els.btnResetGamepad.addEventListener('click', () => {
      if (!game.gamepad) return;
      const layKey = activeControllerMode === 'nintendo' ? 'nintendo' : 'xbox';
      game.gamepad.cancelCapture();
      game.gamepad.resetLayout(layKey);
      updateControllerStatusUI();
    });
  }

  if (game.gamepad) {
    game.gamepad.onLiveDebug = (info) => {
      if (!activeControllerMode) return;
      if (els.controllerStatus) {
        els.controllerStatus.textContent = info.text;
        els.controllerStatus.classList.toggle('connected', info.connected);
      }
      if (els.controllerLive) {
        els.controllerLive.textContent = info.connected
          ? info.live
          : 'Tipp: Nintendo Switch Controller funktionieren am zuverlässigsten in Chrome / Edge oder per USB-Kabel.';
      }
    };
    game.gamepad.onChange = (count, names) => {
      if (count > 0) {
        const joined = (names || []).join(' ').toLowerCase();
        const isNin = joined.includes('nintendo') || joined.includes('pro controller') || joined.includes('joy-con') || joined.includes('057e');
        activeControllerMode = isNin ? 'nintendo' : 'controller';
        game.gamepad.setLayout(isNin ? 'nintendo' : 'xbox');
      }
      updateControllerStatusUI();
      refreshControlsUI();
    };
    game.gamepad.refreshInfo();
  }

  function refreshProgressionUI() {
    if (!game || !game.progression) return;
    const p = game.progression;
    const rank = p.getRankInfo();
    const b = p.getBonuses();
    const needed = p.getXpNeeded();
    const pct = p.level >= 20 ? 100 : Math.min(100, Math.round((p.xp / needed) * 100));

    if (els.hudRankPill) {
      els.hudRankPill.textContent = `Lv.${p.level} ${rank.name}`;
      els.hudRankPill.style.background = rank.color;
    }
    if (els.menuRankTitle) {
      els.menuRankTitle.textContent = `Lv. ${p.level} · ${rank.name} (${p.level >= 20 ? 'MAX' : `${p.xp}/${needed} XP`})`;
      els.menuRankTitle.style.color = rank.color;
    }
    if (els.menuRankBonus) {
      const dmgPct = Math.round((b.damageMult - 1) * 100);
      const enPct = Math.round((b.energyMult - 1) * 100);
      els.menuRankBonus.textContent = `${p.totalWins} Siege · 1P/Story-Bonus: +${dmgPct}% Schaden · +${b.bonusHp} LP · +${enPct}% Energie`;
    }
    if (els.menuXpFill) {
      els.menuXpFill.style.width = `${pct}%`;
    }
  }

  function refreshControlsUI() {
    refreshProgressionUI();
    renderPlayerKeybinds(els.p1ControlsList, 'p1', game.p1.controls);
    renderWeaponInfoStrip();
    updateControllerStatusUI();

    const showCtrl = !!activeControllerMode;
    els.layoutButtons.forEach((b) =>
      b.classList.toggle('active', showCtrl ? b.dataset.layout === activeControllerMode : b.dataset.layout === game.controlPreset)
    );
    if (els.controllerPanel) els.controllerPanel.classList.toggle('hidden', !showCtrl);
    if (els.controlsGrid) els.controlsGrid.classList.toggle('hidden', showCtrl);

    const p1Summary = buildFooterSummary('P1', game.p1.controls);

    if (game.gameMode === 'online') {
      els.difficultyPicker.classList.add('hidden');
      els.layoutPicker.classList.remove('hidden');
      els.stagePicker.classList.toggle('hidden', game.online.role === 'guest');
      els.p2WeaponPicker.classList.add('hidden');
      if (els.p2CharPicker) els.p2CharPicker.classList.add('hidden');
      els.storyPanel.classList.add('hidden');
      els.onlinePanel.classList.remove('hidden');
      els.p2HudBadge.textContent = 'NET';
      els.p2HudName.textContent = 'ONLINE-GEGNER';
      els.p2ControlsHeader.innerHTML = '<span><span class="dot p2-dot"></span> ONLINE-GEGNER</span>';
      els.p2ControlsList.innerHTML =
        '<li><span>Steuerung</span><span>Eigener PC (P1-Tasten)</span></li><li><span>Verbindung</span><span>Echtzeit WebSocket</span></li><li><span>Einladen</span><span>Link kopieren &amp; senden</span></li>';
      els.footerControls.innerHTML = `
        <span>${p1Summary}</span>
        <span class="divider">|</span>
        <span><strong>Online:</strong> ${game.online.roomCode ? `Raum ${game.online.roomCode}` : 'Nicht verbunden'}</span>
        <span class="divider">|</span>
        <span><strong>M</strong> Ton</span>`;
      refreshOnlineUI();
    } else if (game.gameMode === 'story') {
      els.onlinePanel.classList.add('hidden');
      const ch = game.getCurrentStoryChapter();
      const rivalWeapon = ns.getWeapon(ch.rival.weapon);
      const stageName = (ns.STAGES[ch.stage] || ns.STAGES.dojo).name;
      const diffName = (ns.AI_DIFFICULTIES[ch.rival.difficulty] || ns.AI_DIFFICULTIES.medium).name;

      els.difficultyPicker.classList.add('hidden');
      els.layoutPicker.classList.remove('hidden');
      els.stagePicker.classList.add('hidden');
      els.p2WeaponPicker.classList.add('hidden');
      if (els.p2CharPicker) els.p2CharPicker.classList.add('hidden');
      els.storyPanel.classList.remove('hidden');

      els.storyPanel.style.borderLeftColor = ch.rival.color;
      els.storyChapterTitle.textContent = `${ch.title} (${ch.chapter}/${ns.STORY_CHAPTERS.length})`;
      if (els.storyContext) els.storyContext.textContent = ch.story || '';
      els.storyRivalMark.style.background = ch.rival.color;
      els.storyRivalName.textContent = `${ch.rival.name} — ${ch.rival.subtitle}`;
      const rageTag = ch.rival.bossRage ? ' · ⚡ Boss-Zorn' : '';
      const firstTag = !game.storyCleared.includes(game.storyChapter) ? ` · Erstbonus +${ch.firstClearBonus} 🪙` : '';
      els.storyRivalMeta.textContent = `Waffe: ${rivalWeapon.name} · Arena: ${stageName} · ${ch.rival.maxHp} LP${rageTag}${firstTag}`;
      els.storyQuote.textContent = ch.quote;

      if (els.storyStepsContainer) {
        els.storyStepsContainer.innerHTML = ns.STORY_CHAPTERS.map((c, idx) => {
          const unlocked = idx <= game.storyUnlocked;
          const done = game.storyCleared.includes(idx);
          const active = idx === game.storyChapter;
          const stars = game.storyStars[idx] || 0;
          const starMark = stars > 0 ? '★'.repeat(stars) : '';
          return `<button type="button" class="step-btn ${done ? 'done' : ''} ${active ? 'active' : ''}" data-chapter="${idx}" ${unlocked ? '' : 'disabled'} title="Kapitel ${c.chapter}: ${c.rival.name}${starMark ? ' (' + starMark + ')' : ''}">${c.chapter}${stars > 0 ? '★' : ''}</button>`;
        }).join('');
        els.storyStepsContainer.querySelectorAll('.step-btn').forEach((b) => {
          b.addEventListener('click', () => {
            game.selectStoryChapter(parseInt(b.dataset.chapter, 10));
            refreshControlsUI();
          });
        });
      }

      els.p2HudBadge.textContent = `K${ch.chapter}`;
      els.p2HudName.textContent = ch.rival.name;
      els.p2ControlsHeader.innerHTML = `<span><span class="dot p2-dot" style="background:${ch.rival.color}"></span> STORY-RIVALE (${ch.rival.name})</span>`;
      els.p2ControlsList.innerHTML = `
        <li><span>Waffe</span><span>${rivalWeapon.name} (${rivalWeapon.tag})</span></li>
        <li><span>Arena</span><span>${stageName}</span></li>
        <li><span>Lebenspunkte</span><span>${ch.rival.maxHp} LP</span></li>
        <li><span>KI-Stärke</span><span>${diffName}</span></li>`;
      els.footerControls.innerHTML = `
        <span>${p1Summary}</span>
        <span class="divider">|</span>
        <span><strong>Story:</strong> Kapitel ${ch.chapter}/${ns.STORY_CHAPTERS.length} vs. ${ch.rival.name} (${rivalWeapon.name})</span>
        <span class="divider">|</span>
        <span><strong>Esc</strong> Pause · <strong>M</strong> Ton</span>`;
    } else if (game.gameMode === 'ai') {
      const diffName = (ns.AI_DIFFICULTIES[game.ai.difficulty] || ns.AI_DIFFICULTIES.medium).name;
      els.difficultyPicker.classList.remove('hidden');
      els.layoutPicker.classList.remove('hidden');
      els.stagePicker.classList.remove('hidden');
      els.p2WeaponPicker.classList.remove('hidden');
      if (els.p2CharPicker) els.p2CharPicker.classList.remove('hidden');
      els.storyPanel.classList.add('hidden');
      els.onlinePanel.classList.add('hidden');
      els.p2HudBadge.textContent = 'KI';
      els.p2HudName.textContent = `KOBALT (${diffName.toUpperCase()})`;
      els.p2ControlsHeader.innerHTML = `<span><span class="dot p2-dot"></span> KI-GEGNER (${diffName.toUpperCase()})</span>`;
      els.p2ControlsList.innerHTML = AI_DOCS[game.ai.difficulty] || AI_DOCS.medium;
      els.footerControls.innerHTML = `
        <span>${p1Summary}</span>
        <span class="divider">|</span>
        <span><strong>Gegner:</strong> KI (${diffName} · ${game.p2.weapon.name})</span>
        <span class="divider">|</span>
        <span><strong>Esc</strong> Pause · <strong>M</strong> Ton</span>`;
    } else {
      els.difficultyPicker.classList.add('hidden');
      els.layoutPicker.classList.remove('hidden');
      els.stagePicker.classList.remove('hidden');
      els.p2WeaponPicker.classList.remove('hidden');
      if (els.p2CharPicker) els.p2CharPicker.classList.remove('hidden');
      els.storyPanel.classList.add('hidden');
      els.onlinePanel.classList.add('hidden');
      els.p2HudBadge.textContent = 'P2';
      els.p2HudName.textContent = 'KOBALT';
      els.p2ControlsHeader.innerHTML = '<span><span class="dot p2-dot"></span> SPIELER 2 (KOBALT)</span><span class="rebind-hint">Klick zum Ändern</span>';
      renderPlayerKeybinds(els.p2ControlsList, 'p2', game.p2.controls);
      const p2Summary = buildFooterSummary('P2', game.p2.controls);
      els.footerControls.innerHTML = `
        <span>${p1Summary}</span>
        <span class="divider">|</span>
        <span>${p2Summary}</span>
        <span class="divider">|</span>
        <span><strong>Esc</strong> Pause · <strong>M</strong> Ton</span>`;
    }
  }

  // Changelog / Update-Log UI
  const SEEN_VERSION_KEY = 'edgeDuel_seenVersion';
  function initChangelog() {
    const cur = ns.CURRENT_VERSION || 'v1.5';
    els.btnUpdates.innerHTML = `${cur} <span class="update-dot" id="update-dot"></span>`;
    els.menuVersionTag.textContent = cur;
    const dot = document.getElementById('update-dot');
    try {
      if (localStorage.getItem(SEEN_VERSION_KEY) === cur && dot) {
        dot.classList.add('hidden');
      }
    } catch (_) {}

    els.changelogList.innerHTML = (ns.CHANGELOG || [])
      .map(
        (entry, idx) => `
      <div class="changelog-entry ${idx === 0 ? 'latest' : ''}">
        <div class="changelog-entry-head">
          <span class="changelog-ver">${entry.version}</span>
          <span class="changelog-title">${entry.title}</span>
        </div>
        <ul>${entry.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
      </div>`
      )
      .join('');
  }

  function openChangelog() {
    if (game.mode === 'fight') game.togglePause();
    els.changelogOverlay.classList.remove('hidden');
    const dot = document.getElementById('update-dot');
    if (dot) dot.classList.add('hidden');
    try {
      localStorage.setItem(SEEN_VERSION_KEY, ns.CURRENT_VERSION);
    } catch (_) {}
  }

  function closeChangelog() {
    els.changelogOverlay.classList.add('hidden');
  }

  initChangelog();
  els.btnUpdates.addEventListener('click', openChangelog);
  els.btnChangelog.addEventListener('click', openChangelog);
  els.btnCloseChangelog.addEventListener('click', closeChangelog);
  els.changelogOverlay.addEventListener('click', (e) => {
    if (e.target === els.changelogOverlay) closeChangelog();
  });

  // Shop UI
  function refreshShopUI() {
    const coins = game.shop.coins;
    els.hudCoins.textContent = coins;
    els.menuCoins.textContent = coins;
    els.shopCoins.textContent = coins;

    // Update lock state on weapon & stage buttons
    els.weaponButtons.forEach((btn) => {
      const wKey = btn.dataset.weapon;
      const unlocked = game.shop.hasWeapon(wKey);
      const baseName = ns.getWeapon(wKey).name;
      btn.classList.toggle('locked', !unlocked);
      btn.textContent = unlocked ? baseName : `🔒 ${baseName}`;
    });

    els.stageButtons.forEach((btn) => {
      const sKey = btn.dataset.stage;
      const unlocked = game.shop.hasMap(sKey);
      const baseName = (ns.STAGES[sKey] && ns.STAGES[sKey].name) || sKey;
      btn.classList.toggle('locked', !unlocked);
      btn.textContent = unlocked ? baseName : `🔒 ${baseName}`;
    });

    // Render shop sections
    const weaponsHtml = ns.SHOP_ITEMS.weapons
      .map((w) => {
        const owned = game.shop.hasWeapon(w.id);
        const canBuy = coins >= w.price;
        return `
        <div class="shop-item">
          <div class="shop-item-head">
            <span class="shop-item-name">${w.name}</span>
          </div>
          <div class="shop-item-desc">${w.desc}</div>
          <button type="button" class="shop-buy-btn ${owned ? 'owned' : ''}" data-shop-type="weapon" data-shop-id="${w.id}" ${owned || !canBuy ? 'disabled' : ''}>
            ${owned ? 'Freigeschaltet ✓' : `Kaufen · 🪙 ${w.price}`}
          </button>
        </div>`;
      })
      .join('');

    const skinsHtml = ns.SHOP_ITEMS.skins
      .map((s) => {
        const owned = game.shop.hasSkin(s.id);
        const equipped = game.shop.equippedSkin === s.id;
        const canBuy = coins >= s.price;
        return `
        <div class="shop-item">
          <div class="shop-item-head">
            <span class="shop-item-name"><span class="skin-swatch" style="background:${s.color}"></span>${s.name}</span>
          </div>
          <button type="button" class="shop-buy-btn ${equipped ? 'equipped' : owned ? 'owned' : ''}" data-shop-type="skin" data-shop-id="${s.id}" ${!owned && !canBuy ? 'disabled' : ''}>
            ${equipped ? 'Ausgerüstet ✓' : owned ? 'Ausrüsten' : `Kaufen · 🪙 ${s.price}`}
          </button>
        </div>`;
      })
      .join('');

    const upgradesHtml = ns.SHOP_ITEMS.upgrades
      .map((u) => {
        const owned = game.shop.hasUpgrade(u.id);
        const canBuy = coins >= u.price;
        return `
        <div class="shop-item">
          <div class="shop-item-head">
            <span class="shop-item-name">${u.name}</span>
          </div>
          <div class="shop-item-desc">${u.desc}</div>
          <button type="button" class="shop-buy-btn ${owned ? 'equipped' : ''}" data-shop-type="upgrade" data-shop-id="${u.id}" ${owned || !canBuy ? 'disabled' : ''}>
            ${owned ? 'Aktiv ✓' : `Kaufen · 🪙 ${u.price}`}
          </button>
        </div>`;
      })
      .join('');

    const mapsHtml = ns.SHOP_ITEMS.maps
      .map((m) => {
        const owned = game.shop.hasMap(m.id);
        const canBuy = coins >= m.price;
        return `
        <div class="shop-item">
          <div class="shop-item-head">
            <span class="shop-item-name">${m.name}</span>
          </div>
          <div class="shop-item-desc">${m.desc}</div>
          <button type="button" class="shop-buy-btn ${owned ? 'owned' : ''}" data-shop-type="map" data-shop-id="${m.id}" ${owned || !canBuy ? 'disabled' : ''}>
            ${owned ? 'Freigeschaltet ✓' : `Kaufen · 🪙 ${m.price}`}
          </button>
        </div>`;
      })
      .join('');

    els.shopSections.innerHTML = `
      <div><div class="shop-section-title">SPEZIALWAFFEN</div><div class="shop-grid">${weaponsHtml}</div></div>
      <div><div class="shop-section-title">FREISCHALTBARE MAPS</div><div class="shop-grid">${mapsHtml}</div></div>
      <div><div class="shop-section-title">KÄMPFER-SKINS (P1)</div><div class="shop-grid">${skinsHtml}</div></div>
      <div><div class="shop-section-title">PERMANENTE UPGRADES (1P &amp; STORY)</div><div class="shop-grid">${upgradesHtml}</div></div>`;

    els.shopSections.querySelectorAll('.shop-buy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.shopType;
        const id = btn.dataset.shopId;
        let ok = false;
        if (type === 'weapon') ok = game.shop.buyWeapon(id);
        else if (type === 'map') ok = game.shop.buyMap(id);
        else if (type === 'skin') ok = game.shop.buyOrEquipSkin(id);
        else if (type === 'upgrade') ok = game.shop.buyUpgrade(id);
        if (ok) {
          game.sound.coin();
          if (game.shop.ownedWeapons.length >= 6) game.achievements.unlock('collector', game.shop, game.sound);
          if (type === 'map') game.achievements.unlock('explorer', game.shop, game.sound);
          game.applyShopEffects();
          refreshShopUI();
          refreshControlsUI();
        }
      });
    });
  }

  function openShop() {
    if (game.mode === 'fight') game.togglePause();
    refreshShopUI();
    els.shopOverlay.classList.remove('hidden');
  }

  function closeShop() {
    els.shopOverlay.classList.add('hidden');
  }

  els.btnShopHud.addEventListener('click', openShop);
  els.btnShop.addEventListener('click', openShop);
  els.btnCloseShop.addEventListener('click', closeShop);
  els.shopOverlay.addEventListener('click', (e) => {
    if (e.target === els.shopOverlay) closeShop();
  });

  function refreshOnlineUI() {
    const o = game.online;
    const inRoom = !!o.roomCode;
    els.onlineInviteRow.classList.toggle('hidden', !inRoom);
    els.btnLeaveRoom.classList.toggle('hidden', !inRoom);
    if (inRoom) {
      els.onlineRoomCode.textContent = o.roomCode;
      els.onlineInviteUrl.value = o.getInviteUrl() || `Raum-Code: ${o.roomCode}`;
      const pingText = o.pingMs ? ` · ${o.pingMs} ms` : '';
      if (o.peerConnected) {
        els.onlineStatus.textContent =
          o.role === 'host'
            ? `Gegner verbunden!${pingText} – Klicke „KAMPF STARTEN“`
            : `Verbunden mit Host (${o.roomCode})${pingText} – Warte auf Start…`;
        els.onlineStatus.className = 'online-status ok';
      } else {
        els.onlineStatus.textContent = `Raum ${o.roomCode} erstellt – schicke den Link an deinen Freund!`;
        els.onlineStatus.className = 'online-status';
      }
    } else {
      els.onlineStatus.textContent = o.isHostedOverHttp()
        ? 'Erstelle einen Raum oder tritt mit einem 4-stelligen Code bei.'
        : 'Für Online-Modus bitte über den Server-Link (http/https) öffnen.';
      els.onlineStatus.className = 'online-status';
    }
  }

  els.btnCreateRoom.addEventListener('click', () => game.online.createRoom());
  els.btnJoinRoom.addEventListener('click', () => game.online.joinRoom(els.inputRoomCode.value));
  els.btnLeaveRoom.addEventListener('click', () => game.online.leaveRoom());
  els.btnCopyLink.addEventListener('click', () => {
    const link = els.onlineInviteUrl.value;
    if (!link) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(() => {
        els.btnCopyLink.textContent = 'Kopiert ✓';
        setTimeout(() => (els.btnCopyLink.textContent = 'Link kopieren'), 1600);
      });
    } else {
      els.onlineInviteUrl.select();
      document.execCommand('copy');
    }
  });

  // Auto-join room when opened via ?room=XXXX invite link!
  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) {
    els.modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'online'));
    game.setGameMode('online');
    els.inputRoomCode.value = urlRoom.toUpperCase();
    refreshControlsUI();
    game.online.joinRoom(urlRoom);
  }

  // Unlock Web Audio on first touch/click (required on iOS Safari & Chrome Mobile)
  const unlockAudio = () => {
    game.sound.ensureContext();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('touchstart', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });

  // Mobile Multi-Touch Gamepad
  const isTouchDevice =
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  let touchEnabled = isTouchDevice;

  function updateTouchVisibility() {
    els.touchControls.classList.toggle('hidden', !touchEnabled);
  }
  updateTouchVisibility();

  // Default to 1P vs KI on phones so solo mobile players can jump right in!
  if (isTouchDevice && !new URLSearchParams(window.location.search).get('room')) {
    els.modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'ai'));
    game.setGameMode('ai');
  }

  els.btnTouchToggle.addEventListener('click', () => {
    touchEnabled = !touchEnabled;
    updateTouchVisibility();
  });

  if (els.btnFullscreen) {
    els.btnFullscreen.addEventListener('click', () => {
      const root = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      }
    });
  }

  // Bind each touch button using Pointer Events for smooth multi-touch across all browsers
  const activeTouchPointers = new Map(); // pointerId -> { btn, code }
  els.touchControls.querySelectorAll('.touch-btn').forEach((btn) => {
    const action = btn.dataset.action;

    const releasePointer = (pointerId) => {
      const entry = activeTouchPointers.get(pointerId);
      if (!entry) return;
      activeTouchPointers.delete(pointerId);
      entry.btn.classList.remove('pressed');
      // Only release key if no other finger is holding the same code
      let stillHeld = false;
      for (const other of activeTouchPointers.values()) {
        if (other.code === entry.code) {
          stillHeld = true;
          break;
        }
      }
      if (!stillHeld) {
        game.input.setVirtualKey(entry.code, false);
        game.sendGuestInputNow(true);
      }
    };

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      game.sound.ensureContext();
      const code = game.p1.controls[action] && game.p1.controls[action][0];
      if (!code) return;
      if (btn.setPointerCapture) {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
      activeTouchPointers.set(e.pointerId, { btn, code });
      btn.classList.add('pressed');
      game.input.setVirtualKey(code, true);
      game.sendGuestInputNow(true);
    });

    btn.addEventListener('pointerup', (e) => {
      e.preventDefault();
      releasePointer(e.pointerId);
    });
    btn.addEventListener('pointercancel', (e) => releasePointer(e.pointerId));
  });

  // Events & Items toggle
  document.querySelectorAll('.events-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.events-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (game.events) game.events.enabled = btn.dataset.events === 'on';
    });
  });

  // Character Selector Listeners
  els.charButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.player;
      const ck = btn.dataset.char;
      els.charButtons.forEach((b) => {
        if (b.dataset.player === pid) b.classList.toggle('active', b.dataset.char === ck);
      });
      game.setCharacter(pid, ck);
      refreshControlsUI();
    });
  });

  // Achievements UI
  function refreshAchievementsUI() {
    const total = ns.ACHIEVEMENTS.length;
    const count = game.achievements.unlocked.length;
    if (els.achCountTag) els.achCountTag.textContent = `${count}/${total}`;
    if (els.achModalCount) els.achModalCount.textContent = `${count}/${total}`;
    if (!els.achList) return;
    els.achList.innerHTML = ns.ACHIEVEMENTS.map((a) => {
      const done = game.achievements.has(a.id);
      const title = a.secret ? (done ? a.revealedName : '??? Geheimer Booster') : a.name;
      const desc = a.secret ? (done ? a.revealedDesc : a.desc) : a.desc;
      return `
        <div class="ach-card ${done ? 'unlocked' : ''}">
          <div class="ach-head">
            <span>${done ? a.icon : a.secret ? '🔒' : a.icon} ${title}</span>
            <span>${done ? '✓' : `🪙 +${a.reward}`}</span>
          </div>
          <div class="ach-desc">${desc}</div>
        </div>`;
    }).join('');
  }

  function openAchievements() {
    if (game.mode === 'fight') game.togglePause();
    refreshAchievementsUI();
    els.achOverlay.classList.remove('hidden');
  }
  function closeAchievements() {
    els.achOverlay.classList.add('hidden');
  }
  if (els.btnAchHud) els.btnAchHud.addEventListener('click', openAchievements);
  if (els.btnAch) els.btnAch.addEventListener('click', openAchievements);
  if (els.btnCloseAch) els.btnCloseAch.addEventListener('click', closeAchievements);
  if (els.achOverlay) {
    els.achOverlay.addEventListener('click', (e) => {
      if (e.target === els.achOverlay) closeAchievements();
    });
  }
  refreshAchievementsUI();

  // Initial render of keybind buttons, shop & footer
  refreshShopUI();
  refreshControlsUI();

  els.modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      listeningBind = null;
      els.modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      game.setGameMode(btn.dataset.mode);
      refreshControlsUI();
    });
  });

  els.diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      listeningBind = null;
      els.diffButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      game.setAIDifficulty(btn.dataset.diff);
      refreshControlsUI();
    });
  });

  els.layoutButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      listeningBind = null;
      const key = btn.dataset.layout;
      if (key === 'controller' || key === 'nintendo') {
        activeControllerMode = key;
        if (game.gamepad) game.gamepad.setLayout(key === 'nintendo' ? 'nintendo' : 'xbox');
      } else {
        activeControllerMode = null;
        game.setControlPreset(key);
      }
      refreshControlsUI();
    });
  });

  els.weaponButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const playerId = btn.dataset.player;
      const weaponKey = btn.dataset.weapon;
      if (!game.shop.hasWeapon(weaponKey)) {
        openShop();
        return;
      }
      els.weaponButtons.forEach((b) => {
        if (b.dataset.player === playerId) {
          b.classList.toggle('active', b.dataset.weapon === weaponKey);
        }
      });
      game.setWeapon(playerId, weaponKey);
      refreshControlsUI();
    });
  });

  // Keybind capture runs in capture phase so it intercepts keys before game shortcuts
  window.addEventListener(
    'keydown',
    (e) => {
      if (listeningBind) {
        e.preventDefault();
        e.stopPropagation();
        if (e.code === 'Escape') {
          listeningBind = null;
          refreshControlsUI();
          return;
        }
        game.setKeyBind(listeningBind.playerId, listeningBind.action, e.code);
        listeningBind = null;
        refreshControlsUI();
        return;
      }

      if (game.cutscene && game.cutscene.active) {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          game.cutscene.advance();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          game.cutscene.skip();
        }
        return;
      }

      if (e.code === 'Escape') {
        if (game.gamepad && game.gamepad.captureAction) {
          game.gamepad.cancelCapture();
          updateControllerStatusUI();
          return;
        }
        if (game.mode === 'fight' || game.mode === 'paused') {
          game.togglePause();
        }
      } else if (e.code === 'KeyM') {
        game.toggleMute();
      } else if (e.code === 'Enter') {
        if (game.mode === 'menu' || game.mode === 'matchOver' || game.mode === 'paused') {
          game.startMatch();
        }
      }
    },
    true
  );
})(window.EdgeDuel);
