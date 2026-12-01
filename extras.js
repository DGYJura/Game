// ================== БОНУСИ (виправлення порожньої вкладки) ==================
function renderStats() {
  const box = $('statsBox'), d = Save.data, m = Stats.mods();
  box.innerHTML = '';
  box.appendChild(el('div', 's-name', t('statsTitle')));
  const pct = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
  const owned = CONFIG.tree.filter(n => d.owned[n.id]).length;
  const rows = [
    ['st_nodes',    owned + ' / ' + CONFIG.tree.length, 'star',  '#ffd54f', owned > 0],
    ['st_clicks',   pct(m.clicks),   'rod',   '#d2a65a', m.clicks !== 0],
    ['st_time',     pct(m.time),     'spool', '#7fd1a0', m.time !== 0],
    ['st_wait',     (Stats.wait(m) / 1000).toFixed(1) + ' ' + t('unitSec'), 'hook', '#f08a5d', m.wait !== 0],
    ['st_rare',     pct(m.rare),     'gem',   '#ff9ef0', m.rare !== 0],
    ['st_coins',    pct(m.coins),    'coin',  '#ffd54f', m.coins !== 0],
    ['st_xp',       pct(m.xp),       'book',  '#7fc4ff', m.xp !== 0],
    ['st_dtap',     Math.round(m.doubleTap * 100) + '%',   'bolt', '#ffe14a', m.doubleTap > 0],
    ['st_treasure', Math.round(m.treasure * 100) + '%',    'star', '#d98ae8', m.treasure > 0],
    ['st_dcatch',   Math.round(m.doubleCatch * 100) + '%', 'net',  '#8fd3ff', m.doubleCatch > 0],
    ['st_auto',     m.autoTap.toFixed(1) + ' ' + t('unitTaps'), 'bolt', '#ffe14a', m.autoTap > 0],
    ['st_night',    pct(m.night),    'moon',  '#cfe3ff', m.night > 0],
    ['st_nfish',    '×' + (1 + m.nightFish), 'moon', '#cfe3ff', m.nightFish > 0],
  ];
  const list = el('div', 'stat-list');
  rows.forEach(([key, val, icon, color, on]) => {
    const row = el('div', 'stat-row' + (on ? '' : ' zero'));
    row.append(iconCanvas(icon, on ? color : '#2f4660', 3), el('div', 'stat-name', t(key)), el('div', 'stat-val', val));
    list.appendChild(row);
  });
  const sea = el('div', 'stat-row');
  sea.append(iconCanvas('sun', '#ffd54f', 3), el('div', 'stat-name', t('st_sea', { n: tr(seaById(d.sea).name) })));
  list.appendChild(sea);
  box.appendChild(list);
}

// ================== ДОСЯГНЕННЯ ==================
Object.assign(I18N.uk, { ach: 'Досягнення', achDone: 'Виконано', achReward: 'Нагорода', achUnlocked: 'ДОСЯГНЕННЯ!' });
Object.assign(I18N.en, { ach: 'Achievements', achDone: 'Completed', achReward: 'Reward', achUnlocked: 'ACHIEVEMENT!' });
Object.assign(I18N.ru, { ach: 'Достижения', achDone: 'Выполнено', achReward: 'Награда', achUnlocked: 'ДОСТИЖЕНИЕ!' });

const _caught = d => Object.keys(d.index).filter(k => d.index[k].count > 0);
const _rar = (d, r) => _caught(d).filter(k => fishById(k) && fishById(k).rarity === r).length;
const _nodes = d => CONFIG.tree.filter(n => d.owned[n.id]).length;

// Допоміжні змінні для нових досягнень
const EVENT_FISH = ['moonfish', 'goldcarp', 'stormray', 'cometfish', 'bloomfish'];
const _evCaught = d => EVENT_FISH.filter(id => d.index[id] && d.index[id].count > 0).length;

