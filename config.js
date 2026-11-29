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
  // ШВИДКІСТЬ ЧАСУ: скільки ігрових хвилин минає за 1 реальну секунду.
  // 3 → ігрова доба триває 8 реальних хвилин (було 0.5 → 48 хвилин).
  gameMinutesPerRealSecond: 3,
  startHour: 6,
  castDuration: 400,
  waitDuration: 3000,
  resultDuration: 800,

  // Риби. Де і з яким шансом ловиться — у списку морів (seas[].fish).
  // when — 'night' / 'day'
  fishTypes: [
    // ---- Затока ----
    { id: 'ruff',     rarity: 'common',    name: { uk: 'Йорж', en: 'Ruffe', ru: 'Ёрш' }, color: '#8d7b4a', sprite: 'round', clicks: 6,  time: 2400, points: 7,   xp: 4,
      desc: { uk: 'Колючий малюк з великою головою. Тримається біля дна.', en: 'A spiny little fish with a big head. Stays near the bottom.', ru: 'Колючий малыш с большой головой. Держится у дна.' } },
    { id: 'crucian',  rarity: 'common',    name: { uk: 'Карась', en: 'Crucian', ru: 'Карась' }, color: '#e8b53a', sprite: 'round', clicks: 8,  time: 2500, points: 10,  xp: 6,
      desc: { uk: 'Невибагливий мешканець ставків. Клює майже на все.', en: 'A humble pond dweller. Bites on almost anything.', ru: 'Неприхотливый обитатель прудов. Клюёт почти на всё.' } },
    { id: 'roach',    rarity: 'common',    name: { uk: 'Плотва', en: 'Roach', ru: 'Плотва' }, color: '#b0bec5', sprite: 'round', clicks: 7,  time: 2500, points: 8,   xp: 5,
      desc: { uk: 'Зграйна рибка зі сріблястою лускою. Швидка, але слабка.', en: 'A silvery schooling fish. Quick but weak.', ru: 'Стайная рыбка с серебристой чешуёй. Быстрая, но слабая.' } },
    { id: 'bream',    rarity: 'common',    name: { uk: 'Лящ', en: 'Bream', ru: 'Лещ' }, color: '#c7b27a', sprite: 'fat',   clicks: 10, time: 2600, points: 18,  xp: 9,
      desc: { uk: 'Любить мул і тихі затоки. Плоский і важкий.', en: 'Loves muddy, quiet bays. Flat and heavy.', ru: 'Любит ил и тихие заводи. Плоский и тяжёлый.' } },
    { id: 'perch',    rarity: 'uncommon',  name: { uk: 'Окунь', en: 'Perch', ru: 'Окунь' }, color: '#3d7eb8', sprite: 'round', clicks: 12, time: 2500, points: 25,  xp: 12,
      desc: { uk: 'Смугастий хижак. Охоче нападає на блешню.', en: 'A striped predator that readily strikes lures.', ru: 'Полосатый хищник. Охотно бросается на блесну.' } },
    { id: 'tench',    rarity: 'uncommon',  name: { uk: 'Лин', en: 'Tench', ru: 'Линь' }, color: '#4f7a4a', sprite: 'fat',   clicks: 13, time: 2700, points: 35,  xp: 15,
      desc: { uk: 'Зелений любитель заростей. Повільний, але вперто опирається.', en: 'A green lover of weeds. Slow but stubborn.', ru: 'Зелёный любитель зарослей. Медленный, но упрямо сопротивляется.' } },
    { id: 'carp',     rarity: 'uncommon',  name: { uk: 'Короп', en: 'Carp', ru: 'Карп' }, color: '#c0792e', sprite: 'fat',   clicks: 14, time: 2800, points: 40,  xp: 18,
      desc: { uk: 'Сильний і обережний. Довго опирається вудці.', en: 'Strong and wary. Fights the rod for a long time.', ru: 'Сильный и осторожный. Долго сопротивляется удочке.' } },
    { id: 'pike',     rarity: 'rare',      name: { uk: 'Щука', en: 'Pike', ru: 'Щука' }, color: '#6b8e23', sprite: 'long',  clicks: 16, time: 3000, points: 50,  xp: 24,
      desc: { uk: 'Підступний зубастий хижак. Засідає в очереті.', en: 'A cunning, toothy ambusher lurking in the reeds.', ru: 'Коварный зубастый хищник. Устраивает засады в камышах.' } },
    { id: 'eel',      rarity: 'rare',      name: { uk: 'Вугор', en: 'Eel', ru: 'Угорь' }, color: '#5a6b3a', sprite: 'long',  clicks: 18, time: 2800, points: 70,  xp: 30, when: 'night',
      desc: { uk: 'Слизький нічний мисливець. Виривається з рук.', en: 'A slippery night hunter that wriggles free.', ru: 'Скользкий ночной охотник. Вырывается из рук.' } },
    { id: 'catfish',  rarity: 'epic',      name: { uk: 'Сом', en: 'Catfish', ru: 'Сом' }, color: '#7a6a8c', sprite: 'fat',   clicks: 20, time: 3200, points: 90,  xp: 40, when: 'night',
      desc: { uk: 'Велетень глибини. Виходить на полювання вночі.', en: 'A giant of the deep that hunts at night.', ru: 'Великан глубины. Выходит на охоту ночью.' } },
    { id: 'sturgeon', rarity: 'epic',      name: { uk: 'Осетр', en: 'Sturgeon', ru: 'Осётр' }, color: '#8fa3ad', sprite: 'long',  clicks: 24, time: 3500, points: 150, xp: 60,
      desc: { uk: 'Прадавня риба-велетень. Живе десятки років.', en: 'An ancient giant fish that lives for decades.', ru: 'Древняя рыба-великан. Живёт десятки лет.' } },
    { id: 'golden',   rarity: 'legendary', name: { uk: 'Золота рибка', en: 'Golden fish', ru: 'Золотая рыбка' }, color: '#ffd700', sprite: 'round', clicks: 18, time: 2000, points: 300, xp: 120, when: 'day',
      desc: { uk: 'Легенда озера. Показується лише вдень.', en: 'A lake legend. Shows up only by day.', ru: 'Легенда озера. Появляется только днём.' } },

    // ---- Відкрите море ----
    { id: 'sardine',  rarity: 'common',    name: { uk: 'Сардина', en: 'Sardine', ru: 'Сардина' }, color: '#9fb8d0', sprite: 'round', clicks: 6,  time: 2200, points: 12,  xp: 7,
      desc: { uk: 'Дрібна морська рибка. Плаває величезними зграями.', en: 'A small sea fish that swims in huge schools.', ru: 'Мелкая морская рыбка. Плавает огромными стаями.' } },
    { id: 'mackerel', rarity: 'common',    name: { uk: 'Скумбрія', en: 'Mackerel', ru: 'Скумбрия' }, color: '#3f8f9f', sprite: 'long',  clicks: 9,  time: 2300, points: 22,  xp: 11,
      desc: { uk: 'Швидка смугаста торпеда. Постійно в русі.', en: 'A fast striped torpedo. Always on the move.', ru: 'Быстрая полосатая торпеда. Всегда в движении.' } },
    { id: 'flounder', rarity: 'common',    name: { uk: 'Камбала', en: 'Flounder', ru: 'Камбала' }, color: '#a08b6a', sprite: 'flat',  clicks: 11, time: 2700, points: 30,  xp: 14,
      desc: { uk: 'Плоска, як млинець. Ховається на піщаному дні.', en: 'Flat as a pancake. Hides on the sandy bottom.', ru: 'Плоская, как блин. Прячется на песчаном дне.' } },
    { id: 'seabream', rarity: 'uncommon',  name: { uk: 'Дорада', en: 'Sea bream', ru: 'Дорада' }, color: '#c9c9d6', sprite: 'fat',   clicks: 14, time: 2700, points: 55,  xp: 22,
      desc: { uk: 'Срібляста красуня з золотою смужкою на лобі.', en: 'A silver beauty with a golden stripe on its brow.', ru: 'Серебристая красавица с золотой полоской на лбу.' } },
    { id: 'tuna',     rarity: 'rare',      name: { uk: 'Тунець', en: 'Tuna', ru: 'Тунец' }, color: '#3a5a9a', sprite: 'fat',   clicks: 19, time: 3000, points: 95,  xp: 36,
      desc: { uk: 'Могутній океанський плавець. Б’ється до останнього.', en: 'A mighty ocean swimmer. Fights to the very end.', ru: 'Могучий океанский пловец. Борется до последнего.' } },
    { id: 'marlin',   rarity: 'epic',      name: { uk: 'Марлін', en: 'Marlin', ru: 'Марлин' }, color: '#2f6fb0', sprite: 'long',  clicks: 24, time: 3200, points: 190, xp: 70, when: 'day',
      desc: { uk: 'Королівський мисливець із довгим носом-списом. Тільки вдень.', en: 'A royal hunter with a long spear-like bill. Daytime only.', ru: 'Королевский охотник с длинным носом-копьём. Только днём.' } },
    { id: 'shark',    rarity: 'epic',      name: { uk: 'Акула', en: 'Shark', ru: 'Акула' }, color: '#7d8b99', sprite: 'shark', clicks: 26, time: 3400, points: 240, xp: 85, when: 'night',
      desc: { uk: 'Господар глибин. Виходить на полювання вночі.', en: 'Master of the deep. Hunts at night.', ru: 'Хозяйка глубин. Выходит на охоту ночью.' } },
    { id: 'pearl',    rarity: 'legendary', name: { uk: 'Перлинна рибка', en: 'Pearl fish', ru: 'Жемчужная рыбка' }, color: '#f4e6ff', sprite: 'round', clicks: 20, time: 2000, points: 420, xp: 160,
      desc: { uk: 'Мерехтить, як перлина. Бачили лише одиниці.', en: 'Shimmers like a pearl. Only a few have ever seen it.', ru: 'Мерцает, как жемчужина. Видели лишь единицы.' } },
  ],

  // ==== МОРЯ ====
  // minLevel / price — умови розблокування; rare — бонус до шансу рідкісної риби;
  // coinMul / xpMul — множники нагороди; fish — { id риби: вага (шанс) }.
  // Щоб додати нове море — просто додай ще один об'єкт у цей список.
  seas: [
    {
      id: 'bay', minLevel: 1, price: 0, rare: 0, coinMul: 1, xpMul: 1,
      name: { uk: 'Тиха затока', en: 'Quiet Bay', ru: 'Тихая заводь' },
      desc: { uk: 'Спокійні води для новачків. Багато дрібної риби.', en: 'Calm waters for beginners. Lots of small fish.', ru: 'Спокойные воды для новичков. Много мелкой рыбы.' },
      water: ['#2a80a8', '#237396', '#1d6688', '#185a7a', '#144e6c', '#10425e'],
      fish: { crucian: 40, roach: 30, ruff: 30, bream: 26, perch: 22, tench: 16, carp: 14, pike: 10, eel: 6, catfish: 5, sturgeon: 3, golden: 1 },
    },
    {
      id: 'sea', minLevel: 5, price: 400, rare: 0.5, coinMul: 1.5, xpMul: 1.4,
      name: { uk: 'Відкрите море', en: 'Open Sea', ru: 'Открытое море' },
      desc: { uk: 'Глибокі хвилі й велика здобич. Рідкісна риба трапляється частіше.', en: 'Deep waves and big catches. Rare fish bite more often.', ru: 'Глубокие волны и крупная добыча. Редкая рыба попадается чаще.' },
      water: ['#2f8fd0', '#2a80c0', '#2370ac', '#1d6098', '#175084', '#124170'],
      fish: { sardine: 34, mackerel: 30, flounder: 24, seabream: 18, tuna: 12, sturgeon: 6, marlin: 6, shark: 5, pearl: 2 },
    },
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

// ---- Російські назви вузлів дерева ----
const RU_TREE = {
  rod1: ['Бамбуковая удочка', 'Меньше тапов: -10%'],
  rod2: ['Стекловолокно', 'Меньше тапов: -10%'],
  rod3: ['Карбоновая удочка', 'Меньше тапов: -12%'],
  rod4: ['Золотая удочка', 'Меньше тапов: -15%'],
  line1: ['Прочная леска', 'Больше времени на бой: +10%'],
  line2: ['Плетёный шнур', 'Больше времени на бой: +10%'],
  line3: ['Титановый трос', 'Больше времени на бой: +15%'],
  line4: ['Световая нить', 'Больше времени на бой: +15%'],
  bait1: ['Червяк', 'Более редкая рыба: +30%'],
  bait2: ['Свежая наживка', 'Быстрее поклёвка: -0.4 с'],
  bait3: ['Светящаяся приманка', 'Более редкая рыба: +50%'],
  bait4: ['Ночная приманка', 'Ночная рыба чаще ×2, поклёвка -0.3 с'],
  boat1: ['Прочный корпус', 'Монет за рыбу: +15%'],
  boat2: ['Фонарь', 'Ночью на 40% светлее'],
  boat3: ['Мотор', 'Монеты +20%, поклёвка -0.3 с'],
  boat4: ['Флаг капитана', 'Монет за рыбу: +25%'],
  skill1: ['Крепкая хватка', '20% шанс, что тап засчитается дважды'],
  skill2: ['Железная хватка', 'Ещё +20% к двойному тапу'],
  skill3: ['Нюх на сокровища', '12% шанс клада (+100% монет)'],
  skill4: ['Везунчик', 'Более редкая рыба +40%, клады +8%'],
  xp1: ['Любознательный', 'Опыт: +15%'],
  xp2: ['Знаток', 'Опыт: +20%'],
  xp3: ['Эксперт', 'Опыт: +25%'],
  xp4: ['Мудрец', 'Опыт: +40%'],
  merch1: ['Торговец', 'Монеты: +8%'],
  merch2: ['Рынок', 'Монеты: +10%'],
  merch3: ['Купец', 'Монеты: +12%'],
  merch4: ['Магнат', 'Монеты: +20%'],
  instinct1: ['Чутьё', 'Быстрее поклёвка: -0.3 с'],
  instinct2: ['Реакция', 'Больше времени на бой: +10%'],
  instinct3: ['Интуиция', 'Более редкая рыба +30%, двойной тап +10%'],
  instinct4: ['Шестое чувство', 'Более редкая рыба +50%, тапов -10%'],
};
CONFIG.tree.forEach(n => { const r = RU_TREE[n.id]; if (r) { n.name.ru = r[0]; n.desc.ru = r[1]; } });

const fishById = id => CONFIG.fishTypes.find(f => f.id === id);
const seaById = id => CONFIG.seas.find(s => s.id === id) || CONFIG.seas[0];

// ==== ЗБЕРЕЖЕННЯ: 3 слоти ====
const Save = {
  key: 'pixel_fishing_v2',
  lang: 'uk',
  slots: [null, null, null],
  cur: -1,
  data: null, // дані поточного слота
  blank() { return { coins: 0, total: 0, level: 1, xp: 0, sp: 0, minutes: CONFIG.startHour * 60, owned: {}, index: {}, sea: 'bay', seas: { bay: true }, created: Date.now() }; },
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
