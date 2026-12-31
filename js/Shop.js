window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const STORAGE_KEY = 'edgeDuel_shop_v1';

  const SHOP_ITEMS = {
    weapons: [
      {
        id: 'scythe',
        name: 'Seelen-Sense',
        price: 450,
        tag: 'Lebensraub',
        desc: 'Heilt +3 LP bei schweren Treffern · 50%: Wirbel-Klinge · 100%: Todeswirbel (+12 LP)'
      },
      {
        id: 'gauntlets',
        name: 'Titan-Fäuste',
        price: 600,
        tag: '+50% Energie',
        desc: 'Baut 50% mehr Energie auf · 50%: Schock-Stoß · 100%: Supernova (360°-Explosion)'
      },
      {
        id: 'bow',
        name: 'Laser-Bogen',
        price: 750,
        tag: 'Fernkampf · Krit',
        desc: '+25% Fern-Krit · 50%: 2er-Laserpfeil-Salve · 100%: Sonnenstrahl (Mega-Laser)'
      },
      {
        id: 'whip',
        name: 'Ketten-Peitsche',
        price: 950,
        tag: 'Max. Reichweite',
        desc: '+45% Nahkampf-Reichweite & Guard-Break · 50%: Ketten-Fessel · 100%: Sturm-Peitsche'
      },
      {
        id: 'greatsword',
        name: 'Plasma-Großschwert',
        price: 1300,
        tag: 'Legendär',
        desc: 'Super-Armor + Blutung + +42% Schaden · 50%: Plasma-Schnitt · 100%: Götter-Spalter'
      },
      {
        id: 'boomerang',
        name: 'Klingen-Bumerang',
        price: 520,
        tag: 'Rückflug',
        desc: '50%: Bumerang kehrt um (trifft 2x!) · 100%: Doppel-Zyklon in beide Richtungen'
      },
      {
        id: 'froststaff',
        name: 'Frost-Stab',
        price: 820,
        tag: 'Eis-Slow',
        desc: 'Schwere Treffer & Frostkugeln verlangsamen Gegner um 45% · 100%: Blizzard-Salve'
      },
      {
        id: 'chakram',
        name: 'Sonnen-Chakram',
        price: 1050,
        tag: 'Abpraller',
        desc: 'Wurfscheiben prallen 2x an Wänden ab + +11% Tempo · 100%: Doppel-Sonnenring'
      },
      {
        id: 'railgun',
        name: 'Plasma-Kanone',
        price: 1550,
        tag: 'Endgame',
        desc: 'Rückstoß-Sprung beim Schießen + Schildbruch · 100%: Gigantischer Hyper-Strahl'
      }
    ],
    maps: [
      {
        id: 'volcano',
        name: 'Vulkan',
        price: 350,
        desc: 'Glühende Lava-Grube in der Mitte (Sofort-K.O.!) + 2 Sprungfelder zum Überspringen'
      },
      {
        id: 'moon',
        name: 'Mondbasis',
        price: 550,
        desc: 'Niedrige Mond-Schwerkraft für epische Luftkämpfe & hohe Plattformen im All'
      },
      {
        id: 'hyper',
        name: 'Hyper-Arena',
        price: 850,
        desc: '3 Sprungfelder, 3 bewegliche Plattformen & +40% schnellerer Energie-Aufbau!'
      }
    ],
    skins: [
      { id: 'crimson', name: 'Karmesin', price: 0, color: '#e63946', darkColor: '#b92431' },
      { id: 'emerald', name: 'Smaragd', price: 160, color: '#059669', darkColor: '#047857' },
      { id: 'gold', name: 'Gold-Meister', price: 280, color: '#d97706', darkColor: '#b45309' },
      { id: 'violet', name: 'Phantom-Violett', price: 340, color: '#7c3aed', darkColor: '#6d28d9' },
      { id: 'obsidian', name: 'Obsidian', price: 420, color: '#1f2937', darkColor: '#111827' }
    ],
    upgrades: [
      {
        id: 'startEnergy',
        name: 'Start-Energie (+25%)',
        price: 250,
        desc: 'Starte jede Runde (1P / Story) sofort mit 25% Spezial-Energie'
      },
      {
        id: 'vitality',
        name: 'Extra-Vitalität (+15 LP)',
        price: 380,
        desc: 'Erhöht deine maximalen Lebenspunkte in 1P vs. KI & Story auf 115 LP'
      },
      {
        id: 'coinBoost',
        name: 'Münz-Magnet (+25%)',
        price: 500,
        desc: 'Erhalte dauerhaft +25% mehr Münzen nach jedem gewonnenen Kampf'
      }
    ]
  };

  class ShopManager {
    constructor() {
      this.coins = 0;
      this.ownedWeapons = ['katana', 'hammer', 'daggers', 'spear'];
      this.ownedMaps = ['dojo', 'skyline', 'bridge', 'foundry', 'glacier', 'citadel'];
      this.ownedSkins = ['crimson'];
      this.ownedUpgrades = [];
      this.equippedSkin = 'crimson';
      this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (typeof data.coins === 'number') this.coins = Math.max(0, Math.floor(data.coins));
        if (Array.isArray(data.ownedWeapons)) {
          this.ownedWeapons = Array.from(new Set(['katana', 'hammer', 'daggers', 'spear', ...data.ownedWeapons]));
        }
        if (Array.isArray(data.ownedMaps)) {
          this.ownedMaps = Array.from(new Set(['dojo', 'skyline', 'bridge', 'foundry', 'glacier', 'citadel', ...data.ownedMaps]));
        }
        if (Array.isArray(data.ownedSkins)) {
          this.ownedSkins = Array.from(new Set(['crimson', ...data.ownedSkins]));
        }
        if (Array.isArray(data.ownedUpgrades)) {
          this.ownedUpgrades = Array.from(new Set(data.ownedUpgrades));
        }
        if (typeof data.equippedSkin === 'string' && this.ownedSkins.includes(data.equippedSkin)) {
          this.equippedSkin = data.equippedSkin;
        }
      } catch (_) {}
    }

    save() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            coins: this.coins,
            ownedWeapons: this.ownedWeapons,
            ownedMaps: this.ownedMaps,
            ownedSkins: this.ownedSkins,
            ownedUpgrades: this.ownedUpgrades,
            equippedSkin: this.equippedSkin
          })
        );
      } catch (_) {}
    }

    exportState() {
      return {
        coins: this.coins,
        ownedWeapons: this.ownedWeapons.slice(),
        ownedMaps: this.ownedMaps.slice(),
        ownedSkins: this.ownedSkins.slice(),
        ownedUpgrades: this.ownedUpgrades.slice(),
        equippedSkin: this.equippedSkin
      };
    }

    importState(data) {
      this.resetAll(false);
      if (!data) return;
      if (typeof data.coins === 'number') this.coins = Math.max(0, Math.floor(data.coins));
      if (Array.isArray(data.ownedWeapons)) {
        this.ownedWeapons = Array.from(new Set(['katana', 'hammer', 'daggers', 'spear', ...data.ownedWeapons]));
      }
      if (Array.isArray(data.ownedMaps)) {
        this.ownedMaps = Array.from(new Set(['dojo', 'skyline', 'bridge', 'foundry', 'glacier', 'citadel', ...data.ownedMaps]));
      }
      if (Array.isArray(data.ownedSkins)) {
        this.ownedSkins = Array.from(new Set(['crimson', ...data.ownedSkins]));
      }
      if (Array.isArray(data.ownedUpgrades)) {
        this.ownedUpgrades = Array.from(new Set(data.ownedUpgrades));
      }
      if (typeof data.equippedSkin === 'string' && this.ownedSkins.includes(data.equippedSkin)) {
        this.equippedSkin = data.equippedSkin;
      }
    }

    resetAll(clearStorage = true) {
      this.coins = 0;
      this.ownedWeapons = ['katana', 'hammer', 'daggers', 'spear'];
      this.ownedMaps = ['dojo', 'skyline', 'bridge', 'foundry', 'glacier', 'citadel'];
      this.ownedSkins = ['crimson'];
      this.ownedUpgrades = [];
      this.equippedSkin = 'crimson';
      if (clearStorage) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
      }
    }

    hasWeapon(id) {
      return this.ownedWeapons.includes(id);
    }

    hasMap(id) {
      return this.ownedMaps.includes(id);
    }

    buyMap(id) {
      const item = SHOP_ITEMS.maps.find((m) => m.id === id);
      if (!item || this.hasMap(id) || this.coins < item.price) return false;
      this.coins -= item.price;
      this.ownedMaps.push(id);
      this.save();
      return true;
    }

    hasSkin(id) {
      return this.ownedSkins.includes(id);
    }

    hasUpgrade(id) {
      return this.ownedUpgrades.includes(id);
    }

    getEquippedSkin() {
      return SHOP_ITEMS.skins.find((s) => s.id === this.equippedSkin) || SHOP_ITEMS.skins[0];
    }

    buyWeapon(id) {
      const item = SHOP_ITEMS.weapons.find((w) => w.id === id);
      if (!item || this.hasWeapon(id) || this.coins < item.price) return false;
      this.coins -= item.price;
      this.ownedWeapons.push(id);
      this.save();
      return true;
    }

    buyOrEquipSkin(id) {
      const item = SHOP_ITEMS.skins.find((s) => s.id === id);
      if (!item) return false;
      if (this.hasSkin(id)) {
        this.equippedSkin = id;
        this.save();
        return true;
      }
      if (this.coins < item.price) return false;
      this.coins -= item.price;
      this.ownedSkins.push(id);
      this.equippedSkin = id;
      this.save();
      return true;
    }

    buyUpgrade(id) {
      const item = SHOP_ITEMS.upgrades.find((u) => u.id === id);
      if (!item || this.hasUpgrade(id) || this.coins < item.price) return false;
      this.coins -= item.price;
      this.ownedUpgrades.push(id);
      this.save();
      return true;
    }

    awardVictoryCoins({ gameMode, difficulty, storyChapter, firstClearBonus, p1Rounds, p2Rounds, p1HpRatio }) {
      const parts = [];
      let base = 15;

      if (gameMode === 'pvp') {
        base = 15;
        parts.push(`2P-Sieg +${base}`);
      } else {
        const diffMap = { easy: 25, medium: 50, hard: 90 };
        base = diffMap[difficulty] || 50;
        const diffLabel = difficulty === 'hard' ? 'KI Schwer' : difficulty === 'easy' ? 'KI Leicht' : 'KI Mittel';
        parts.push(`${diffLabel} +${base}`);

        if (gameMode === 'story') {
          const storyBonus = (storyChapter + 1) * 18;
          base += storyBonus;
          parts.push(`Kapitel ${storyChapter + 1} +${storyBonus}`);
          if (firstClearBonus && firstClearBonus > 0) {
            base += firstClearBonus;
            parts.push(`Erstabschluss +${firstClearBonus}`);
          }
        }
      }

      let bonus = 0;
      if (p2Rounds === 0 && p1Rounds >= 2) {
        bonus += 25;
        parts.push('2:0 Dominanz +25');
      }

      const hpBonus = Math.max(0, Math.round(p1HpRatio * 30));
      if (hpBonus > 0) {
        bonus += hpBonus;
        parts.push(`LP-Bonus +${hpBonus}`);
      }

      if (p1HpRatio >= 0.999) {
        bonus += 20;
        parts.push('PERFEKT +20');
      }

      let total = base + bonus;
      if (this.hasUpgrade('coinBoost')) {
        const extra = Math.round(total * 0.25);
        total += extra;
        parts.push(`Magnet +${extra}`);
      }

      this.coins += total;
      this.save();
      return { total, parts };
    }
  }

  ns.SHOP_ITEMS = SHOP_ITEMS;
  ns.ShopManager = ShopManager;
})(window.EdgeDuel);
