// ==== НАЛАШТУВАННЯ ГРИ ====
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
  auto:   { tab: 'coins', row: 5, icon: 'bolt',  color: '#ffe14a' },
  net:    { tab: 'coins', row: 6, icon: 'net',   color: '#8fd3ff' },
  tempo:  { tab: 'level', row: 3, icon: 'clock', color: '#9be7a0' },
  luck:   { tab: 'level', row: 4, icon: 'gem',   color: '#ff9ef0' },
};

// ---- Опис вузла генерується з його ефектів (uk / en / ru) ----
// Ефекти: clicks, time, wait(мс), rare, coins, xp, doubleTap, treasure, doubleCatch,
//         night, nightFish, autoTap, eventFish, streak (+ streakCap)
const _p = v => Math.round(Math.abs(v) * 100);
const _s = v => +(Math.abs(v) / 1000).toFixed(2);
const _D = {
  clicks:      { uk: v => `Менше тапів: -${_p(v)}%`, en: v => `Fewer taps: -${_p(v)}%`, ru: v => `Меньше тапов: -${_p(v)}%` },
  time:        { uk: v => `Більше часу на бій: +${_p(v)}%`, en: v => `More fight time: +${_p(v)}%`, ru: v => `Больше времени на бой: +${_p(v)}%` },
  wait:        { uk: v => `Швидший поклів: -${_s(v)} с`, en: v => `Faster bites: -${_s(v)} s`, ru: v => `Быстрее поклёвка: -${_s(v)} с` },
  rare:        { uk: v => `Рідкісніша риба: +${_p(v)}%`, en: v => `Rarer fish: +${_p(v)}%`, ru: v => `Более редкая рыба: +${_p(v)}%` },
  coins:       { uk: v => `Монети: +${_p(v)}%`, en: v => `Coins: +${_p(v)}%`, ru: v => `Монеты: +${_p(v)}%` },
  xp:          { uk: v => `Досвід: +${_p(v)}%`, en: v => `XP: +${_p(v)}%`, ru: v => `Опыт: +${_p(v)}%` },
  doubleTap:   { uk: v => `Подвійний тап: +${_p(v)}%`, en: v => `Double tap: +${_p(v)}%`, ru: v => `Двойной тап: +${_p(v)}%` },
  treasure:    { uk: v => `Шанс скарбу: +${_p(v)}%`, en: v => `Treasure chance: +${_p(v)}%`, ru: v => `Шанс клада: +${_p(v)}%` },
  doubleCatch: { uk: v => `Подвійна нагорода: +${_p(v)}%`, en: v => `Double reward: +${_p(v)}%`, ru: v => `Двойная награда: +${_p(v)}%` },
  night:       { uk: v => `Вночі світліше: +${_p(v)}%`, en: v => `Brighter nights: +${_p(v)}%`, ru: v => `Ночью светлее: +${_p(v)}%` },
  nightFish:   { uk: v => `Нічна риба частіша: +${_p(v)}%`, en: v => `Night fish more likely: +${_p(v)}%`, ru: v => `Ночная рыба чаще: +${_p(v)}%` },
  autoTap:     { uk: v => `Автотап: +${v.toFixed(1)} тап/с`, en: v => `Auto-tap: +${v.toFixed(1)} taps/s`, ru: v => `Автотап: +${v.toFixed(1)} тап/с` },
  eventFish:   { uk: v => `Шанс риби подій: +${_p(v)}%`, en: v => `Event fish chance: +${_p(v)}%`, ru: v => `Шанс рыбы событий: +${_p(v)}%` },
  streak: {
    uk: (v, e) => `Серія: +${+(v * 100).toFixed(1)}% монет за улов, макс +${_p(e.streakCap)}%`,
    en: (v, e) => `Streak: +${+(v * 100).toFixed(1)}% coins per catch, max +${_p(e.streakCap)}%`,
    ru: (v, e) => `Серия: +${+(v * 100).toFixed(1)}% монет за улов, макс +${_p(e.streakCap)}%`,
  },
};
function describeEffect(e) {
  const o = {};
  ['uk', 'en', 'ru'].forEach(l => {
    const parts = [];
    for (const k in e) { if (k !== 'streakCap' && _D[k]) parts.push(_D[k][l](e[k], e)); }
    o[l] = parts.join(', ');
  });
  return o;
}

// N(гілка, рівень, ціна, назва uk, назва en, ефект)
// (старий формат з описами N(..., du, de, ефект) теж працює — описи ігноруються)
function N(branch, tier, cost, nu, ne, ...rest) {
  const effect = rest.length >= 3 ? rest[2] : rest[0];
  const b = BR[branch];
  return {
    id: branch + tier, branch, tab: b.tab, cur: b.tab === 'level' ? 'sp' : 'coins',
    tier, col: tier, row: b.row, icon: b.icon, color: b.color, cost,
    requires: [tier > 1 ? branch + (tier - 1) : 'root'],
    name: { uk: nu, en: ne }, desc: describeEffect(effect), effect,
  };
}

