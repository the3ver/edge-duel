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

  function renderCharacterDetails(ctx, fighter, headY) {
    const style = (fighter.character && fighter.character.visorStyle) || 'classic';
    const f = fighter.facing;

    if (style === 'titan') {
      // Heavy geometric shoulder pauldrons + horned visor
      ctx.fillStyle = '#171a21';
      ctx.fillRect(-fighter.w / 2 - 4, -fighter.h + 18, 9, 13);
      ctx.fillRect(fighter.w / 2 - 5, -fighter.h + 18, 9, 13);
      ctx.beginPath();
      ctx.moveTo(f * 3, headY - 12);
      ctx.lineTo(f * 12, headY - 22);
      ctx.lineTo(f * 9, headY - 9);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'volt') {
      // Floating golden lightning diamond crown
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(0, headY - 24);
      ctx.lineTo(6, headY - 17);
      ctx.lineTo(0, headY - 13);
      ctx.lineTo(-6, headY - 17);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'phantom') {
      // Flowing geometric scarf tail behind fighter
      const wave = Math.sin(performance.now() * 0.012) * 4;
      ctx.fillStyle = fighter.color;
      ctx.strokeStyle = '#171a21';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-f * 10, -fighter.h + 22);
      ctx.lineTo(-f * 32, -fighter.h + 26 + wave);
      ctx.lineTo(-f * 26, -fighter.h + 34 + wave);
      ctx.lineTo(-f * 10, -fighter.h + 29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === 'blutmond') {
      // Twin glowing crimson eyes + dark crest
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(f > 0 ? 3 : -10, headY - 4, 3, 4);
      ctx.fillRect(f > 0 ? 8 : -5, headY - 4, 3, 4);
      return;
    }

    // Standard crisp visor slit
    ctx.fillStyle = '#f7f5f0';
    ctx.beginPath();
    ctx.roundRect(f > 0 ? 2 : -11, headY - 4, 9, 5, 2);
    ctx.fill();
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
  ns.renderCharacterDetails = renderCharacterDetails;
})(window.EdgeDuel);
