window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const WEAPONS = {
    katana: {
      key: 'katana',
      name: 'Katana',
      tag: 'Iaido · Blutung',
      passiveTitle: 'Blutung',
      passiveDesc: 'Schwere Treffer & 3. Combo lösen Blutung aus (+6 Schaden über Zeit)',
      specialDesc: '50%: Schnelle Schnittwelle · 100%: Blitz-Iai (zischt durch Gegner)',
      speedMult: 1.02,
      damageMult: 1.0,
      reachMult: 1.06,
      startupMult: 0.98,
      recoveryMult: 0.98,
      knockbackMult: 1.0,
      guardDamageMult: 1.0,
      maxJumps: 2,
      dashCooldownMult: 1.0,
      heavySuperArmor: false,
      bleedOnHeavy: true,
      sweetspotDist: 0,
      wave: { speed: 780, damage: 14, radius: 17, knockbackX: 360, guardDamage: 26, style: 'crescent' }
    },
    hammer: {
      key: 'hammer',
      name: 'Hammer',
      tag: 'Super-Armor · Beben',
      passiveTitle: 'Super-Armor',
      passiveDesc: 'Schwerer Schlag wird von leichten Treffern nicht unterbrochen',
      specialDesc: '50%: Seismischer Slam (Wellen nach links & rechts) · 100%: Meteor-Beben',
      speedMult: 0.88,
      damageMult: 1.32,
      reachMult: 1.08,
      startupMult: 1.32,
      recoveryMult: 1.22,
      knockbackMult: 1.38,
      guardDamageMult: 1.55,
      maxJumps: 2,
      dashCooldownMult: 1.12,
      heavySuperArmor: true,
      bleedOnHeavy: false,
      sweetspotDist: 0,
      wave: { speed: 540, damage: 16, radius: 22, knockbackX: 480, guardDamage: 48, style: 'quake' }
    },
    daggers: {
      key: 'daggers',
      name: 'Dolche',
      tag: '3x Sprung · Kunai',
      passiveTitle: 'Akrobatik',
      passiveDesc: 'Dreifachsprung, +14% Tempo & 35% kürzerer Dash-Cooldown',
      specialDesc: '50%: 3er-Kunai-Fächer · 100%: Phantom-Backstab (Teleport hinter Gegner)',
      speedMult: 1.14,
      damageMult: 0.84,
      reachMult: 0.82,
      startupMult: 0.72,
      recoveryMult: 0.76,
      knockbackMult: 0.84,
      guardDamageMult: 0.85,
      maxJumps: 3,
      dashCooldownMult: 0.65,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      sweetspotDist: 0,
      wave: { speed: 940, damage: 7, radius: 11, knockbackX: 210, guardDamage: 14, style: 'kunai' }
    },
    spear: {
      key: 'spear',
      name: 'Speer',
      tag: 'Sweetspot · Harpune',
      passiveTitle: 'Spitzen-Krit',
      passiveDesc: 'Treffer mit der Speerspitze (>70px Abstand) machen +30% Schaden',
      specialDesc: '50%: Harpunen-Wurf (zieht Gegner heran!) · 100%: Sturm-Lanze',
      speedMult: 0.98,
      damageMult: 0.95,
      reachMult: 1.36,
      startupMult: 1.05,
      recoveryMult: 1.04,
      knockbackMult: 1.12,
      guardDamageMult: 1.08,
      maxJumps: 2,
      dashCooldownMult: 1.0,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      sweetspotDist: 70,
      wave: { speed: 860, damage: 12, radius: 14, knockbackX: -340, guardDamage: 24, style: 'harpoon', pull: true }
    },
    scythe: {
      key: 'scythe',
      name: 'Sense',
      tag: 'Lebensraub · Wirbel',
      passiveTitle: 'Lebensraub',
      passiveDesc: 'Schwere Treffer & 3. Combo heilen dich um +3 LP (Overdrive: +12 LP)',
      specialDesc: '50%: Wirbel-Klinge · 100%: Todeswirbel (weiter Schnitt + Heilung)',
      speedMult: 1.0,
      damageMult: 1.05,
      reachMult: 1.24,
      startupMult: 1.08,
      recoveryMult: 1.04,
      knockbackMult: 1.05,
      guardDamageMult: 1.12,
      maxJumps: 2,
      dashCooldownMult: 0.95,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      lifestealOnHeavy: 3,
      energyGainMult: 1.0,
      sweetspotDist: 0,
      wave: { speed: 680, damage: 14, radius: 20, knockbackX: 340, guardDamage: 30, style: 'scythe' }
    },
    gauntlets: {
      key: 'gauntlets',
      name: 'Fäuste',
      tag: '+50% Energie · Nova',
      passiveTitle: 'Energie-Schub',
      passiveDesc: 'Jeder Treffer baut +50% mehr Spezial-Energie auf + hoher Guard-Break',
      specialDesc: '50%: Explosiver Schock-Stoß · 100%: Supernova (360°-Explosion)',
      speedMult: 1.08,
      damageMult: 0.96,
      reachMult: 0.86,
      startupMult: 0.8,
      recoveryMult: 0.82,
      knockbackMult: 1.22,
      guardDamageMult: 1.35,
      maxJumps: 2,
      dashCooldownMult: 0.88,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      lifestealOnHeavy: 0,
      energyGainMult: 1.5,
      sweetspotDist: 0,
      wave: { speed: 820, damage: 15, radius: 20, knockbackX: 520, guardDamage: 42, style: 'nova' }
    },
    bow: {
      key: 'bow',
      name: 'Bogen',
      tag: 'Fernkampf · Laser',
      passiveTitle: 'Scharfschütze',
      passiveDesc: 'Treffer auf weite Distanz (>90px) machen +25% Krit-Schaden & ultraschnelle Pfeile',
      specialDesc: '50%: 2er-Laserpfeil-Salve · 100%: Sonnenstrahl (Mega-Laser)',
      speedMult: 1.06,
      damageMult: 0.92,
      reachMult: 1.0,
      startupMult: 0.94,
      recoveryMult: 0.94,
      knockbackMult: 1.02,
      guardDamageMult: 1.0,
      maxJumps: 2,
      dashCooldownMult: 0.85,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      lifestealOnHeavy: 0,
      energyGainMult: 1.15,
      sweetspotDist: 90,
      wave: { speed: 1120, damage: 12, radius: 13, knockbackX: 340, guardDamage: 24, style: 'laser' }
    },
    whip: {
      key: 'whip',
      name: 'Peitsche',
      tag: 'Max. Reichweite · Fessel',
      passiveTitle: 'Klingen-Reichweite',
      passiveDesc: 'Größte Nahkampf-Reichweite (+45%) & +35% Guard-Damage gegen Blocker',
      specialDesc: '50%: Ketten-Fessel (zieht Gegner heran!) · 100%: Sturm-Peitsche',
      speedMult: 1.04,
      damageMult: 0.94,
      reachMult: 1.45,
      startupMult: 1.04,
      recoveryMult: 1.06,
      knockbackMult: 1.08,
      guardDamageMult: 1.35,
      maxJumps: 2,
      dashCooldownMult: 0.92,
      heavySuperArmor: false,
      bleedOnHeavy: false,
      lifestealOnHeavy: 0,
      energyGainMult: 1.1,
      sweetspotDist: 0,
      wave: { speed: 920, damage: 13, radius: 14, knockbackX: -390, guardDamage: 32, style: 'harpoon', pull: true }
    },
    greatsword: {
      key: 'greatsword',
      name: 'Großschwert',
      tag: 'Legendär · Armor + Blutung',
      passiveTitle: 'Unaufhaltsam',
      passiveDesc: 'Super-Armor bei schweren Schlägen + Blutung + +42% Grundschaden',
      specialDesc: '50%: Gigantischer Plasma-Schnitt · 100%: Götter-Spalter',
      speedMult: 0.86,
      damageMult: 1.42,
      reachMult: 1.3,
      startupMult: 1.36,
      recoveryMult: 1.26,
      knockbackMult: 1.44,
      guardDamageMult: 1.65,
      maxJumps: 2,
      dashCooldownMult: 1.1,
      heavySuperArmor: true,
      bleedOnHeavy: true,
      lifestealOnHeavy: 0,
      energyGainMult: 1.0,
      sweetspotDist: 0,
      wave: { speed: 680, damage: 21, radius: 28, knockbackX: 560, guardDamage: 54, style: 'crescent' }
    }
  };

  function getWeapon(key) {
    return WEAPONS[key] || WEAPONS.katana;
  }

  function buildWeaponMoves(baseMoves, weaponKey) {
    const w = getWeapon(weaponKey);
    const out = {};
    for (const [k, m] of Object.entries(baseMoves)) {
      out[k] = {
        ...m,
        damage: Math.max(4, Math.round(m.damage * w.damageMult)),
        reach: Math.round(m.reach * w.reachMult),
        startup: +(m.startup * w.startupMult).toFixed(3),
        recovery: +(m.recovery * w.recoveryMult).toFixed(3),
        knockbackX: Math.round(m.knockbackX * w.knockbackMult),
        guardDamage: Math.round(m.guardDamage * w.guardDamageMult)
      };
    }

    // Weapon-specific Overdrive tuning
    if (weaponKey === 'katana') {
      out.overdrive.lunge = 820;
      out.overdrive.reach = 136;
      out.overdrive.damage = 27;
    } else if (weaponKey === 'hammer') {
      out.overdrive.lunge = 360;
      out.overdrive.reach = 152;
      out.overdrive.damage = 34;
      out.overdrive.knockbackX = 780;
      out.overdrive.guardDamage = 100;
    } else if (weaponKey === 'daggers') {
      out.overdrive.lunge = 260;
      out.overdrive.reach = 104;
      out.overdrive.startup = 0.09;
      out.overdrive.damage = 26;
    } else if (weaponKey === 'spear') {
      out.overdrive.lunge = 720;
      out.overdrive.reach = 165;
      out.overdrive.damage = 29;
    } else if (weaponKey === 'scythe') {
      out.overdrive.lunge = 520;
      out.overdrive.reach = 150;
      out.overdrive.damage = 28;
    } else if (weaponKey === 'gauntlets') {
      out.overdrive.lunge = 280;
      out.overdrive.reach = 148;
      out.overdrive.damage = 32;
      out.overdrive.knockbackX = 760;
    } else if (weaponKey === 'bow') {
      out.overdrive.lunge = 120;
      out.overdrive.reach = 110;
      out.overdrive.damage = 22;
    } else if (weaponKey === 'whip') {
      out.overdrive.lunge = 460;
      out.overdrive.reach = 185;
      out.overdrive.damage = 28;
    } else if (weaponKey === 'greatsword') {
      out.overdrive.lunge = 560;
      out.overdrive.reach = 178;
      out.overdrive.damage = 38;
      out.overdrive.knockbackX = 840;
      out.overdrive.guardDamage = 100;
    }
    return out;
  }

  function renderWeapon(ctx, fighter) {
    const f = fighter.facing;
    const isAttacking = fighter.state === 'attack' && fighter.currentMove;
    let angle = -0.35;
    let offsetX = 16;
    let offsetY = -fighter.h * 0.48;

    if (isAttacking) {
      const m = fighter.currentMove;
      if (fighter.moveTime < m.startup) {
        const p = fighter.moveTime / Math.max(0.01, m.startup);
        angle = -1.25 - p * 0.35;
        offsetX = 8 - p * 6;
      } else if (fighter.moveTime <= m.startup + m.active) {
        const t = (fighter.moveTime - m.startup) / Math.max(0.01, m.active);
        angle = fighter.weaponKey === 'spear' ? 0.02 : -0.9 + t * 1.9;
        offsetX = fighter.weaponKey === 'spear' ? 36 : 24;
      } else {
        angle = 0.7;
        offsetX = 18;
      }
    } else if (fighter.state === 'block') {
      angle = -1.35;
      offsetX = 20;
    }

    ctx.save();
    ctx.translate(f * offsetX, offsetY);
    ctx.scale(f, 1);
    ctx.rotate(angle);

    const ink = '#171a21';
    const accent = fighter.color;

    if (fighter.weaponKey === 'katana') {
      ctx.fillStyle = ink;
      ctx.fillRect(-10, -2.5, 12, 5);
      ctx.fillStyle = accent;
      ctx.fillRect(1, -6, 3, 12);
      ctx.fillStyle = '#f7f5f0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -3);
      ctx.lineTo(44, -2);
      ctx.lineTo(50, 1);
      ctx.lineTo(4, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (fighter.weaponKey === 'hammer') {
      ctx.fillStyle = ink;
      ctx.fillRect(-12, -3, 44, 6);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.roundRect(26, -16, 18, 32, 3);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(32, -13, 6, 26);
    } else if (fighter.weaponKey === 'daggers') {
      ctx.fillStyle = ink;
      ctx.fillRect(-6, -2, 8, 4);
      ctx.fillStyle = '#f7f5f0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -4);
      ctx.lineTo(26, 0);
      ctx.lineTo(2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.lineTo(-30, 14);
      ctx.lineTo(-14, 17);
      ctx.closePath();
      ctx.fill();
    } else if (fighter.weaponKey === 'spear') {
      ctx.fillStyle = ink;
      ctx.fillRect(-20, -2.5, 66, 5);
      ctx.fillStyle = accent;
      ctx.fillRect(38, -4.5, 6, 9);
      ctx.fillStyle = '#f7f5f0';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(44, -6);
      ctx.lineTo(68, 0);
      ctx.lineTo(44, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (fighter.weaponKey === 'scythe') {
      // Long dark shaft + crescent reaper blade
      ctx.fillStyle = ink;
      ctx.fillRect(-18, -2.5, 58, 5);
      ctx.fillStyle = accent;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(36, -4);
      ctx.quadraticCurveTo(56, 2, 42, 30);
      ctx.quadraticCurveTo(44, 10, 30, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (fighter.weaponKey === 'gauntlets') {
      // Oversized armored geometric gauntlet + energy knuckle
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.roundRect(2, -10, 20, 20, 5);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(15, -8, 6, 16);
    } else if (fighter.weaponKey === 'bow') {
      // Sleek geometric recurve bow + taut laser string
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(4, 0, 24, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(14, -22);
      ctx.lineTo(14, 22);
      ctx.stroke();
    } else if (fighter.weaponKey === 'whip') {
      // Segmented geometric chain-whip + diamond tip
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(26, -12, 54, 6);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(64, 8);
      ctx.lineTo(52, 1);
      ctx.lineTo(52, 13);
      ctx.closePath();
      ctx.fill();
    } else if (fighter.weaponKey === 'greatsword') {
      // Massive monolithic plasma greatsword
      ctx.fillStyle = ink;
      ctx.fillRect(-14, -3.5, 16, 7);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, -10, 5, 20);
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(5, -8);
      ctx.lineTo(58, -6);
      ctx.lineTo(72, 0);
      ctx.lineTo(58, 6);
      ctx.lineTo(5, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(10, -2.5, 48, 5);
    }

    ctx.restore();
  }

  ns.WEAPONS = WEAPONS;
  ns.getWeapon = getWeapon;
  ns.buildWeaponMoves = buildWeaponMoves;
  ns.renderWeapon = renderWeapon;
})(window.EdgeDuel);