const CONFIG = {
  // ШВИДКІСТЬ ЧАСУ: скільки ігрових хвилин минає за 1 реальну секунду.
  gameMinutesPerRealSecond: 3,
  startHour: 6,
  castDuration: 400,
  waitDuration: 3000,
  resultDuration: 800,

  // Риби. Де і з яким шансом ловиться — у списку морів (seas[].fish).
  // when — 'night' / 'day'
  fishTypes: [
    // ================= ЗАТОКА =================
    { id: 'ruff',     rarity: 'common',    name: { uk: 'Йорж', en: 'Ruffe', ru: 'Ёрш' }, color: '#8d7b4a', sprite: 'round', clicks: 9,  time: 2400, points: 7,   xp: 4,
      desc: { uk: 'Колючий малюк з великою головою. Тримається біля дна.', en: 'A spiny little fish with a big head. Stays near the bottom.', ru: 'Колючий малыш с большой головой. Держится у дна.' } },
    { id: 'crucian',  rarity: 'common',    name: { uk: 'Карась', en: 'Crucian', ru: 'Карась' }, color: '#e8b53a', sprite: 'round', clicks: 10,  time: 2500, points: 10,  xp: 6,
      desc: { uk: 'Невибагливий мешканець ставків. Клює майже на все.', en: 'A humble pond dweller. Bites on almost anything.', ru: 'Неприхотливый обитатель прудов. Клюёт почти на всё.' } },
    { id: 'roach',    rarity: 'common',    name: { uk: 'Плотва', en: 'Roach', ru: 'Плотва' }, color: '#b0bec5', sprite: 'round', clicks: 8,  time: 2500, points: 8,   xp: 5,
      desc: { uk: 'Зграйна рибка зі сріблястою лускою. Швидка, але слабка.', en: 'A silvery schooling fish. Quick but weak.', ru: 'Стайная рыбка с серебристой чешуёй. Быстрая, но слабая.' } },
    { id: 'bream',    rarity: 'common',    name: { uk: 'Лящ', en: 'Bream', ru: 'Лещ' }, color: '#c7b27a', sprite: 'fat',   clicks: 14, time: 2600, points: 18,  xp: 9,
      desc: { uk: 'Любить мул і тихі затоки. Плоский і важкий.', en: 'Loves muddy, quiet bays. Flat and heavy.', ru: 'Любит ил и тихие заводи. Плоский и тяжёлый.' } },
    { id: 'perch',    rarity: 'uncommon',  name: { uk: 'Окунь', en: 'Perch', ru: 'Окунь' }, color: '#3d7eb8', sprite: 'round', clicks: 15, time: 2500, points: 25,  xp: 12,
      desc: { uk: 'Смугастий хижак. Охоче нападає на блешню.', en: 'A striped predator that readily strikes lures.', ru: 'Полосатый хищник. Охотно бросается на блесну.' } },
    { id: 'tench',    rarity: 'uncommon',  name: { uk: 'Лин', en: 'Tench', ru: 'Линь' }, color: '#4f7a4a', sprite: 'fat',   clicks: 16, time: 2700, points: 35,  xp: 15,
      desc: { uk: 'Зелений любитель заростей. Повільний, але вперто опирається.', en: 'A green lover of weeds. Slow but stubborn.', ru: 'Зелёный любитель зарослей. Медленный, но упрямо сопротивляется.' } },
    { id: 'carp',     rarity: 'uncommon',  name: { uk: 'Короп', en: 'Carp', ru: 'Карп' }, color: '#c0792e', sprite: 'fat',   clicks: 18, time: 2800, points: 40,  xp: 18,
      desc: { uk: 'Сильний і обережний. Довго опирається вудці.', en: 'Strong and wary. Fights the rod for a long time.', ru: 'Сильный и осторожный. Долго сопротивляется удочке.' } },
    { id: 'pike',     rarity: 'rare',      name: { uk: 'Щука', en: 'Pike', ru: 'Щука' }, color: '#6b8e23', sprite: 'long',  clicks: 18, time: 3000, points: 50,  xp: 24,
      desc: { uk: 'Підступний зубастий хижак. Засідає в очереті.', en: 'A cunning, toothy ambusher lurking in the reeds.', ru: 'Коварный зубастый хищник. Устраивает засады в камышах.' } },
    { id: 'eel',      rarity: 'rare',      name: { uk: 'Вугор', en: 'Eel', ru: 'Угорь' }, color: '#5a6b3a', sprite: 'long',  clicks: 22, time: 2800, points: 70,  xp: 30, when: 'night',
      desc: { uk: 'Слизький нічний мисливець. Виривається з рук.', en: 'A slippery night hunter that wriggles free.', ru: 'Скользкий ночной охотник. Вырывается из рук.' } },
    { id: 'catfish',  rarity: 'epic',      name: { uk: 'Сом', en: 'Catfish', ru: 'Сом' }, color: '#7a6a8c', sprite: 'fat',   clicks: 28, time: 3200, points: 90,  xp: 40, when: 'night',
      desc: { uk: 'Велетень глибини. Виходить на полювання вночі.', en: 'A giant of the deep that hunts at night.', ru: 'Великан глубины. Выходит на охоту ночью.' } },
    { id: 'sturgeon', rarity: 'epic',      name: { uk: 'Осетр', en: 'Sturgeon', ru: 'Осётр' }, color: '#8fa3ad', sprite: 'long',  clicks: 33, time: 3500, points: 150, xp: 60,
      desc: { uk: 'Прадавня риба-велетень. Живе десятки років.', en: 'An ancient giant fish that lives for decades.', ru: 'Древняя рыба-великан. Живёт десятки лет.' } },
    { id: 'golden',   rarity: 'legendary', name: { uk: 'Золота рибка', en: 'Golden fish', ru: 'Золотая рыбка' }, color: '#ffd700', sprite: 'round', clicks: 48, time: 2000, points: 300, xp: 120, when: 'day',
      desc: { uk: 'Легенда озера. Показується лише вдень.', en: 'A lake legend. Shows up only by day.', ru: 'Легенда озера. Появляется только днём.' } },

    // ================= ВІДКРИТЕ МОРЕ =================
    { id: 'sardine',  rarity: 'common',    name: { uk: 'Сардина', en: 'Sardine', ru: 'Сардина' }, color: '#9fb8d0', sprite: 'round', clicks: 11,  time: 2200, points: 12,  xp: 7,
      desc: { uk: 'Дрібна морська рибка. Плаває величезними зграями.', en: 'A small sea fish that swims in huge schools.', ru: 'Мелкая морская рыбка. Плавает огромными стаями.' } },
    { id: 'mackerel', rarity: 'common',    name: { uk: 'Скумбрія', en: 'Mackerel', ru: 'Скумбрия' }, color: '#3f8f9f', sprite: 'long',  clicks: 11,  time: 2300, points: 22,  xp: 11,
      desc: { uk: 'Швидка смугаста торпеда. Постійно в русі.', en: 'A fast striped torpedo. Always on the move.', ru: 'Быстрая полосатая торпеда. Всегда в движении.' } },
    { id: 'flounder', rarity: 'common',    name: { uk: 'Камбала', en: 'Flounder', ru: 'Камбала' }, color: '#a08b6a', sprite: 'flat',  clicks: 13, time: 2700, points: 30,  xp: 14,
      desc: { uk: 'Плоска, як млинець. Ховається на піщаному дні.', en: 'Flat as a pancake. Hides on the sandy bottom.', ru: 'Плоская, как блин. Прячется на песчаном дне.' } },
    { id: 'seabream', rarity: 'uncommon',  name: { uk: 'Дорада', en: 'Sea bream', ru: 'Дорада' }, color: '#c9c9d6', sprite: 'fat',   clicks: 14, time: 2700, points: 55,  xp: 22,
      desc: { uk: 'Срібляста красуня з золотою смужкою на лобі.', en: 'A silver beauty with a golden stripe on its brow.', ru: 'Серебристая красавица с золотой полоской на лбу.' } },
    { id: 'tuna',     rarity: 'rare',      name: { uk: 'Тунець', en: 'Tuna', ru: 'Тунец' }, color: '#3a5a9a', sprite: 'fat',   clicks: 19, time: 3000, points: 95,  xp: 36,
      desc: { uk: 'Могутній океанський плавець. Б’ється до останнього.', en: 'A mighty ocean swimmer. Fights to the very end.', ru: 'Могучий океанский пловец. Борется до последнего.' } },
    { id: 'marlin',   rarity: 'epic',      name: { uk: 'Марлін', en: 'Marlin', ru: 'Марлин' }, color: '#2f6fb0', sprite: 'long',  clicks: 27, time: 3200, points: 190, xp: 70, when: 'day',
      desc: { uk: 'Королівський мисливець із довгим носом-списом. Тільки вдень.', en: 'A royal hunter with a long spear-like bill. Daytime only.', ru: 'Королевский охотник с длинным носом-копьём. Только днём.' } },
    { id: 'shark',    rarity: 'epic',      name: { uk: 'Акула', en: 'Shark', ru: 'Акула' }, color: '#7d8b99', sprite: 'shark', clicks: 37, time: 3400, points: 240, xp: 85, when: 'night',
      desc: { uk: 'Господар глибин. Виходить на полювання вночі.', en: 'Master of the deep. Hunts at night.', ru: 'Хозяйка глубин. Выходит на охоту ночью.' } },
    { id: 'pearl',    rarity: 'legendary', name: { uk: 'Перлинна рибка', en: 'Pearl fish', ru: 'Жемчужная рыбка' }, color: '#f4e6ff', sprite: 'round', clicks: 42, time: 2000, points: 375, xp: 140,
      desc: { uk: 'Мерехтить, як перлина. Бачили лише одиниці.', en: 'Shimmers like a pearl. Only a few have ever seen it.', ru: 'Мерцает, как жемчужина. Видели лишь единицы.' } },

    // ================= КОРАЛОВІ РИФИ =================
    { id: 'clownfish', rarity: 'common', name: { uk: 'Риба-клоун', en: 'Clownfish', ru: 'Рыба-клоун' }, color: '#ff7a1a', sprite: 'round', clicks: 12, time: 2300, points: 30, xp: 14,
      desc: { uk: 'Яскрава смугаста красуня з актиній.', en: 'A bright striped beauty of the anemones.', ru: 'Яркая полосатая красавица актиний.' } },
    { id: 'parrotfish', rarity: 'common', name: { uk: 'Риба-папуга', en: 'Parrotfish', ru: 'Рыба-попугай' }, color: '#3fd1b0', sprite: 'fat', clicks: 13, time: 2400, points: 40, xp: 17,
      desc: { uk: 'Гризе корали міцним дзьобом.', en: 'Crunches coral with a strong beak.', ru: 'Грызёт кораллы крепким клювом.' } },
    { id: 'angelfish', rarity: 'uncommon', name: { uk: 'Риба-ангел', en: 'Angelfish', ru: 'Рыба-ангел' }, color: '#ffd83a', sprite: 'flat', clicks: 15, time: 2500, points: 70, xp: 26,
      desc: { uk: 'Граціозна плоска красуня.', en: 'A graceful flat beauty.', ru: 'Грациозная плоская красавица.' } },
    { id: 'lionfish', rarity: 'uncommon', name: { uk: 'Риба-лев', en: 'Lionfish', ru: 'Рыба-лев' }, color: '#c0392b', sprite: 'long', clicks: 16, time: 2600, points: 90, xp: 32,
      desc: { uk: 'Пишна, але отруйна. Не торкайся!', en: 'Showy but venomous. Do not touch!', ru: 'Пышная, но ядовитая. Не трогай!' } },
    { id: 'pufferfish', rarity: 'rare', name: { uk: 'Риба-куля', en: 'Pufferfish', ru: 'Рыба-шар' }, color: '#d9c27a', sprite: 'round', clicks: 18, time: 2800, points: 130, xp: 45,
      desc: { uk: 'Надувається, коли лякається.', en: 'Puffs up when scared.', ru: 'Раздувается, когда пугается.' } },
    { id: 'moray', rarity: 'rare', name: { uk: 'Мурена', en: 'Moray eel', ru: 'Мурена' }, color: '#7a8a3a', sprite: 'long', clicks: 22, time: 2800, points: 170, xp: 55, when: 'night',
      desc: { uk: 'Нічний мисливець із рифових щілин.', en: 'A night hunter from reef crevices.', ru: 'Ночной охотник из рифовых щелей.' } },
    { id: 'seahorse', rarity: 'epic', name: { uk: 'Морський коник', en: 'Seahorse', ru: 'Морской конёк' }, color: '#f2a23a', sprite: 'round', clicks: 26, time: 2600, points: 260, xp: 85, when: 'day',
      desc: { uk: 'Крихітний і дуже рідкісний. Тільки вдень.', en: 'Tiny and very rare. Daytime only.', ru: 'Крошечный и очень редкий. Только днём.' } },
    { id: 'manta', rarity: 'epic', name: { uk: 'Манта', en: 'Manta ray', ru: 'Манта' }, color: '#5a6fa8', sprite: 'ray', clicks: 41, time: 3300, points: 330, xp: 105,
      desc: { uk: 'Велетенський плавучий «килим».', en: 'A giant gliding "carpet".', ru: 'Гигантский парящий «ковёр».' } },
    { id: 'rainbowfish', rarity: 'legendary', name: { uk: 'Райдужна рибка', en: 'Rainbow fish', ru: 'Радужная рыбка' }, color: '#ff8ad8', sprite: 'round', clicks: 50, time: 2000, points: 540, xp: 175,
      desc: { uk: 'Переливається всіма кольорами.', en: 'Shimmers in every colour.', ru: 'Переливается всеми цветами.' } },

    // ================= АРКТИКА =================
    { id: 'herring', rarity: 'common', name: { uk: 'Оселедець', en: 'Herring', ru: 'Сельдь' }, color: '#aebfd0', sprite: 'round', clicks: 14, time: 2300, points: 45, xp: 18,
      desc: { uk: 'Тримається величезними зграями.', en: 'Travels in enormous schools.', ru: 'Держится огромными стаями.' } },
    { id: 'cod', rarity: 'common', name: { uk: 'Тріска', en: 'Cod', ru: 'Треска' }, color: '#b9a98a', sprite: 'fat', clicks: 15, time: 2500, points: 55, xp: 22,
      desc: { uk: 'Холодноводна трудівниця.', en: 'A cold-water workhorse.', ru: 'Холодноводная труженица.' } },
    { id: 'salmon', rarity: 'uncommon', name: { uk: 'Лосось', en: 'Salmon', ru: 'Лосось' }, color: '#e87a62', sprite: 'long', clicks: 15, time: 2600, points: 90, xp: 32,
      desc: { uk: 'Сильний, пливе проти течії.', en: 'Strong, swims against the current.', ru: 'Сильный, плывёт против течения.' } },
    { id: 'halibut', rarity: 'uncommon', name: { uk: 'Палтус', en: 'Halibut', ru: 'Палтус' }, color: '#8a8f7a', sprite: 'flat', clicks: 16, time: 2800, points: 110, xp: 38,
      desc: { uk: 'Плоский велетень холодного дна.', en: 'A flat giant of the cold seabed.', ru: 'Плоский гигант холодного дна.' } },
    { id: 'arcticchar', rarity: 'uncommon', name: { uk: 'Голець', en: 'Arctic char', ru: 'Голец' }, color: '#7fc4d6', sprite: 'round', clicks: 20, time: 2500, points: 100, xp: 36,
      desc: { uk: 'Любить чисту крижану воду.', en: 'Loves pure icy water.', ru: 'Любит чистую ледяную воду.' } },
    { id: 'icefish', rarity: 'rare', name: { uk: 'Крижана риба', en: 'Icefish', ru: 'Ледяная рыба' }, color: '#cfeaff', sprite: 'long', clicks: 24, time: 2800, points: 190, xp: 62, when: 'night',
      desc: { uk: 'Майже прозора. Видно тільки вночі.', en: 'Almost transparent. Seen only at night.', ru: 'Почти прозрачная. Видна только ночью.' } },
    { id: 'icesquid', rarity: 'rare', name: { uk: 'Крижаний кальмар', en: 'Ice squid', ru: 'Ледяной кальмар' }, color: '#7fd1ff', sprite: 'squid', clicks: 28, time: 3000, points: 220, xp: 70, when: 'night',
      desc: { uk: 'Світиться в темній воді.', en: 'Glows in the dark water.', ru: 'Светится в тёмной воде.' } },
    { id: 'narwhal', rarity: 'epic', name: { uk: 'Нарвал', en: 'Narwhal', ru: 'Нарвал' }, color: '#9fb3c8', sprite: 'whale', clicks: 37, time: 3500, points: 365, xp: 120, when: 'day',
      desc: { uk: 'Єдиноріг моря з довгим бивнем.', en: 'The unicorn of the sea with a long tusk.', ru: 'Единорог моря с длинным бивнем.' } },
    { id: 'beluga', rarity: 'epic', name: { uk: 'Білуха', en: 'Beluga', ru: 'Белуха' }, color: '#e8f1f7', sprite: 'whale', clicks: 45, time: 3600, points: 420, xp: 135,
      desc: { uk: 'Біла, усміхнена, співоча.', en: 'White, smiling and singing.', ru: 'Белая, улыбчивая, поющая.' } },
    { id: 'crystal', rarity: 'legendary', name: { uk: 'Крижаний кристал', en: 'Crystal fish', ru: 'Ледяной кристалл' }, color: '#aef3ff', sprite: 'round', clicks: 56, time: 2200, points: 600, xp: 250,
      desc: { uk: 'Риба з чистого льоду.', en: 'A fish made of pure ice.', ru: 'Рыба из чистого льда.' } },

    // ================= БЕЗОДНЯ =================
    { id: 'lantern', rarity: 'common', name: { uk: 'Ліхтарна рибка', en: 'Lanternfish', ru: 'Рыба-фонарик' }, color: '#4fd6c8', sprite: 'round', clicks: 17, time: 2400, points: 90, xp: 35,
      desc: { uk: 'Світить власними вогниками.', en: 'Glows with its own lights.', ru: 'Светится собственными огоньками.' } },
    { id: 'viperfish', rarity: 'uncommon', name: { uk: 'Риба-гадюка', en: 'Viperfish', ru: 'Рыба-гадюка' }, color: '#5fa8c8', sprite: 'long', clicks: 21, time: 2700, points: 150, xp: 50,
      desc: { uk: 'Величезні зуби не влазять у рот.', en: 'Fangs too big for its mouth.', ru: 'Клыки не помещаются во рту.' } },
    { id: 'gulper', rarity: 'rare', name: { uk: 'Пелікан-вугор', en: 'Gulper eel', ru: 'Угорь-пеликан' }, color: '#5a4a8a', sprite: 'long', clicks: 24, time: 3000, points: 340, xp: 100,
      desc: { uk: 'Рот більший за все тіло.', en: 'A mouth bigger than its body.', ru: 'Рот больше всего тела.' } },
    { id: 'angler', rarity: 'rare', name: { uk: 'Вудильник', en: 'Anglerfish', ru: 'Удильщик' }, color: '#8a5fa8', sprite: 'fat', clicks: 31, time: 3000, points: 280, xp: 85, when: 'night',
      desc: { uk: 'Заманює здобич вогником.', en: 'Lures prey with a little light.', ru: 'Заманивает добычу огоньком.' } },
    { id: 'giantsquid', rarity: 'epic', name: { uk: 'Гігантський кальмар', en: 'Giant squid', ru: 'Гигантский кальмар' }, color: '#c0392b', sprite: 'squid', clicks: 38, time: 3300, points: 520, xp: 150,
      desc: { uk: 'Легенда глибин, майже ніхто не бачив.', en: 'A deep-sea legend, rarely seen.', ru: 'Легенда глубин, почти никто не видел.' } },
    { id: 'oarfish', rarity: 'epic', name: { uk: 'Риба-весло', en: 'Oarfish', ru: 'Рыба-весло' }, color: '#d8d8e8', sprite: 'long', clicks: 48, time: 3500, points: 580, xp: 165, when: 'day',
      desc: { uk: 'Найдовша кісткова риба.', en: 'The longest bony fish.', ru: 'Самая длинная костистая рыба.' } },
    { id: 'deepshark', rarity: 'epic', name: { uk: 'Глибоководна акула', en: 'Deep shark', ru: 'Глубоководная акула' }, color: '#3d4a5a', sprite: 'shark', clicks: 54, time: 3200, points: 545, xp: 150, when: 'night',
      desc: { uk: 'Мовчазний господар темряви.', en: 'Silent lord of the darkness.', ru: 'Молчаливый хозяин тьмы.' } },
    { id: 'megalodon', rarity: 'legendary', name: { uk: 'Мегалодон', en: 'Megalodon', ru: 'Мегалодон' }, color: '#7a8a9a', sprite: 'shark', clicks: 61, time: 3600, points: 875, xp: 310, when: 'night',
      desc: { uk: 'Прадавній гігант. Ніхто не вірить, що він живий.', en: 'An ancient giant. Nobody believes it lives.', ru: 'Древний гигант. Никто не верит, что он жив.' } },
    { id: 'abyssalpearl', rarity: 'legendary', name: { uk: 'Перлина безодні', en: 'Abyssal pearl', ru: 'Жемчужина бездны' }, color: '#7aa8ff', sprite: 'round', clicks: 82, time: 2200, points: 800, xp: 300,
      desc: { uk: 'Мерехтить у вічній темряві.', en: 'Glimmers in eternal darkness.', ru: 'Мерцает в вечной тьме.' } },

    // ================= РИБИ ПОДІЙ =================
    { id: 'moonfish', rarity: 'mythic', name: { uk: 'Місячна рибка', en: 'Moonfish', ru: 'Лунная рыбка' }, color: '#e6ecff', sprite: 'round', clicks: 41, time: 2100, points: 600, xp: 200,
      desc: { uk: 'Подія «Повня». Світиться, як місяць.', en: 'Full Moon event. Glows like the moon.', ru: 'Событие «Полнолуние». Светится как луна.' } },
    { id: 'goldcarp', rarity: 'mythic', name: { uk: 'Золотий короп', en: 'Golden carp', ru: 'Золотой карп' }, color: '#ffcc33', sprite: 'fat', clicks: 46, time: 2400, points: 625, xp: 220,
      desc: { uk: 'Подія «Золота лихоманка».', en: 'Gold Rush event.', ru: 'Событие «Золотая лихорадка».' } },
    { id: 'stormray', rarity: 'mythic', name: { uk: 'Грозовий скат', en: 'Storm ray', ru: 'Грозовой скат' }, color: '#7a6bd0', sprite: 'ray', clicks: 39, time: 3000, points: 600, xp: 250,
      desc: { uk: 'Подія «Шторм». Іскрить блискавками.', en: 'Storm event. Crackles with lightning.', ru: 'Событие «Шторм». Искрит молниями.' } },
    { id: 'cometfish', rarity: 'mythic', name: { uk: 'Комета', en: 'Cometfish', ru: 'Комета' }, color: '#ff9a4d', sprite: 'long', clicks: 58, time: 2400, points: 650, xp: 260,
      desc: { uk: 'Подія «Зорепад». Падає з неба.', en: 'Starfall event. Falls from the sky.', ru: 'Событие «Звездопад». Падает с неба.' } },
    { id: 'bloomfish', rarity: 'mythic', name: { uk: 'Квіткова рибка', en: 'Bloomfish', ru: 'Цветочная рыбка' }, color: '#ff7ad9', sprite: 'round', clicks: 51, time: 2200, points: 720, xp: 210,
      desc: { uk: 'Подія «Цвітіння». Пахне квітами.', en: 'Bloom event. Smells of flowers.', ru: 'Событие «Цветение». Пахнет цветами.' } },
  ],

  // ==== МОРЯ ====
  // rare — додатковий шанс рідкісної риби, coinMul / xpMul — множники нагороди.
  // Риби в глибших морях і так дорожчі, тому множники невеликі.
  seas: [
    {
      id: 'bay', minLevel: 1, price: 0, rare: 0, coinMul: 1, xpMul: 1, wave: 1,
      name: { uk: 'Тиха затока', en: 'Quiet Bay', ru: 'Тихая заводь' },
      desc: { uk: 'Спокійні води для новачків. Багато дрібної риби.', en: 'Calm waters for beginners. Lots of small fish.', ru: 'Спокойные воды для новичков. Много мелкой рыбы.' },
      water: ['#2a80a8', '#237396', '#1d6688', '#185a7a', '#144e6c', '#10425e'],
      fish: { crucian: 40, roach: 30, ruff: 30, bream: 26, perch: 22, tench: 16, carp: 14, pike: 10, eel: 6, catfish: 5, sturgeon: 3, golden: 1 },
    },
    {
      id: 'sea', minLevel: 5, price: 400, rare: 0.2, coinMul: 1.15, xpMul: 1.1, wave: 2.4,
      name: { uk: 'Відкрите море', en: 'Open Sea', ru: 'Открытое море' },
      desc: { uk: 'Глибокі хвилі й велика здобич. Рідкісна риба трапляється частіше.', en: 'Deep waves and big catches. Rare fish bite more often.', ru: 'Глубокие волны и крупная добыча. Редкая рыба попадается чаще.' },
      water: ['#2f8fd0', '#2a80c0', '#2370ac', '#1d6098', '#175084', '#124170'],
      fish: { sardine: 34, mackerel: 30, flounder: 24, seabream: 18, tuna: 12, sturgeon: 6, marlin: 6, shark: 5, pearl: 2 },
    },
  ],

  // ==== ДЕРЕВО ПРОКАЧКИ ====
  // Ціна: монети (вкладка coins) або очки рівня (вкладка level).
  // Описи генеруються самі з ефектів.
  tree: [
    // --- за монети ---
    N('rod', 1, 30,  'Бамбукова вудка', 'Bamboo rod',      { clicks: -0.06 }),
    N('rod', 2, 90,  'Скловолокно',     'Fiberglass rod',  { clicks: -0.06 }),
    N('rod', 3, 240, 'Карбонова вудка', 'Carbon rod',      { clicks: -0.08 }),
    N('rod', 4, 600, 'Золота вудка',    'Golden rod',      { clicks: -0.10 }),

    N('line', 1, 25,  'Міцна волосінь', 'Strong line',     { time: 0.06 }),
    N('line', 2, 80,  'Плетений шнур',  'Braided cord',    { time: 0.06 }),
    N('line', 3, 220, 'Титановий трос', 'Titanium cable',  { time: 0.08 }),
    N('line', 4, 520, 'Світлова нитка', 'Light thread',    { time: 0.10 }),

    N('bait', 1, 40,  'Черв’як',        'Worm',            { rare: 0.20 }),
    N('bait', 2, 110, 'Свіжа наживка',  'Fresh bait',      { wait: -300 }),
    N('bait', 3, 280, 'Світна принада', 'Glow lure',       { rare: 0.30 }),
    N('bait', 4, 520, 'Нічна принада',  'Night lure',      { nightFish: 0.6, wait: -200 }),

    N('boat', 1, 60,  'Міцний корпус',   'Sturdy hull',    { coins: 0.08 }),
    N('boat', 2, 150, 'Ліхтар',          'Lantern',        { night: 0.4 }),
    N('boat', 3, 400, 'Мотор',           'Motor',          { coins: 0.10, wait: -200 }),
    N('boat', 4, 800, 'Прапор капітана', 'Captain flag',   { coins: 0.12 }),

    N('skill', 1, 50,  'Міцна хватка',   'Firm grip',      { doubleTap: 0.15 }),
    N('skill', 2, 160, 'Залізна хватка', 'Iron grip',      { doubleTap: 0.15 }),
    N('skill', 3, 350, 'Нюх на скарби',  'Treasure sense', { treasure: 0.08 }),
    N('skill', 4, 700, 'Везунчик',       'Lucky charm',    { rare: 0.25, treasure: 0.05 }),

    N('auto', 1, 150,  'Таймер',         'Timer',            { autoTap: 0.4 }),
    N('auto', 2, 400,  'Механічна рука', 'Mechanical hand',  { autoTap: 0.4 }),
    N('auto', 3, 850,  'Сервопривід',    'Servo drive',      { autoTap: 0.6 }),
    N('auto', 4, 1500, 'Робо-рибалка',   'Robo-angler',      { autoTap: 0.8 }),

    N('net', 1, 200,  'Сачок',  'Landing net', { doubleCatch: 0.03 }),
    N('net', 2, 500,  'Підсак', 'Dip net',     { doubleCatch: 0.03 }),
    N('net', 3, 1000, 'Сітка',  'Fishing net', { doubleCatch: 0.04 }),
    N('net', 4, 1800, 'Невід',  'Seine net',   { doubleCatch: 0.05 }),

    // --- за очки рівня ---
    N('xp', 1, 1, 'Допитливий', 'Curious',     { xp: 0.10 }),
    N('xp', 2, 1, 'Знавець',    'Connoisseur', { xp: 0.10 }),
    N('xp', 3, 2, 'Експерт',    'Expert',      { xp: 0.15 }),
    N('xp', 4, 3, 'Мудрець',    'Sage',        { xp: 0.25 }),

    N('merch', 1, 1, 'Торговець', 'Trader',   { coins: 0.04 }),
    N('merch', 2, 1, 'Ринок',     'Market',   { coins: 0.05 }),
    N('merch', 3, 2, 'Купець',    'Merchant', { coins: 0.06 }),
    N('merch', 4, 3, 'Магнат',    'Tycoon',   { coins: 0.10 }),

    N('instinct', 1, 1, 'Чуття',       'Sense',       { wait: -200 }),
    N('instinct', 2, 1, 'Реакція',     'Reflex',      { time: 0.06 }),
    N('instinct', 3, 2, 'Інтуїція',    'Intuition',   { rare: 0.20, doubleTap: 0.05 }),
    N('instinct', 4, 3, 'Шосте чуття', 'Sixth sense', { rare: 0.30, clicks: -0.05 }),

    N('tempo', 1, 1, 'Ритм',         'Rhythm',  { autoTap: 0.3 }),
    N('tempo', 2, 1, 'Спритність',   'Agility', { clicks: -0.04 }),
    N('tempo', 3, 2, 'Майстерність', 'Mastery', { autoTap: 0.4, time: 0.06 }),
    N('tempo', 4, 3, 'Віртуоз',      'Virtuoso', { autoTap: 0.6, clicks: -0.05 }),

    N('luck', 1, 1, 'Талісман',      'Talisman',  { treasure: 0.04 }),
    N('luck', 2, 1, 'Фортуна',       'Fortune',   { doubleCatch: 0.03 }),
    N('luck', 3, 2, 'Щасливий день', 'Lucky day', { rare: 0.25, treasure: 0.04 }),
    N('luck', 4, 3, 'Золота зірка',  'Gold star', { doubleCatch: 0.06, coins: 0.06 }),
  ],
};