// A(id, функція прогресу, потрібно, монети, очки рівня, [uk,en,ru] назва, [uk,en,ru] опис)
function A(id, prog, need, coins, sp, nm, ds) {
  return { id, prog, need, coins, sp, name: { uk: nm[0], en: nm[1], ru: nm[2] }, desc: { uk: ds[0], en: ds[1], ru: ds[2] } };
}

// ТУТ ЗІБРАНІ ВСІ ДОСЯГНЕННЯ ГРИ
const ACHIEVEMENTS = [
  // 1. Базові
  A('first',  d => d.total, 1,   20,   0, ['Перший улов', 'First catch', 'Первый улов'], ['Спіймай першу рибу', 'Catch your first fish', 'Поймай первую рыбу']),
  A('c25',    d => d.total, 25,  80,   0, ['Початківець', 'Beginner', 'Начинающий'], ['Спіймай 25 риб', 'Catch 25 fish', 'Поймай 25 рыб']),
  A('c100',   d => d.total, 100, 300,  1, ['Сотня!', 'The Hundred!', 'Сотня!'], ['Спіймай 100 риб', 'Catch 100 fish', 'Поймай 100 рыб']),
  A('c500',   d => d.total, 500, 1500, 3, ['Майстер-рибалка', 'Master angler', 'Мастер-рыбак'], ['Спіймай 500 риб', 'Catch 500 fish', 'Поймай 500 рыб']),
  A('sp5',    d => _caught(d).length, 5,  100,  0, ['Колекціонер', 'Collector', 'Коллекционер'], ['Спіймай 5 різних видів', 'Catch 5 different species', 'Поймай 5 разных видов']),
  A('sp12',   d => _caught(d).length, 12, 300,  1, ['Знавець риб', 'Fish expert', 'Знаток рыб'], ['Спіймай 12 різних видів', 'Catch 12 different species', 'Поймай 12 разных видов']),
  A('spAll',  d => _caught(d).length, CONFIG.fishTypes.length, 2000, 3, ['Володар індексу', 'Index master', 'Властелин индекса'], ['Спіймай усі види риб', 'Catch every fish species', 'Поймай все виды рыб']),
  A('legend', d => _rar(d, 'legendary'), 1, 500, 1, ['Легенда', 'Legend', 'Легенда'], ['Спіймай легендарну рибу', 'Catch a legendary fish', 'Поймай легендарную рыбу']),
  A('sea',    d => Object.keys(d.seas || {}).length, 2, 300, 0, ['Мореплавець', 'Seafarer', 'Мореход'], ['Відкрий нове море', 'Unlock a new sea', 'Открой новое море']),
  A('l5',     d => d.level, 5,  100,  0, ['Рівень 5', 'Level 5', 'Уровень 5'], ['Досягни 5 рівня', 'Reach level 5', 'Достигни 5 уровня']),
  A('l15',    d => d.level, 15, 400,  1, ['Рівень 15', 'Level 15', 'Уровень 15'], ['Досягни 15 рівня', 'Reach level 15', 'Достигни 15 уровня']),
  A('l30',    d => d.level, 30, 2000, 5, ['Рівень 30', 'Level 30', 'Уровень 30'], ['Досягни 30 рівня', 'Reach level 30', 'Достигни 30 уровня']),
  A('rich',   d => d.earned || 0, 5000, 0, 1, ['Багатій', 'Rich', 'Богач'], ['Заробити 5000 монет за весь час', 'Earn 5000 coins in total', 'Заработай 5000 монет за всё время']),
  A('n10',    d => _nodes(d), 10, 200, 0, ['Інженер', 'Engineer', 'Инженер'], ['Купи 10 вузлів прокачки', 'Buy 10 upgrade nodes', 'Купи 10 узлов прокачки']),
  A('n25',    d => _nodes(d), 25, 600, 1, ['Конструктор', 'Constructor', 'Конструктор'], ['Купи 25 вузлів прокачки', 'Buy 25 upgrade nodes', 'Купи 25 узлов прокачки']),
  
  // 2. З content.js
  A('l50',     d => d.level, 50, 4000, 3, ['Рівень 50', 'Level 50', 'Уровень 50'], ['Досягни 50 рівня', 'Reach level 50', 'Достигни 50 уровня']),
  A('c1000',   d => d.total, 1000, 4000, 5, ['Легенда рибалок', 'Angler legend', 'Легенда рыбаков'], ['Спіймай 1000 риб', 'Catch 1000 fish', 'Поймай 1000 рыб']),
  A('seas3',   d => Object.keys(d.seas || {}).length, 3, 800, 1, ['Мандрівник', 'Traveler', 'Путешественник'], ['Відкрий 3 моря', 'Unlock 3 seas', 'Открой 3 моря']),
  A('seas5',   d => Object.keys(d.seas || {}).length, 5, 4000, 3, ['Володар морів', 'Lord of the seas', 'Властелин морей'], ['Відкрий усі 5 морів', 'Unlock all 5 seas', 'Открой все 5 морей']),
  A('st10',    d => d.bestStreak || 0, 10, 400, 0, ['Без промахів', 'No misses', 'Без промахов'], ['10 уловів поспіль без втеч', '10 catches in a row', '10 уловов подряд без побегов']),
  A('st25',    d => d.bestStreak || 0, 25, 1500, 2, ['Залізні нерви', 'Nerves of steel', 'Стальные нервы'], ['25 уловів поспіль без втеч', '25 catches in a row', '25 уловов подряд без побегов']),
  A('ev1',     d => _evCaught(d), 1, 500, 1, ['Мисливець за подіями', 'Event hunter', 'Охотник за событиями'], ['Спіймай рибу події', 'Catch an event fish', 'Поймай рыбу события']),
  A('ev3',     d => _evCaught(d), 3, 1500, 2, ['Колекція подій', 'Event collection', 'Коллекция событий'], ['Спіймай 3 риби подій', 'Catch 3 event fish', 'Поймай 3 рыбы событий']),
  A('evAll',   d => _evCaught(d), 5, 4000, 5, ['Володар подій', 'Event master', 'Властелин событий'], ['Спіймай усіх 5 риб подій', 'Catch all 5 event fish', 'Поймай всех 5 рыб событий']),
  A('mega',    d => (d.index.megalodon && d.index.megalodon.count) ? 1 : 0, 1, 3000, 3, ['Монстр безодні', 'Abyss monster', 'Монстр бездны'], ['Спіймай Мегалодона', 'Catch the Megalodon', 'Поймай Мегалодона']),
  A('n50',     d => CONFIG.tree.filter(n => d.owned[n.id]).length, 50, 2000, 3, ['Майстер-інженер', 'Master engineer', 'Мастер-инженер'], ['Купи 50 вузлів прокачки', 'Buy 50 upgrade nodes', 'Купи 50 узлов прокачки']),

  // 3. З v11.js
  A('off1', d => d.offlineClaims || 0, 1, 1500, 1, ['Сплячий рибалка', 'Sleeping angler', 'Спящий рыбак'], ['Отримай офлайн-нагороду', 'Collect an offline reward', 'Получи офлайн-награду']),
  A('daily7', d => d.dailyStreak || 0, 7, 1000, 2, ['Постійний гість', 'Regular visitor', 'Постоянный гость'], ['Заходь у гру 7 днів поспіль', 'Play 7 days in a row', 'Заходи в игру 7 дней подряд']),
  A('idleAll', d => ['idle1', 'idle2', 'idle3', 'idle4'].filter(i => d.owned[i]).length, 4, 5000, 3, ['Табір готовий', 'Camp ready', 'Лагерь готов'], ['Купи всю гілку відпочинку', 'Buy the entire rest branch', 'Купи всю ветку отдыха'])
];

