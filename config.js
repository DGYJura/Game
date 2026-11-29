// ==== НАЛАШТУВАННЯ ГРИ ====
// Гілки дерева прокачки: row — рядок, icon — піктограма, color — колір вузлів
const BR = {
  rod:   { row: 0, icon: 'rod',   color: '#d2a65a' },
  line:  { row: 1, icon: 'spool', color: '#7fd1a0' },
  bait:  { row: 2, icon: 'hook',  color: '#f08a5d' },
  boat:  { row: 3, icon: 'boat',  color: '#6fb4e8' },
  skill: { row: 4, icon: 'star',  color: '#d98ae8' },
};
// Вузол дерева: гілка, рівень (1–4), ціна, назви/описи uk/en, ефект
// ефекти: clicks, time, wait(мс), rare, coins, doubleTap, treasure, night, nightFish
function N(branch, tier, cost, nu, ne, du, de, effect) {
  const b = BR[branch];
  return {
    id: branch + tier, branch, tier, col: tier, row: b.row, icon: b.icon, color: b.color, cost,
    requires: [tier > 1 ? branch + (tier - 1) : 'root'],
    name: { uk: nu, en: ne }, desc: { uk: du, en: de }, effect,
  };
}

const CONFIG = {
  gameMinutesPerRealSecond: 0.5,
  startHour: 6,
  castDuration: 400,
  waitDuration: 3000,
  resultDuration: 800,

  // weight — шанс випадання, when — 'night' / 'day'
  fishTypes: [
    { id: 'crucian',  name: { uk: 'Карась',       en: 'Crucian' },     color: '#e8b53a', sprite: 'round', clicks: 8,  time: 2500, points: 10,  weight: 40 },
    { id: 'roach',    name: { uk: 'Плотва',       en: 'Roach' },       color: '#b0bec5', sprite: 'round', clicks: 7,  time: 2500, points: 8,   weight: 30 },
    { id: 'bream',    name: { uk: 'Лящ',          en: 'Bream' },       color: '#c7b27a', sprite: 'fat',   clicks: 10, time: 2600, points: 18,  weight: 26 },
    { id: 'perch',    name: { uk: 'Окунь',        en: 'Perch' },       color: '#3d7eb8', sprite: 'round', clicks: 12, time: 2500, points: 25,  weight: 22 },
    { id: 'carp',     name: { uk: 'Короп',        en: 'Carp' },        color: '#c0792e', sprite: 'fat',   clicks: 14, time: 2800, points: 40,  weight: 14 },
    { id: 'pike',     name: { uk: 'Щука',         en: 'Pike' },        color: '#6b8e23', sprite: 'long',  clicks: 16, time: 3000, points: 50,  weight: 10 },
    { id: 'eel',      name: { uk: 'Вугор',        en: 'Eel' },         color: '#5a6b3a', sprite: 'long',  clicks: 18, time: 2800, points: 70,  weight: 6, when: 'night' },
    { id: 'catfish',  name: { uk: 'Сом',          en: 'Catfish' },     color: '#7a6a8c', sprite: 'fat',   clicks: 20, time: 3200, points: 90,  weight: 5, when: 'night' },
    { id: 'sturgeon', name: { uk: 'Осетр',        en: 'Sturgeon' },    color: '#8fa3ad', sprite: 'long',  clicks: 24, time: 3500, points: 150, weight: 3 },
    { id: 'golden',   name: { uk: 'Золота рибка', en: 'Golden fish' }, color: '#ffd700', sprite: 'round', clicks: 18, time: 2000, points: 300, weight: 1, when: 'day' },
  ],

  tree: [
    N('rod', 1, 30,  'Бамбукова вудка', 'Bamboo rod',      'Менше тапів: -10%', 'Fewer taps: -10%', { clicks: -0.10 }),
    N('rod', 2, 90,  'Скловолокно',     'Fiberglass rod',  'Менше тапів: -10%', 'Fewer taps: -10%', { clicks: -0.10 }),
    N('rod', 3, 240, 'Карбонова вудка', 'Carbon rod',      'Менше тапів: -12%', 'Fewer taps: -12%', { clicks: -0.12 }),
    N('rod', 4, 600, 'Золота вудка',    'Golden rod',      'Менше тапів: -15%', 'Fewer taps: -15%', { clicks: -0.15 }),

    N('line', 1, 25,  'Міцна волосінь', 'Strong line',     'Більше часу на бій: +10%', 'More fight time: +10%', { time: 0.10 }),
    N('line', 2, 80,  'Плетений шнур',  'Braided cord',    'Більше часу на бій: +10%', 'More fight time: +10%', { time: 0.10 }),
    N('line', 3, 220, 'Титановий трос', 'Titanium cable',  'Більше часу на бій: +15%', 'More fight time: +15%', { time: 0.15 }),
    N('line', 4, 520, 'Світлова нитка', 'Light thread',    'Більше часу на бій: +15%', 'More fight time: +15%', { time: 0.15 }),

    N('bait', 1, 40,  'Черв’як',        'Worm',            'Рідкісніша риба: +30%', 'Rarer fish: +30%', { rare: 0.3 }),
    N('bait', 2, 110, 'Свіжа наживка',  'Fresh bait',      'Швидший поклів: -0.4 с', 'Faster bites: -0.4 s', { wait: -400 }),
    N('bait', 3, 280, 'Світна принада', 'Glow lure',       'Рідкісніша риба: +50%', 'Rarer fish: +50%', { rare: 0.5 }),
    N('bait', 4, 520, 'Нічна принада',  'Night lure',      'Нічна риба частіша ×2, поклів -0.3 с', 'Night fish 2× more likely, bites -0.3 s', { nightFish: 1, wait: -300 }),

    N('boat', 1, 60,  'Міцний корпус',  'Sturdy hull',     'Монет за рибу: +15%', 'Coins per fish: +15%', { coins: 0.15 }),
    N('boat', 2, 150, 'Ліхтар',         'Lantern',         'Вночі на 40% світліше', 'Nights are 40% brighter', { night: 0.4 }),
    N('boat', 3, 400, 'Мотор',          'Motor',           'Монети +20%, поклів -0.3 с', 'Coins +20%, bites -0.3 s', { coins: 0.2, wait: -300 }),
    N('boat', 4, 800, 'Прапор капітана', 'Captain flag',   'Монет за рибу: +25%', 'Coins per fish: +25%', { coins: 0.25 }),

    N('skill', 1, 50,  'Міцна хватка',  'Firm grip',       '20% шанс, що тап рахується двічі', '20% chance a tap counts twice', { doubleTap: 0.2 }),
    N('skill', 2, 160, 'Залізна хватка', 'Iron grip',      'Ще +20% до подвійного тапу', 'Another +20% double-tap chance', { doubleTap: 0.2 }),
    N('skill', 3, 350, 'Нюх на скарби', 'Treasure sense',  '12% шанс скарбу (+100% монет)', '12% chance of treasure (+100% coins)', { treasure: 0.12 }),
    N('skill', 4, 700, 'Везунчик',      'Lucky charm',     'Рідкісніша риба +40%, скарби +8%', 'Rarer fish +40%, treasure +8%', { rare: 0.4, treasure: 0.08 }),
  ],
};

