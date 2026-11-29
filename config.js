// ==== НАЛАШТУВАННЯ ГРИ ====
const CONFIG = {
  gameMinutesPerRealSecond: 0.5, // 1 реальна секунда = 0.5 ігрової хвилини
  startHour: 6,
  castDuration: 400,
  waitDuration: 3000,
  resultDuration: 800,
  maxLevel: 5,

  // Прокачка: baseCost * 2^рівень
  upgrades: {
    rod:  { baseCost: 40 },  // -8% тапів за рівень
    line: { baseCost: 30 },  // +12% часу за рівень
    bait: { baseCost: 50 },  // рідкісніша риба + швидший поклів
  },

  // weight — шанс випадання, when — 'night' / 'day' (необов'язково)
  fishTypes: [
    { id: 'crucian',  name: { uk: 'Карась',       en: 'Crucian' },    color: '#e8b53a', sprite: 'round', clicks: 8,  time: 2500, points: 10,  weight: 40 },
    { id: 'roach',    name: { uk: 'Плотва',       en: 'Roach' },      color: '#b0bec5', sprite: 'round', clicks: 7,  time: 2500, points: 8,   weight: 30 },
    { id: 'perch',    name: { uk: 'Окунь',        en: 'Perch' },      color: '#3d7eb8', sprite: 'round', clicks: 12, time: 2500, points: 25,  weight: 22 },
    { id: 'carp',     name: { uk: 'Короп',        en: 'Carp' },       color: '#c0792e', sprite: 'fat',   clicks: 14, time: 2800, points: 40,  weight: 14 },
    { id: 'pike',     name: { uk: 'Щука',         en: 'Pike' },       color: '#6b8e23', sprite: 'long',  clicks: 16, time: 3000, points: 50,  weight: 10 },
    { id: 'catfish',  name: { uk: 'Сом',          en: 'Catfish' },    color: '#7a6a8c', sprite: 'fat',   clicks: 20, time: 3200, points: 90,  weight: 5, when: 'night' },
    { id: 'sturgeon', name: { uk: 'Осетр',        en: 'Sturgeon' },   color: '#8fa3ad', sprite: 'long',  clicks: 24, time: 3500, points: 150, weight: 3 },
    { id: 'golden',   name: { uk: 'Золота рибка', en: 'Golden fish' }, color: '#ffd700', sprite: 'round', clicks: 18, time: 2000, points: 300, weight: 1, when: 'day' },
  ],
};

// ==== ЗБЕРЕЖЕННЯ ====
const Save = {
  key: 'pixel_fishing_save_v1',
  data: null,
  defaults() { return { coins: 0, total: 0, rod: 0, line: 0, bait: 0, lang: 'uk', index: {} }; },
  load() {
    try { this.data = Object.assign(this.defaults(), JSON.parse(localStorage.getItem(this.key) || '{}')); }
    catch (e) { this.data = this.defaults(); }
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {} },
};
Save.load();

// ==== Ефективні характеристики з урахуванням прокачки ====
const Stats = {
  clicks: f => Math.max(3, Math.round(f.clicks * (1 - 0.08 * Save.data.rod))),
  time:   f => Math.round(f.time * (1 + 0.12 * Save.data.line)),
  wait:   () => CONFIG.waitDuration - 250 * Save.data.bait,
  rare:   () => 1 + 0.5 * Save.data.bait,
};
const upgradeCost = (k, lvl) => CONFIG.upgrades[k].baseCost * Math.pow(2, lvl);