function achReward(a) {
  const p = [];
  if (a.coins) p.push(a.coins + ' ' + (Save.lang === 'en' ? 'coins' : Save.lang === 'ru' ? 'монет' : 'монет'));
  if (a.sp) p.push(a.sp + ' ' + (Save.lang === 'en' ? 'SP' : Save.lang === 'ru' ? 'очк.' : 'очк.'));
  return p.join(' + ');
}

function achToast(a) {
  const box = document.getElementById('achToasts');
  const d = el('div', 'ach-toast');
  d.append(el('div', 'at-title', t('achUnlocked')), el('div', 'at-name', tr(a.name)), el('div', 'at-rew', achReward(a)));
  box.appendChild(d);
  setTimeout(() => d.remove(), 3500);
}

const Ach = {
  check() {
    const d = Save.data;
    if (!d) return;
    if (!d.ach) d.ach = {};
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (d.ach[a.id] || a.prog(d) < a.need) continue;
      d.ach[a.id] = true;
      d.coins += a.coins; d.sp += a.sp;
      changed = true;
      achToast(a);
    }
    if (changed) {
      Save.save();
      if (game.running) game.updateHUD();
      if (screens.ach && screens.ach.classList.contains('active')) renderAch();
    }
  },
};

function renderAch() {
  const d = Save.data;
  if (!d.ach) d.ach = {};
  const list = $('achList');
  list.innerHTML = '';
  let done = 0;
  ACHIEVEMENTS.forEach(a => {
    const ok = !!d.ach[a.id];
    if (ok) done++;
    const p = Math.min(a.prog(d), a.need);
    const row = el('div', 'ach-row' + (ok ? ' done' : ''));
    row.appendChild(iconCanvas(ok ? 'star' : 'gem', ok ? '#ffd54f' : '#2f4660', 5));
    const info = el('div', 'ach-info');
    info.append(el('div', 's-name', tr(a.name)), el('div', 's-desc', tr(a.desc)));
    const bar = el('div', 'xpbar wide'); const fill = el('i'); fill.style.width = (p / a.need * 100) + '%'; bar.appendChild(fill);
    info.append(bar, el('div', 's-desc gold', (ok ? '✔ ' : p + ' / ' + a.need + '  |  ') + t('achReward') + ': ' + achReward(a)));
    row.appendChild(info);
    list.appendChild(row);
  });
  $('achCount').textContent = done + ' / ' + ACHIEVEMENTS.length;
}

