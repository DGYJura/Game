// ==== НАЛАШТУВАННЯ ГРИ ====
// Гілки дерева прокачки: row — рядок, icon — піктограма, color — колір вузлів
const RARITY = {
  common:    { color: '#9aa7b5' },
  uncommon:  { color: '#5fd068' },
  rare:      { color: '#4aa3ff' },
  epic:      { color: '#b36bff' },
  legendary: { color: '#ffb020' },
};
// tab: 'coins' — дерево за монети, 'level' — дерево за очки рівня
const BR = {
  rod:   { tab: 'coins', row: 0, icon: 'rod',   color: '#d2a65a' },
  line:  { tab: 'coins', row: 1, icon: 'spool', color: '#7fd1a0' },
  bait:  { tab: 'coins', row: 2, icon: 'hook',  color: '#f08a5d' },
  boat:  { tab: 'coins', row: 3, icon: 'boat',  color: '#6fb4e8' },
  skill: { tab: 'coins', row: 4, icon: 'star',  color: '#d98ae8' },
  xp:       { tab: 'level', row: 0, icon: 'book', color: '#7fc4ff' },
  merch:    { tab: 'level', row: 1, icon: 'coin', color: '#ffd54f' },
  instinct: { tab: 'level', row: 2, icon: 'eye',  color: '#ff8fb0' },
};
// ефекти: clicks, time, wait(мс), rare, coins, doubleTap, treasure, night, nightFish, xp
function N(branch, tier, cost, nu, ne, du, de, effect) {
  const b = BR[branch];
  return {
    id: branch + tier, branch, tab: b.tab, cur: b.tab === 'level' ? 'sp' : 'coins',
    tier, col: tier, row: b.row, icon: b.icon, color: b.color, cost,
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
    { id: 'crucian',  rarity: 'common',    name: { uk: 'Карась', en: 'Crucian' }, color: '#e8b53a', sprite: 'round', clicks: 8,  time: 2500, points: 10,  xp: 6,   weight: 40,
      desc: { uk: 'Невибагливий мешканець ставків. Клює майже на все.', en: 'A humble pond dweller. Bites on almost anything.' } },
    { id: 'roach',    rarity: 'common',    name: { uk: 'Плотва', en: 'Roach' }, color: '#b0bec5', sprite: 'round', clicks: 7,  time: 2500, points: 8,   xp: 5,   weight: 30,
      desc: { uk: 'Зграйна рибка зі сріблястою лускою. Швидка, але слабка.', en: 'A silvery schooling fish. Quick but weak.' } },
    { id: 'bream',    rarity: 'common',    name: { uk: 'Лящ', en: 'Bream' }, color: '#c7b27a', sprite: 'fat',   clicks: 10, time: 2600, points: 18,  xp: 9,   weight: 26,
      desc: { uk: 'Любить мул і тихі затоки. Плоский і важкий.', en: 'Loves muddy, quiet bays. Flat and heavy.' } },
    { id: 'perch',    rarity: 'uncommon',  name: { uk: 'Окунь', en: 'Perch' }, color: '#3d7eb8', sprite: 'round', clicks: 12, time: 2500, points: 25,  xp: 12,  weight: 22,
      desc: { uk: 'Смугастий хижак. Охоче нападає на блешню.', en: 'A striped predator that readily strikes lures.' } },
    { id: 'carp',     rarity: 'uncommon',  name: { uk: 'Короп', en: 'Carp' }, color: '#c0792e', sprite: 'fat',   clicks: 14, time: 2800, points: 40,  xp: 18,  weight: 14,
      desc: { uk: 'Сильний і обережний. Довго опирається вудці.', en: 'Strong and wary. Fights the rod for a long time.' } },
    { id: 'pike',     rarity: 'rare',      name: { uk: 'Щука', en: 'Pike' }, color: '#6b8e23', sprite: 'long',  clicks: 16, time: 3000, points: 50,  xp: 24,  weight: 10,
      desc: { uk: 'Підступний зубастий хижак. Засідає в очереті.', en: 'A cunning, toothy ambusher lurking in the reeds.' } },
    { id: 'eel',      rarity: 'rare',      name: { uk: 'Вугор', en: 'Eel' }, color: '#5a6b3a', sprite: 'long',  clicks: 18, time: 2800, points: 70,  xp: 30,  weight: 6, when: 'night',
      desc: { uk: 'Слизький нічний мисливець. Виривається з рук.', en: 'A slippery night hunter that wriggles free.' } },
    { id: 'catfish',  rarity: 'epic',      name: { uk: 'Сом', en: 'Catfish' }, color: '#7a6a8c', sprite: 'fat',   clicks: 20, time: 3200, points: 90,  xp: 40,  weight: 5, when: 'night',
      desc: { uk: 'Велетень глибини. Виходить на полювання вночі.', en: 'A giant of the deep that hunts at night.' } },
    { id: 'sturgeon', rarity: 'epic',      name: { uk: 'Осетр', en: 'Sturgeon' }, color: '#8fa3ad', sprite: 'long',  clicks: 24, time: 3500, points: 150, xp: 60,  weight: 3,
      desc: { uk: 'Прадавня риба-велетень. Живе десятки років.', en: 'An ancient giant fish that lives for decades.' } },
    { id: 'golden',   rarity: 'legendary', name: { uk: 'Золота рибка', en: 'Golden fish' }, color: '#ffd700', sprite: 'round', clicks: 18, time: 2000, points: 300, xp: 120, weight: 1, when: 'day',
      desc: { uk: 'Легенда озера. Показується лише вдень.', en: 'A lake legend. Shows up only by day.' } },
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

    // --- Дерево рівнів (за очки рівня) ---
    N('xp', 1, 1, 'Допитливий', 'Curious', 'Досвід: +15%', 'XP: +15%', { xp: 0.15 }),
    N('xp', 2, 1, 'Знавець', 'Connoisseur', 'Досвід: +20%', 'XP: +20%', { xp: 0.20 }),
    N('xp', 3, 2, 'Експерт', 'Expert', 'Досвід: +25%', 'XP: +25%', { xp: 0.25 }),
    N('xp', 4, 3, 'Мудрець', 'Sage', 'Досвід: +40%', 'XP: +40%', { xp: 0.40 }),
    N('merch', 1, 1, 'Торговець', 'Trader', 'Монети: +8%', 'Coins: +8%', { coins: 0.08 }),
    N('merch', 2, 1, 'Ринок', 'Market', 'Монети: +10%', 'Coins: +10%', { coins: 0.10 }),
    N('merch', 3, 2, 'Купець', 'Merchant', 'Монети: +12%', 'Coins: +12%', { coins: 0.12 }),
    N('merch', 4, 3, 'Магнат', 'Tycoon', 'Монети: +20%', 'Coins: +20%', { coins: 0.20 }),
    N('instinct', 1, 1, 'Чуття', 'Sense', 'Швидший поклів: -0.3 с', 'Faster bites: -0.3 s', { wait: -300 }),
    N('instinct', 2, 1, 'Реакція', 'Reflex', 'Більше часу на бій: +10%', 'More fight time: +10%', { time: 0.10 }),
    N('instinct', 3, 2, 'Інтуїція', 'Intuition', 'Рідкісніша риба +30%, подвійний тап +10%', 'Rarer fish +30%, double tap +10%', { rare: 0.3, doubleTap: 0.1 }),
    N('instinct', 4, 3, 'Шосте чуття', 'Sixth sense', 'Рідкісніша риба +50%, тапів -10%', 'Rarer fish +50%, taps -10%', { rare: 0.5, clicks: -0.1 }),
  ],
};