// ==== ЗБЕРЕЖЕННЯ: 3 слоти ====
const Save = {
  key: 'pixel_fishing_v2',
  lang: 'uk',
  slots: [null, null, null],
  cur: -1,
  data: null, // дані поточного слота
  blank() { return { coins: 0, total: 0, minutes: CONFIG.startHour * 60, owned: {}, index: {}, created: Date.now() }; },
  load() {
    try {
      const o = JSON.parse(localStorage.getItem(this.key) || '{}');
      this.lang = o.lang || 'uk';
      if (Array.isArray(o.slots)) this.slots = [0, 1, 2].map(i => o.slots[i] ? Object.assign(this.blank(), o.slots[i]) : null);
    } catch (e) {}
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify({ lang: this.lang, slots: this.slots })); } catch (e) {} },
  select(i) { if (!this.slots[i]) this.slots[i] = this.blank(); this.cur = i; this.data = this.slots[i]; this.save(); },
  remove(i) { this.slots[i] = null; if (this.cur === i) { this.cur = -1; this.data = null; } this.save(); },
};
Save.load();

// ==== Ефекти з усіх куплених вузлів ====
const Stats = {
  mods() {
    const m = { clicks: 0, time: 0, wait: 0, rare: 0, coins: 0, doubleTap: 0, treasure: 0, night: 0, nightFish: 0 };
    const o = Save.data ? Save.data.owned : {};
    for (const n of CONFIG.tree) if (o[n.id]) for (const k in n.effect) m[k] += n.effect[k];
    return m;
  },
  tier(branch) {
    const o = Save.data ? Save.data.owned : {};
    return CONFIG.tree.filter(n => n.branch === branch && o[n.id]).length;
  },
  clicks: (f, m) => Math.max(3, Math.round(f.clicks * (1 + m.clicks))),
  time:   (f, m) => Math.round(f.time * (1 + m.time)),
  wait:   m => Math.max(800, CONFIG.waitDuration + m.wait),
};