// відкриття екрана досягнень
const _showScreen = showScreen;
showScreen = function (name) { _showScreen(name); if (name === 'ach') { Ach.check(); renderAch(); } };

// облік «зароблено за весь час» + перевірка після кожної спійманої риби
const _winFight = Game.prototype.winFight;
Game.prototype.winFight = function () {
  const c0 = Save.data.coins;
  _winFight.call(this);
  const d = Save.data;
  d.earned = (d.earned || 0) + Math.max(0, d.coins - c0);
  Save.save();
  Ach.check();
};

// покупки, рівні, моря — перевіряємо регулярно
setInterval(() => Ach.check(), 1500);

applyLang(); // підтягнути нові переклади

// ================== КЕРУВАННЯ З КЛАВІАТУРИ (ПК) ==================
const _isDesktop = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
if (_isDesktop) {
  Object.assign(I18N.uk, { hintCast: 'Клікни по воді або натисни Пробіл', tap: 'ТАПАЙ! (Пробіл)' });
  Object.assign(I18N.en, { hintCast: 'Click the water or press Space', tap: 'TAP! (Space)' });
  Object.assign(I18N.ru, { hintCast: 'Кликни по воде или нажми Пробел', tap: 'ТАПАЙ! (Пробел)' });
  applyLang();
}

document.addEventListener('keydown', e => {
  if (e.repeat) return;
  const inGame = screens.game.classList.contains('active');

  if (e.code === 'Escape') {
    if (inGame) { go('hub'); return; }
    if (screens.menu.classList.contains('active')) return;
    const backs = document.querySelectorAll('.screen.active .btn.sand[data-go]');
    if (backs.length) backs[backs.length - 1].click();
    return;
  }

  if (!inGame || !game.running) return;
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (game.state === STATE.FIGHT && game.fightFish) game.tapFight();
    else if (game.state === STATE.IDLE) game.castTo(90 + Math.random() * 220, 70 + Math.random() * 110);
  }
});
