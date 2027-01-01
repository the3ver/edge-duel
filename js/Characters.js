window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const CHARACTERS = {
    karmesin: {
      key: 'karmesin',
      name: 'KARMESIN',
      tag: 'Konter-Meister',
      desc: 'Perfekte Parries geben +50% Energie & +10% extra Konter-Schaden',
      color: '#e63946',
      darkColor: '#b92431',
      baseHp: 100,
      speedMult: 1.0,
      dashCooldownMult: 1.0,
      dashInvulnBonus: 0,
      guardMult: 1.0,
      energyMult: 1.0,
      parryEnergy: 50,
      counterBonus: 0.35,
      comboHeal: 0,
      visorStyle: 'classic'
    },
    phantom: {
      key: 'phantom',
      name: 'PHANTOM',
      tag: 'Schattenschritt',
      desc: '+12% Tempo, -25% Dash-Cooldown & längere Dash-Unverwundbarkeit (90 LP)',
      color: '#0891b2',
      darkColor: '#0e7490',
      baseHp: 90,
      speedMult: 1.12,
      dashCooldownMult: 0.75,
      dashInvulnBonus: 0.06,
      guardMult: 0.9,
      energyMult: 1.05,
      parryEnergy: 35,
      counterBonus: 0.25,
      comboHeal: 0,
      visorStyle: 'phantom'
    },
    titan: {
      key: 'titan',
      name: 'TITAN',
      tag: 'Eisenhaut',
      desc: '+25 Basis-LP (125 LP) & +35% stärkerer Schild gegen Guard Breaks',
      color: '#d97706',
      darkColor: '#b45309',
      baseHp: 125,
      speedMult: 0.94,
      dashCooldownMult: 1.08,
      dashInvulnBonus: 0,
      guardMult: 1.35,
      energyMult: 0.95,
      parryEnergy: 35,
      counterBonus: 0.25,
      comboHeal: 0,
      visorStyle: 'titan'
    },
    volt: {
      key: 'volt',
      name: 'VOLT',
      tag: 'Überladung',
      desc: '+40% schnellerer Energie-Aufbau für häufigere Spezialmoves & Overdrives',
      color: '#7c3aed',
      darkColor: '#6d28d9',
      baseHp: 95,
      speedMult: 1.04,
      dashCooldownMult: 0.95,
      dashInvulnBonus: 0,
      guardMult: 0.95,
      energyMult: 1.4,
      parryEnergy: 40,
      counterBonus: 0.25,
      comboHeal: 0,
      visorStyle: 'volt'
    },
    blutmond: {
      key: 'blutmond',
      name: 'BLUTMOND',
      tag: 'Lebensdurst',
      desc: 'Heilt +6 LP bei jedem 3er-Combo-Finisher & jedem Overdrive-Treffer',
      color: '#be123c',
      darkColor: '#881337',
      baseHp: 100,
      speedMult: 1.02,
      dashCooldownMult: 1.0,
      dashInvulnBonus: 0,
      guardMult: 1.0,
      energyMult: 1.0,
      parryEnergy: 35,
      counterBonus: 0.25,
      comboHeal: 6,
      visorStyle: 'blutmond'
    }
  };

  function getCharacter(key) {
    return CHARACTERS[key] || CHARACTERS.karmesin;
  }

  function renderCharacterBack(ctx, fighter, t, torsoTop) {
    const style = (fighter.character && fighter.character.visorStyle) || 'classic';
    const f = fighter.facing;
    const speedFactor = Math.min(1.5, Math.abs(fighter.vx) / 260);
    const wave1 = Math.sin(t * (7 + speedFactor * 5)) * (4 + speedFactor * 3);
    const wave2 = Math.cos(t * (6 + speedFactor * 4)) * (3 + speedFactor * 2.5);

    ctx.save();
    if (style === 'classic') {
      // KARMESIN: Flowing crimson Ronin battle scarf (2 layered fluttering tails)
      ctx.fillStyle = fighter.darkColor || '#991b1b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-f * 6, torsoTop + 3);
      ctx.quadraticCurveTo(-f * 24, torsoTop + 4 + wave2, -f * (34 + speedFactor * 10), torsoTop + 13 + wave1);
      ctx.lineTo(-f * (29 + speedFactor * 8), torsoTop + 21 + wave1);
      ctx.quadraticCurveTo(-f * 18, torsoTop + 12 + wave2, -f * 5, torsoTop + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fighter.color;
      ctx.beginPath();
      ctx.moveTo(-f * 4, torsoTop + 1);
      ctx.quadraticCurveTo(-f * 22, torsoTop - 1 + wave1 * 0.7, -f * (38 + speedFactor * 12), torsoTop + 6 + wave2);
      ctx.lineTo(-f * (33 + speedFactor * 10), torsoTop + 13 + wave2);
      ctx.quadraticCurveTo(-f * 18, torsoTop + 7 + wave1 * 0.6, -f * 4, torsoTop + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'phantom') {
      // PHANTOM: Dual razor-sharp shadow ninja ribbons
      for (const [len, dy, alpha] of [[42, 0, 0.92], [30, 8, 0.68]]) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fighter.color;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-f * 5, torsoTop + 2 + dy * 0.4);
        ctx.quadraticCurveTo(-f * 20, torsoTop + dy + wave1, -f * (len + speedFactor * 12), torsoTop + 4 + dy + wave2);
        ctx.lineTo(-f * (len - 8 + speedFactor * 10), torsoTop + 9 + dy + wave2);
        ctx.quadraticCurveTo(-f * 16, torsoTop + 5 + dy + wave1 * 0.5, -f * 4, torsoTop + 7 + dy * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'blutmond') {
      // BLUTMOND: Dramatic tattered dark-crimson vampire-lord cape
      ctx.fillStyle = '#4c0519';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-f * 8, torsoTop + 2);
      ctx.quadraticCurveTo(-f * (22 + speedFactor * 6), torsoTop + 24 + wave1 * 0.6, -f * (32 + speedFactor * 10), torsoTop + 46 + wave2);
      ctx.lineTo(-f * (21 + speedFactor * 6), torsoTop + 40 + wave1 * 0.5);
      ctx.lineTo(-f * (16 + speedFactor * 4), torsoTop + 48 + wave2 * 0.8);
      ctx.lineTo(-f * 4, torsoTop + 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // High vampire collar
      ctx.fillStyle = fighter.color;
      ctx.beginPath();
      ctx.moveTo(-f * 12, torsoTop + 4);
      ctx.lineTo(-f * 16, torsoTop - 10);
      ctx.lineTo(-f * 3, torsoTop + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'volt') {
      // VOLT: Crackling golden energy aero-fins behind shoulders
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      for (const [oy, len] of [[3, 24], [11, 18]]) {
        ctx.beginPath();
        ctx.moveTo(-f * 9, torsoTop + oy);
        ctx.lineTo(-f * (len + speedFactor * 6), torsoTop + oy - 6 + wave1 * 0.5);
        ctx.lineTo(-f * (len - 5 + speedFactor * 4), torsoTop + oy + 3 + wave1 * 0.5);
        ctx.lineTo(-f * 9, torsoTop + oy + 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (style === 'titan') {
      // TITAN: Heavy armored back-thruster / capelet
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-f * 17 - (f > 0 ? 4 : 8), torsoTop + 2, 12, 24, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-f * 15 - (f > 0 ? 2 : 6), torsoTop + 6, 4, 14);
    }
    ctx.restore();
  }

  function renderCharacterDetails(ctx, fighter, headY, t = 0) {
    const style = (fighter.character && fighter.character.visorStyle) || 'classic';
    const f = fighter.facing;
    const strokeColor = '#0f172a';

    ctx.save();
    if (style === 'classic') {
      // KARMESIN: Cyber-Samurai Kabuto helmet + twin curved metallic horns + glowing cyan-white visor!
      ctx.fillStyle = fighter.flashTimer > 0 ? '#ffffff' : fighter.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-f * 11, headY + 9);
      ctx.lineTo(-f * 13, headY - 5);
      ctx.quadraticCurveTo(0, headY - 16, f * 12, headY - 7);
      ctx.lineTo(f * 13, headY + 4);
      ctx.lineTo(f * 6, headY + 11);
      ctx.lineTo(-f * 8, headY + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Samurai Kabuto crest / horns
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(f * 2, headY - 11);
      ctx.lineTo(f * 15, headY - 22);
      ctx.lineTo(f * 8, headY - 9);
      ctx.lineTo(-f * 4, headY - 19);
      ctx.lineTo(-f * 2, headY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fierce angled glowing visor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(f * 1, headY - 4);
      ctx.lineTo(f * 12, headY - 6);
      ctx.lineTo(f * 11, headY + 2);
      ctx.lineTo(f * 1, headY + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(f * 3, headY - 3);
      ctx.lineTo(f * 11, headY - 4.5);
      ctx.lineTo(f * 10, headY + 0.5);
      ctx.lineTo(f * 3, headY);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'phantom') {
      // PHANTOM: Sleek Cyber-Ninja hood & stealth mask with glowing cyan assassin optics
      ctx.fillStyle = fighter.flashTimer > 0 ? '#ffffff' : fighter.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-f * 16, headY - 6);
      ctx.quadraticCurveTo(-f * 4, headY - 16, f * 12, headY - 7);
      ctx.lineTo(f * 12, headY + 6);
      ctx.lineTo(f * 4, headY + 11);
      ctx.lineTo(-f * 11, headY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark tactical face mask
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(f * 0, headY - 5);
      ctx.lineTo(f * 12, headY - 6);
      ctx.lineTo(f * 11, headY + 6);
      ctx.lineTo(f * 1, headY + 7);
      ctx.closePath();
      ctx.fill();

      // Razor-sharp glowing cyan eye-slit
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.moveTo(f * 3, headY - 2);
      ctx.lineTo(f * 11, headY - 4);
      ctx.lineTo(f * 10, headY - 0.5);
      ctx.lineTo(f * 3, headY + 0.5);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'titan') {
      // TITAN: Heavy Juggernaut Knight Greathelm with golden T-visor & armored horn
      ctx.fillStyle = fighter.flashTimer > 0 ? '#ffffff' : fighter.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-13, headY - 13, 26, 24, 5);
      ctx.fill();
      ctx.stroke();

      // Steel brow horn
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(f * 2, headY - 13);
      ctx.lineTo(f * 14, headY - 23);
      ctx.lineTo(f * 10, headY - 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark faceplate + glowing amber T-visor
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(f > 0 ? 1 : -12, headY - 6, 11, 13);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(f > 0 ? 2 : -11, headY - 4, 9, 3.5);
      ctx.fillRect(f > 0 ? 5 : -8, headY - 2, 3, 7);
    } else if (style === 'volt') {
      // VOLT: Aero-Speedster helmet with twin swept lightning ear-fins & glowing gold visor
      ctx.fillStyle = fighter.flashTimer > 0 ? '#ffffff' : fighter.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, headY, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Swept lightning ear-fin
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-f * 2, headY - 4);
      ctx.lineTo(-f * 19, headY - 15);
      ctx.lineTo(-f * 12, headY - 3);
      ctx.lineTo(-f * 17, headY + 2);
      ctx.lineTo(-f * 3, headY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wrap-around glowing gold visor
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(f > 0 ? 1 : -13, headY - 5, 12, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.roundRect(f > 0 ? 3 : -12, headY - 3.5, 9, 4, 2);
      ctx.fill();
    } else if (style === 'blutmond') {
      // BLUTMOND: Horned Crimson-Lord mask with fierce glowing ruby-gold eyes
      ctx.fillStyle = fighter.flashTimer > 0 ? '#ffffff' : fighter.color;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-f * 11, headY + 8);
      ctx.lineTo(-f * 12, headY - 8);
      ctx.lineTo(0, headY - 13);
      ctx.lineTo(f * 12, headY - 8);
      ctx.lineTo(f * 11, headY + 6);
      ctx.lineTo(f * 2, headY + 12);
      ctx.lineTo(-f * 6, headY + 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin curved dark vampire horns
      ctx.fillStyle = '#1e1b24';
      ctx.beginPath();
      ctx.moveTo(-f * 5, headY - 11);
      ctx.quadraticCurveTo(-f * 14, headY - 22, -f * 4, headY - 24);
      ctx.lineTo(-f * 1, headY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(f * 4, headY - 11);
      ctx.quadraticCurveTo(f * 15, headY - 21, f * 9, headY - 24);
      ctx.lineTo(f * 8, headY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dark mask & fierce glowing eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(f > 0 ? 1 : -11, headY - 5, 10, 8);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(f * 2, headY - 3); ctx.lineTo(f * 6, headY - 1); ctx.lineTo(f * 2, headY); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f * 7, headY - 3.5); ctx.lineTo(f * 11, headY - 1.5); ctx.lineTo(f * 7, headY - 0.5); ctx.closePath();
      ctx.fill();
    }

    // Majestic Boss Halo/Crown for Story Bosses (maxHp >= 130)
    if (fighter.maxHp >= 130 && fighter.state !== 'ko') {
      const hover = Math.sin(t * 4) * 2;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, headY - 22 + hover, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  const SECRET_SYNERGIES = [
    {
      id: 'syn_1',
      charKey: 'karmesin',
      weaponKey: 'spear',
      name: 'Scharlach-Klinge',
      boostText: '+18% Schaden & +15% Reichweite',
      damageMult: 1.18,
      reachMult: 1.15
    },
    {
      id: 'syn_2',
      charKey: 'phantom',
      weaponKey: 'daggers',
      name: 'Geister-Sturm',
      boostText: '+18% Schaden, +12% Tempo & -20% Dash-Cooldown',
      damageMult: 1.18,
      speedMult: 1.12,
      dashMult: 0.8
    },
    {
      id: 'syn_3',
      charKey: 'titan',
      weaponKey: 'hammer',
      name: 'Donner-Koloss',
      boostText: '+22% Schaden, +25% Rückstoß & +25% Guard-Break',
      damageMult: 1.22,
      knockbackMult: 1.25,
      guardMult: 1.25
    },
    {
      id: 'syn_4',
      charKey: 'volt',
      weaponKey: 'bow',
      name: 'Blitz-Schütze',
      boostText: '+20% Schaden & +25% extra Energie-Aufbau',
      damageMult: 1.2,
      energyMult: 1.25
    },
    {
      id: 'syn_5',
      charKey: 'blutmond',
      weaponKey: 'scythe',
      name: 'Seelen-Ernter',
      boostText: '+18% Schaden & doppelter Lebensraub (+6 LP)',
      damageMult: 1.18,
      lifestealBonus: 3
    }
  ];

  function getSecretSynergy(charKey, weaponKey) {
    return SECRET_SYNERGIES.find((s) => s.charKey === charKey && s.weaponKey === weaponKey) || null;
  }

  ns.CHARACTERS = CHARACTERS;
  ns.SECRET_SYNERGIES = SECRET_SYNERGIES;
  ns.getCharacter = getCharacter;
  ns.getSecretSynergy = getSecretSynergy;
  ns.renderCharacterBack = renderCharacterBack;
  ns.renderCharacterDetails = renderCharacterDetails;
})(window.EdgeDuel);