// ---- Російські назви вузлів (описи генеруються автоматично) ----
const RU_NAMES = {
  rod1: 'Бамбуковая удочка', rod2: 'Стекловолокно', rod3: 'Карбоновая удочка', rod4: 'Золотая удочка',
  line1: 'Прочная леска', line2: 'Плетёный шнур', line3: 'Титановый трос', line4: 'Световая нить',
  bait1: 'Червяк', bait2: 'Свежая наживка', bait3: 'Светящаяся приманка', bait4: 'Ночная приманка',
  boat1: 'Прочный корпус', boat2: 'Фонарь', boat3: 'Мотор', boat4: 'Флаг капитана',
  skill1: 'Крепкая хватка', skill2: 'Железная хватка', skill3: 'Нюх на сокровища', skill4: 'Везунчик',
  xp1: 'Любознательный', xp2: 'Знаток', xp3: 'Эксперт', xp4: 'Мудрец',
  merch1: 'Торговец', merch2: 'Рынок', merch3: 'Купец', merch4: 'Магнат',
  instinct1: 'Чутьё', instinct2: 'Реакция', instinct3: 'Интуиция', instinct4: 'Шестое чувство',
  auto1: 'Таймер', auto2: 'Механическая рука', auto3: 'Серводвигатель', auto4: 'Робо-рыбак',
  net1: 'Подсачек', net2: 'Подсак', net3: 'Сеть', net4: 'Невод',
  tempo1: 'Ритм', tempo2: 'Проворство', tempo3: 'Мастерство', tempo4: 'Виртуоз',
  luck1: 'Талисман', luck2: 'Фортуна', luck3: 'Счастливый день', luck4: 'Золотая звезда',
};
CONFIG.tree.forEach(n => { if (RU_NAMES[n.id]) n.name.ru = RU_NAMES[n.id]; });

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
    const m = { xp: 0, clicks: 0, time: 0, wait: 0, rare: 0, coins: 0, doubleTap: 0, treasure: 0, night: 0, nightFish: 0, autoTap: 0, doubleCatch: 0 };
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

// ==== РІВНІ: досвід за рибу, 1 очко за рівень. Ліміту рівня немає. ====
const Level = {
  max: Infinity,
  need: l => Math.round(30 + 14 * (l - 1) + 1.2 * (l - 1) * (l - 1)),
  add(amount) {
    const d = Save.data;
    let ups = 0;
    d.xp += amount;
    while (d.xp >= this.need(d.level)) { d.xp -= this.need(d.level); d.level++; d.sp++; ups++; }
    return ups;
  },
  pct: d => d.xp / Level.need(d.level) * 100,
};
