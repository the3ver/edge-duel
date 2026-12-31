window.EdgeDuel = window.EdgeDuel || {};

(function (ns) {
  const STORAGE_KEY = 'edgeDuel_achievements_v1';

  const ACHIEVEMENTS = [
    { id: 'first_win', name: 'Erster Sieg', desc: 'Gewinne dein erstes Match.', reward: 30, icon: '⚔️' },
    { id: 'parry_master', name: 'Parry-Meister', desc: 'Lande insgesamt 3 Perfekte Parries.', reward: 50, icon: '🛡️' },
    { id: 'combo_king', name: 'Combo-Künstler', desc: 'Erreiche eine 4x-Combo in einem Kampf.', reward: 60, icon: '🔥' },
    { id: 'flawless', name: 'Unantastbar', desc: 'Gewinne eine Runde mit 100% Lebenspunkten.', reward: 80, icon: '✨' },
    { id: 'ring_out', name: 'Ab in den Abgrund', desc: 'Besiege einen Gegner durch Ring-Out oder Lava.', reward: 65, icon: '🌋' },
    { id: 'overdrive_ko', name: 'Overdrive-Finisher', desc: 'Beende eine Runde mit einem 100%-Overdrive.', reward: 75, icon: '⚡' },
    { id: 'boss_slayer', name: 'Boss-Jäger', desc: 'Besiege einen der großen Story-Bosse (ab Kapitel 6).', reward: 120, icon: '💀' },
    { id: 'chronos_slayer', name: 'Zeitbezwinger', desc: 'Besiege Chronos im Zeit-Nexus (Kapitel 8).', reward: 160, icon: '⏳' },
    { id: 'story_master', name: 'Legende der Kanten', desc: 'Schließe alle 10 Story-Kapitel (Endboss OMEGA) ab.', reward: 350, icon: '👑' },
    { id: 'star_hunter', name: 'Perfektionist', desc: 'Verdiene eine 3-Sterne-Bewertung (★★★) in einem Story-Kapitel.', reward: 120, icon: '🌟' },
    { id: 'rank_master', name: 'Aufsteiger', desc: 'Erreiche mindestens Level 10 im Rang-System.', reward: 150, icon: '⬆️' },
    { id: 'collector', name: 'Waffensammler', desc: 'Besitze mindestens 6 verschiedene Waffen.', reward: 100, icon: '🗡️' },
    { id: 'explorer', name: 'Weltenbummler', desc: 'Schalte eine Premium-Map im Shop frei.', reward: 100, icon: '🗺️' },
    { id: 'syn_1', name: 'Geheimer Booster I', secret: true, revealedName: 'Booster: Scharlach-Klinge', revealedDesc: 'Geheime Waffen-Synergie entdeckt! (+18% Schaden & +15% Reichweite)', desc: 'Entdecke eine geheime Charakter + Waffen-Kombination!', reward: 75, icon: '🔮' },
    { id: 'syn_2', name: 'Geheimer Booster II', secret: true, revealedName: 'Booster: Geister-Sturm', revealedDesc: 'Geheime Waffen-Synergie entdeckt! (+18% Schaden, +12% Tempo & schnellerer Dash)', desc: 'Entdecke eine geheime Charakter + Waffen-Kombination!', reward: 75, icon: '🔮' },
    { id: 'syn_3', name: 'Geheimer Booster III', secret: true, revealedName: 'Booster: Donner-Koloss', revealedDesc: 'Geheime Waffen-Synergie entdeckt! (+22% Schaden, +25% Rückstoß & Guard-Break)', desc: 'Entdecke eine geheime Charakter + Waffen-Kombination!', reward: 75, icon: '🔮' },
    { id: 'syn_4', name: 'Geheimer Booster IV', secret: true, revealedName: 'Booster: Blitz-Schütze', revealedDesc: 'Geheime Waffen-Synergie entdeckt! (+20% Schaden & +25% Energie)', desc: 'Entdecke eine geheime Charakter + Waffen-Kombination!', reward: 75, icon: '🔮' },
    { id: 'syn_5', name: 'Geheimer Booster V', secret: true, revealedName: 'Booster: Seelen-Ernter', revealedDesc: 'Geheime Waffen-Synergie entdeckt! (+18% Schaden & doppelter Lebensraub)', desc: 'Entdecke eine geheime Charakter + Waffen-Kombination!', reward: 75, icon: '🔮' }
  ];

  class AchievementManager {
    constructor(onUnlock) {
      this.onUnlock = onUnlock || (() => {});
      this.unlocked = [];
      this.stats = { parries: 0, wins: 0 };
      this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (Array.isArray(d.unlocked)) this.unlocked = Array.from(new Set(d.unlocked));
        if (d.stats && typeof d.stats === 'object') {
          this.stats = { parries: d.stats.parries || 0, wins: d.stats.wins || 0 };
        }
      } catch (_) {}
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlocked: this.unlocked, stats: this.stats }));
      } catch (_) {}
    }

    has(id) {
      return this.unlocked.includes(id);
    }

    unlock(id, shop, sound) {
      if (this.has(id)) return false;
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (!def) return false;
      this.unlocked.push(id);
      if (shop) {
        shop.coins += def.reward;
        shop.save();
      }
      if (sound) sound.coin();
      this.save();
      this.onUnlock(def);
      return true;
    }

    recordParry(shop, sound) {
      this.stats.parries += 1;
      this.save();
      if (this.stats.parries >= 3) this.unlock('parry_master', shop, sound);
    }

    recordWin(shop, sound) {
      this.stats.wins += 1;
      this.save();
      this.unlock('first_win', shop, sound);
    }
  }

  ns.ACHIEVEMENTS = ACHIEVEMENTS;
  ns.AchievementManager = AchievementManager;
})(window.EdgeDuel);