// ==== ЗБЕРЕЖЕННЯ: 3 слоти ====
const Save = {
  key: 'pixel_fishing_v2',
  lang: 'uk',
  slots: [null, null, null],
  cur: -1,
  data: null, // дані поточного слота
  blank() { return { coins: 0, total: 0, level: 1, xp: 0, sp: 0, minutes: CONFIG.startHour * 60, owned: {}, index: {}, created: Date.now() }; },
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
    const m = { xp: 0, clicks: 0, time: 0, wait: 0, rare: 0, coins: 0, doubleTap: 0, treasure: 0, night: 0, nightFish: 0 };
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

// ==== РІВНІ: досвід за рибу, 1 очко за рівень ====
const Level = {
  max: 30,
  need: l => Math.round(30 + 14 * (l - 1) + 1.2 * (l - 1) * (l - 1)),
  add(amount) {
    const d = Save.data;
    let ups = 0;
    if (d.level >= this.max) return 0;
    d.xp += amount;
    while (d.level < this.max && d.xp >= this.need(d.level)) { d.xp -= this.need(d.level); d.level++; d.sp++; ups++; }
    if (d.level >= this.max) d.xp = 0;
    return ups;
  },
  pct: d => d.level >= Level.max ? 100 : d.xp / Level.need(d.level) * 100,
};
