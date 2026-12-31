window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const MAX_LEVEL = 20;

  const RANKS = [
    { minLevel: 1, name: 'ANFÄNGER', color: '#78716c' },
    { minLevel: 3, name: 'KÄMPFER', color: '#475569' },
    { minLevel: 6, name: 'DUELLIST', color: '#2563eb' },
    { minLevel: 9, name: 'VETERAN', color: '#7c3aed' },
    { minLevel: 12, name: 'MEISTER', color: '#d97706' },
    { minLevel: 15, name: 'GROSSMEISTER', color: '#e63946' },
    { minLevel: 18, name: 'LEGENDE', color: '#eab308' }
  ];

  function xpForLevel(level) {
    if (level >= MAX_LEVEL) return 999999;
    return 60 + (level - 1) * 45;
  }

  function getRank(level) {
    let best = RANKS[0];
    for (const r of RANKS) {
      if (level >= r.minLevel) best = r;
    }
    return best;
  }

  class ProgressionManager {
    constructor() {
      this.reset();
    }

    reset() {
      this.level = 1;
      this.xp = 0;
      this.totalWins = 0;
    }

    exportState() {
      return {
        level: this.level,
        xp: this.xp,
        totalWins: this.totalWins
      };
    }

    importState(d) {
      this.reset();
      if (!d) return;
      if (typeof d.level === 'number') this.level = Math.max(1, Math.min(MAX_LEVEL, Math.floor(d.level)));
      if (typeof d.xp === 'number') this.xp = Math.max(0, Math.floor(d.xp));
      if (typeof d.totalWins === 'number') this.totalWins = Math.max(0, Math.floor(d.totalWins));
    }

    getRankInfo() {
      return getRank(this.level);
    }

    getXpNeeded() {
      return xpForLevel(this.level);
    }

    // Combat bonuses applied in 1P vs KI & Story (keeps 2P Lokal fair!)
    getBonuses() {
      const bonusLevels = Math.max(0, this.level - 1);
      return {
        damageMult: +(1 + bonusLevels * 0.02).toFixed(2),   // up to +38%
        bonusHp: bonusLevels * 2,                          // up to +38 LP
        energyMult: +(1 + bonusLevels * 0.015).toFixed(3)  // up to +28.5%
      };
    }

    awardVictoryXP({ gameMode, difficulty, storyChapter, p1Rounds, p2Rounds }, shop) {
      this.totalWins += 1;
      let gained = 25;
      if (gameMode === 'ai') {
        gained = difficulty === 'hard' ? 120 : difficulty === 'easy' ? 40 : 75;
      } else if (gameMode === 'story') {
        gained = 70 + (storyChapter + 1) * 18;
      }
      if (p2Rounds === 0 && p1Rounds >= 2) gained += 30;

      const oldLevel = this.level;
      let levelUpCoins = 0;

      if (this.level < MAX_LEVEL) {
        this.xp += gained;
        while (this.level < MAX_LEVEL && this.xp >= this.getXpNeeded()) {
          this.xp -= this.getXpNeeded();
          this.level += 1;
          levelUpCoins += this.level * 25;
        }
        if (this.level >= MAX_LEVEL) this.xp = 0;
      }

      if (levelUpCoins > 0 && shop) {
        shop.coins += levelUpCoins;
        shop.save();
      }

      return {
        gainedXp: gained,
        leveledUp: this.level > oldLevel,
        newLevel: this.level,
        rank: this.getRankInfo(),
        levelUpCoins
      };
    }
  }

  ns.ProgressionManager = ProgressionManager;
})(window.EdgeDuel);
