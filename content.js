// ================== КОНТЕНТ: події, 3 моря, нові прокачки ==================

RARITY.mythic = { color: '#ff5c8a' };
Object.assign(I18N.uk, { r_mythic: 'Міфічна', evNow: 'ПОДІЯ', evNext: 'Наступна подія', evStart: 'ПОЧАЛАСЬ ПОДІЯ!', st_eventfish: 'Шанс риби подій', st_streak: 'Серія уловів', streakChip: 'Серія' });
Object.assign(I18N.en, { r_mythic: 'Mythic', evNow: 'EVENT', evNext: 'Next event', evStart: 'EVENT STARTED!', st_eventfish: 'Event fish chance', st_streak: 'Catch streak', streakChip: 'Streak' });
Object.assign(I18N.ru, { r_mythic: 'Мифическая', evNow: 'СОБЫТИЕ', evNext: 'Следующее событие', evStart: 'НАЧАЛОСЬ СОБЫТИЕ!', st_eventfish: 'Шанс рыбы событий', st_streak: 'Серия уловов', streakChip: 'Серия' });

SPRITES.ray = ['.....bbbbbb.....','...bbbbbbbbbb...','.bbbbbbbbbbbbbb.','dbbbbbbbbbbbebbb','.wwwwwwwwwwwwww.','..wwwwwwwwwwww..','....wwwwwwww....','dddd............'];
SPRITES.squid = ['..bbbb......','.bbbbbbb....','bbbbbbbbbb..','bbbbbbbbbeb.','bbbbbbbbbbb.','.bbbbbbbb...','.d.d.d.d.d..','..d.d.d.d...'];
SPRITES.whale = ['.......bbbb.......','....bbbbbbbbbb....','..bbbbbbbbbbbbbb..','dd.bbbbbbbbbbbbbb.','ddbbbbbbbbbbbbebbb','dd.bbbbbbbbbbbbbb.','...wwwwwwwwwwww...','....wwwwwwwwww....','.......dd.........'];

ICONS.clover  = ['.xx.xx..', 'xxxxxxx.', '.xxxxx..', 'xxxxxxx.', '.xx.xx..', '...k....', '...k....', '..k.....'];
ICONS.compass = ['..xxxx..', '.xkkkkx.', 'xkkkxkkx', 'xkkxxkkx', 'xkxxxkkx', 'xkxkkkkx', '.xkkkkx.', '..xxxx..'];
ICONS.zzz    = ['xxxxxx..', '....x...', '...x....', '..x.....', 'xxxxxx..', '....xxx.', '.....x..', '....xxx.'];
ICONS.target = ['..xxxx..', '.x....x.', 'x..xx..x', 'x.x..x.x', 'x.x..x.x', 'x..xx..x', '.x....x.', '..xxxx..'];
ICONS.shield = ['xxxxxxxx', 'xkkkkkkx', 'xkkkkkkx', 'xkkkkkkx', '.xkkkkx.', '.xkkkkx.', '..xkkx..', '...xx...'];

CONFIG.seas.push(
  {
    id: 'reef', minLevel: 9, price: 1200, rare: 0.25, coinMul: 1.3, xpMul: 1.2, wave: 1.6,
    name: { uk: 'Коралові рифи', en: 'Coral Reef', ru: 'Коралловые рифы' },
    desc: { uk: 'Яскраві корали й тропічна риба. Добра ціна за улов.', en: 'Bright corals and tropical fish. Great prices.', ru: 'Яркие кораллы и тропическая рыба. Хорошая цена.' },
    water: ['#2fb5c9', '#29a6bd', '#2397b0', '#1d88a2', '#187993', '#136a85'],
    fish: { clownfish: 36, parrotfish: 30, angelfish: 24, lionfish: 18, pufferfish: 12, moray: 10, seahorse: 6, manta: 5, rainbowfish: 2 },
  },
  {
    id: 'arctic', minLevel: 14, price: 3000, rare: 0.3, coinMul: 1.45, xpMul: 1.35, wave: 0.8,
    name: { uk: 'Арктика', en: 'Arctic', ru: 'Арктика' },
    desc: { uk: 'Крижини, північне сяйво й холодноводні велетні.', en: 'Icebergs, aurora and cold-water giants.', ru: 'Льдины, северное сияние и холодноводные гиганты.' },
    water: ['#7fb8d8', '#6fa6c9', '#5f94ba', '#4f82ab', '#41709a', '#355e88'],
    fish: { herring: 34, cod: 30, salmon: 24, halibut: 18, arcticchar: 18, icefish: 10, icesquid: 9, narwhal: 5, beluga: 5, crystal: 2 },
  },
  {
    id: 'abyss', minLevel: 20, price: 7000, rare: 0.4, coinMul: 1.6, xpMul: 1.5, wave: 0.6,
    name: { uk: 'Безодня', en: 'The Abyss', ru: 'Бездна' },
    desc: { uk: 'Вічна темрява, вогники й найрідкісніші чудовиська.', en: 'Eternal darkness, glowing lights and rarest monsters.', ru: 'Вечная тьма, огоньки и редчайшие чудовища.' },
    water: ['#10294a', '#0d2240', '#0a1b36', '#08152c', '#061022', '#040b19'],
    fish: { lantern: 34, viperfish: 24, gulper: 14, angler: 12, giantsquid: 6, oarfish: 6, deepshark: 5, megalodon: 2, abyssalpearl: 2 },
  }
);

const _drawDecorOld = drawDecor;
drawDecor = function (ctx, id, now, W, H) {
  const t = now / 1000;
  if (id === 'reef') {
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let i = 0; i < 4; i++) { const x = 40 + i * 100 + Math.round(Math.sin(t * 0.5 + i) * 8); for (let y = 0; y < H - 40; y += 4) ctx.fillRect(x + (y >> 2), y, 18, 4); }
    [20, 64, W - 24, W - 70, 190].forEach((x, i) => {
      const base = H - 4, h = 40 + (i * 17) % 30;
      ctx.fillStyle = i % 2 ? '#2f9a4a' : '#3fbf5f';
      for (let y = 0; y < h; y += 4) ctx.fillRect(x + Math.round(Math.sin(t * 1.6 + y * 0.12 + i) * 3), base - y, 3, 4);
    });
    [[40, '#ff6b8a'], [100, '#ffb347'], [160, '#c77dff'], [250, '#ff6b8a'], [310, '#ffb347'], [360, '#c77dff']].forEach(([x, c], i) => {
      const y = H - 4, h = 14 + (i % 3) * 7;
      ctx.fillStyle = c; ctx.fillRect(x, y - h, 4, h); ctx.fillRect(x - 6, y - h + 6, 4, 8); ctx.fillRect(x - 6, y - h + 6, 10, 3);
      ctx.fillRect(x + 6, y - h + 3, 4, 10); ctx.fillRect(x, y - h + 3, 10, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x, y - h, 2, 3);
    });
    for (let i = 0; i < 7; i++) {
      const x = (i * 61 + 17) % W + Math.sin(t * 2 + i) * 3, y = H - ((t * 20 + i * 43) % H);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
    }
  } else if (id === 'arctic') {
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.12; ctx.fillStyle = i % 2 ? '#b36bff' : '#5fe0a0';
      for (let x = 0; x < W; x += 8) ctx.fillRect(x, 4 + i * 10 + Math.round(Math.sin(t * 0.8 + x * 0.03 + i) * 6), 8, 18);
    }
    ctx.globalAlpha = 1;
    [[30, 28, 60], [250, 60, 70], [150, 22, 44], [330, 34, 50]].forEach(([x, y, w], i) => {
      const b = Math.round(Math.sin(t * 0.9 + i * 2) * 1.5), xx = x + Math.round(Math.sin(t * 0.2 + i) * 6);
      ctx.fillStyle = '#e9f6ff'; ctx.fillRect(xx, y + b, w, 6);
      ctx.fillStyle = '#bfe3f7'; ctx.fillRect(xx + 4, y + 6 + b, w - 8, 5);
      ctx.fillStyle = '#8cc6e6'; ctx.fillRect(xx + 10, y + 11 + b, w - 20, 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(xx + 6, y - 3 + b, 12, 3);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 16; i++) ctx.fillRect(Math.round((i * 29 + 11) % W + Math.sin(t + i) * 6), Math.round((t * 18 + i * 23) % H), 2, 2);
  } else if (id === 'abyss') {
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 22; i++) {
      if (Math.floor(t * 2 + i) % 3 === 0) continue;
      const x = (i * 53 + 7) % W + Math.sin(t * 0.7 + i) * 8, y = (i * 37 + 13) % H + Math.sin(t * 0.9 + i * 2) * 6;
      ctx.fillStyle = i % 3 === 1 ? 'rgba(255,120,220,0.75)' : 'rgba(90,255,230,0.75)';
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.fillStyle = '#0a1426'; ctx.fillRect(0, H - 36, 34, 36); ctx.fillRect(30, H - 24, 34, 24);
    const vx = W - 70;
    ctx.fillStyle = '#2a1a1a'; ctx.fillRect(vx - 14, H - 18, 28, 18); ctx.fillRect(vx - 8, H - 28, 16, 12);
    ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4); ctx.fillStyle = '#ff7a3a'; ctx.fillRect(vx - 4, H - 30, 8, 4); ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(255,170,100,0.5)';
      ctx.fillRect(Math.round(vx + Math.sin(t * 3 + i) * 5), Math.round(H - 30 - ((t * 26 + i * 30) % 140)), 3, 3);
    }
    const lx = Math.round(120 + Math.sin(t * 0.6) * 50), ly = Math.round(80 + Math.sin(t * 1.1) * 10);
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff3a0'; ctx.fillRect(lx - 6, ly - 6, 13, 13); ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff3a0'; ctx.fillRect(lx - 1, ly - 1, 3, 3);
  } else _drawDecorOld(ctx, id, now, W, H);
};

const EV_PERIOD = 2 * 3600 * 1000, EV_DUR = 20 * 60 * 1000;
const Events = {
  streak: 0, forced: null, _notified: '',
  list: [
    { id: 'fullmoon', fish: 'moonfish', mods: { night: 0.3, nightFish: 0.5, rare: 0.2 }, name: { uk: 'Повня', en: 'Full Moon', ru: 'Полнолуние' }, desc: { uk: 'Світліше вночі, нічна риба частіша, Місячна рибка', en: 'Brighter nights, more night fish, Moonfish', ru: 'Светлее ночью, ночная рыба чаще, Лунная рыбка' } },
    { id: 'goldrush', fish: 'goldcarp', mods: { coins: 0.5, treasure: 0.05 }, name: { uk: 'Золота лихоманка', en: 'Gold Rush', ru: 'Золотая лихорадка' }, desc: { uk: 'Монети +50%, більше скарбів, Золотий короп', en: 'Coins +50%, more treasure, Golden carp', ru: 'Монеты +50%, больше кладов, Золотой карп' } },
    { id: 'storm', fish: 'stormray', mods: { xp: 0.5, doubleCatch: 0.1, time: -0.1 }, name: { uk: 'Шторм', en: 'Storm', ru: 'Шторм' }, desc: { uk: 'Досвід +50%, подвійна нагорода, але менше часу на бій', en: 'XP +50%, double reward, but less fight time', ru: 'Опыт +50%, двойная награда, но меньше времени на бой' } },
    { id: 'meteor', fish: 'cometfish', mods: { treasure: 0.12, rare: 0.3 }, name: { uk: 'Зорепад', en: 'Starfall', ru: 'Звездопад' }, desc: { uk: 'Скарби +12%, рідкісна риба +30%, Комета', en: 'Treasure +12%, rarer fish +30%, Cometfish', ru: 'Клады +12%, редкая рыба +30%, Комета' } },
    { id: 'bloom', fish: 'bloomfish', mods: { xp: 0.3, wait: -500, doubleTap: 0.1 }, name: { uk: 'Цвітіння', en: 'Bloom', ru: 'Цветение' }, desc: { uk: 'Досвід +30%, швидкий поклів, подвійний тап', en: 'XP +30%, fast bites, double tap', ru: 'Опыт +30%, быстрая поклёвка, двойной тап' } },
  ],
  current() {
    const now = Date.now();
    if (this.forced && now < this.forced.until) return Object.assign({}, this.forced.ev, { left: this.forced.until - now, key: 'f' + this.forced.until });
    const el = now % EV_PERIOD;
    if (el >= EV_DUR) return null;
    const b = Math.floor(now / EV_PERIOD);
    return Object.assign({}, this.list[b % this.list.length], { left: EV_DUR - el, key: String(b) });
  },
  nextIn() { return EV_PERIOD - (Date.now() % EV_PERIOD); },
  force(id) { const ev = this.list.find(e => e.id === id); if (ev) { this.forced = { ev, until: Date.now() + EV_DUR }; updateChips(); } },
  clear() { this.forced = null; updateChips(); },
};

Stats.mods = function () {
  const m = { xp: 0, clicks: 0, time: 0, wait: 0, rare: 0, coins: 0, doubleTap: 0, treasure: 0, night: 0, nightFish: 0, autoTap: 0, doubleCatch: 0, eventFish: 0, streak: 0, streakCap: 0 };
  const o = Save.data ? Save.data.owned : {};
  for (const n of CONFIG.tree) if (o[n.id]) for (const k in n.effect) m[k] = (m[k] || 0) + n.effect[k];
  const ev = Events.current();
  if (ev) for (const k in ev.mods) m[k] += ev.mods[k];
  if (m.streak > 0) m.coins += Math.min(m.streakCap, Events.streak * m.streak);
  return m;
};

Game.prototype.pickFishType = function () {
  const h = this.hour(), m = this.mods, sea = this.sea(), ev = Events.current();
  const isNight = h >= 21 || h < 5 || (ev && ev.id === 'fullmoon');
  const isDay = h >= 9 && h < 17;
  const pool = [];
  for (const id in sea.fish) {
    const f = fishById(id);
    if (!f) continue;
    if (f.when && (f.when === 'night' ? !isNight : !isDay)) continue;
    let k = sea.fish[id];
    if (k <= 14) k *= 1 + m.rare + sea.rare;
    if (f.when === 'night') k *= 1 + m.nightFish;
    pool.push([f, k]);
  }
  if (ev) { const ef = fishById(ev.fish); if (ef) pool.push([ef, 30 * (1 + m.eventFish)]); }
  let r = Math.random() * pool.reduce((a, p) => a + p[1], 0);
  for (const p of pool) { r -= p[1]; if (r <= 0) return p[0]; }
  return pool[0][0];
};

const _updOld = Game.prototype.update;
Game.prototype.update = function (dt, dtMs) {
  this._mt = (this._mt || 0) + dtMs;
  if (this._mt > 1000) { this._mt = 0; this.mods = Stats.mods(); }
  _updOld.call(this, dt, dtMs);
};

const _startOld = Game.prototype.start;
Game.prototype.start = function () { Events.streak = 0; _startOld.call(this); updateChips(); };
const _winOld = Game.prototype.winFight;
Game.prototype.winFight = function () {
  _winOld.call(this);
  Events.streak++;
  const d = Save.data;
  d.bestStreak = Math.max(d.bestStreak || 0, Events.streak);
  Save.save();
  this.mods = Stats.mods();
  updateChips();
  Ach.check();
};
const _failOld = Game.prototype.failFight;
Game.prototype.failFight = function () {
  _failOld.call(this);
  Events.streak = 0;
  this.mods = Stats.mods();
  updateChips();
};

function drawEventFx(ctx, W, H) {
  const ev = Events.current();
  if (!ev) return;
  const t = performance.now() / 1000;
  if (ev.id === 'fullmoon') {
    ctx.fillStyle = 'rgba(10,20,70,0.22)'; ctx.fillRect(0, 0, W, H);
    const mx = W - 70, my = 54;
    ctx.fillStyle = 'rgba(220,235,255,0.10)'; ctx.fillRect(mx - 30, my - 30, 60, 60);
    ctx.fillStyle = 'rgba(220,235,255,0.14)'; ctx.fillRect(mx - 22, my - 22, 44, 44);
    ctx.fillStyle = '#f4f8ff';
    for (let y = -14; y <= 14; y += 2) { const w = Math.floor(Math.sqrt(196 - y * y)); ctx.fillRect(mx - w, my + y, w * 2, 2); }
    ctx.fillStyle = '#cfd8ee'; ctx.fillRect(mx - 6, my - 6, 5, 5); ctx.fillRect(mx + 4, my + 2, 4, 4); ctx.fillRect(mx - 8, my + 5, 3, 3);
    ctx.fillStyle = 'rgba(235,245,255,0.35)';
    for (let i = 0; i < 8; i++) { const w = 22 - i * 2; ctx.fillRect(Math.round(mx - w / 2 + Math.sin(t * 2 + i) * 3), 90 + i * 14, w, 2); }
  } else if (ev.id === 'goldrush') {
    ctx.fillStyle = 'rgba(255,200,60,0.07)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe27a';
    for (let i = 0; i < 18; i++) {
      if (Math.floor(t * 4 + i) % 2) continue;
      const x = Math.round((i * 47 + 13) % W), y = Math.round(H - ((t * 30 + i * 29) % H));
      ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
    }
  } else if (ev.id === 'storm') {
    ctx.fillStyle = 'rgba(15,20,45,0.3)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(190,210,255,0.6)';
    for (let i = 0; i < 40; i++) {
      const x = Math.round(((i * 37 + t * 160) % (W + 40)) - 20), y = Math.round((i * 53 + t * 320) % H);
      ctx.fillRect(x, y, 1, 3); ctx.fillRect(x - 1, y + 3, 1, 2);
    }
    const ph = t % 7;
    if (ph < 0.12) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 0, W, H); }
    if (ph < 0.2) { const bx = 80 + (Math.floor(t / 7) % 5) * 60; pxLine(ctx, bx, 0, bx - 10, 40, '#fff', 2); pxLine(ctx, bx - 10, 40, bx + 4, 80, '#fff', 2); }
  } else if (ev.id === 'meteor') {
    ctx.fillStyle = 'rgba(10,15,50,0.15)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 20; i++) if (Math.floor(t * 2 + i) % 3) ctx.fillRect((i * 67 + 9) % W, (i * 31 + 5) % 80, 2, 2);
    for (let k = 0; k < 3; k++) {
      const p = (t * 0.5 + k * 0.33) % 1, sx = W - p * (W + 80) + k * 30, sy = p * H * 0.6 + k * 10;
      for (let j = 0; j < 12; j++) {
        ctx.globalAlpha = (1 - j / 12) * 0.9; ctx.fillStyle = j === 0 ? '#fff' : '#ffe9a8';
        ctx.fillRect(Math.round(sx + j * 3), Math.round(sy - j * 1.5), 2, 2);
      }
    }
    ctx.globalAlpha = 1;
  } else if (ev.id === 'bloom') {
    const cols = ['#ff9ad9', '#9af0ff', '#fff0a0'];
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = cols[i % 3];
      ctx.fillRect(Math.round((i * 41 + Math.sin(t + i) * 14) % W), Math.round((t * 22 + i * 31) % H), 3, 2);
    }
  }
}
const _renderOld = Game.prototype.render;
Game.prototype.render = function () { _renderOld.call(this); drawEventFx(this.ctx, this.canvas.width, this.canvas.height); };

const evChip = el('span', 'chip ev-chip');
const streakChip = el('span', 'chip streak-chip hidden');
$('hud').append(evChip, streakChip);
const hubEv = el('p', 'ev-line');
$('hubSea').after(hubEv);

function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60), p = n => String(n).padStart(2, '0');
  return m >= 60 ? Math.floor(m / 60) + ':' + p(m % 60) + ':' + p(s % 60) : p(m) + ':' + p(s % 60);
}
function evToast(ev) {
  const box = $('achToasts'), d = el('div', 'ach-toast ev-toast');
  d.append(el('div', 'at-title', t('evStart')), el('div', 'at-name', tr(ev.name)), el('div', 'at-rew', tr(ev.desc)));
  box.appendChild(d);
  setTimeout(() => d.remove(), 5500);
}
function updateChips() {
  const ev = Events.current();
  if (ev) {
    const txt = tr(ev.name) + ' ' + fmtTime(ev.left);
    evChip.textContent = t('evNow') + ': ' + txt; evChip.classList.add('on');
    hubEv.textContent = t('evNow') + ': ' + txt + ' - ' + tr(ev.desc); hubEv.classList.add('on');
    if (Events._notified !== ev.key) { Events._notified = ev.key; evToast(ev); }
  } else {
    const txt = t('evNext') + ': ' + fmtTime(Events.nextIn());
    evChip.textContent = txt; evChip.classList.remove('on');
    hubEv.textContent = txt; hubEv.classList.remove('on');
  }
  const m = Stats.mods();
  if (m.streak > 0 && Save.data) {
    streakChip.classList.remove('hidden');
    streakChip.textContent = t('streakChip') + ': ' + Events.streak + ' (+' + Math.round(Math.min(m.streakCap, Events.streak * m.streak) * 100) + '%)';
  } else streakChip.classList.add('hidden');
}
setInterval(updateChips, 1000);
updateChips();

BR.charm  = { tab: 'coins', row: 7, icon: 'clover',  color: '#7bd16a' };
BR.lure   = { tab: 'coins', row: 8, icon: 'moon',    color: '#cfe3ff' };
BR.sailor = { tab: 'level', row: 5, icon: 'compass', color: '#ffb86b' };
BR.hunter = { tab: 'level', row: 6, icon: 'eye',     color: '#b36bff' };
BR.idle    = { tab: 'coins', row: 9,  icon: 'zzz',    color: '#a0b8ff' };
BR.tactics = { tab: 'coins', row: 10, icon: 'target', color: '#ff8a65' };
BR.wisdom  = { tab: 'level', row: 7,  icon: 'shield', color: '#ffd27a' };

function NR(branch, tier, cost, nm, effect) {
  const n = N(branch, tier, cost, nm[0], nm[1], effect);
  n.name.ru = nm[2];
  CONFIG.tree.push(n);
}
NR('charm', 1, 250,  ['Конюшина', 'Clover', 'Клевер'], { rare: 0.15 });
NR('charm', 2, 600,  ['Підкова', 'Horseshoe', 'Подкова'], { treasure: 0.04 });
NR('charm', 3, 1300, ['Кроляча лапка', 'Rabbit foot', 'Кроличья лапка'], { rare: 0.20, doubleCatch: 0.02 });
NR('charm', 4, 2600, ['Чотирилисник', 'Four-leaf clover', 'Четырёхлистник'], { rare: 0.30, treasure: 0.04, doubleCatch: 0.03 });
NR('lure', 1, 300,  ['Місячна принада', 'Moon bait', 'Лунная приманка'], { eventFish: 0.3 });
NR('lure', 2, 700,  ['Зоряна наживка', 'Star bait', 'Звёздная наживка'], { eventFish: 0.3 });
NR('lure', 3, 1500, ['Космічний гачок', 'Cosmic hook', 'Космический крючок'], { eventFish: 0.4, wait: -150 });
NR('lure', 4, 3000, ['Приманка богів', 'Bait of the gods', 'Приманка богов'], { eventFish: 0.5 });
NR('sailor', 1, 1, ['Юнга', 'Cabin boy', 'Юнга'], { streak: 0.005, streakCap: 0.06 });
NR('sailor', 2, 1, ['Матрос', 'Sailor', 'Матрос'], { streak: 0.005, streakCap: 0.06 });
NR('sailor', 3, 2, ['Боцман', 'Boatswain', 'Боцман'], { streak: 0.005, streakCap: 0.08 });
NR('sailor', 4, 3, ['Капітан', 'Captain', 'Капитан'], { streak: 0.01, streakCap: 0.12 });
NR('hunter', 1, 1, ['Нічний зір', 'Night vision', 'Ночное зрение'], { night: 0.10 });
NR('hunter', 2, 1, ['Нічний нюх', 'Night scent', 'Ночное чутьё'], { nightFish: 0.3 });
NR('hunter', 3, 2, ['Мисливець за подіями', 'Event hunter', 'Охотник за событиями'], { eventFish: 0.3 });
NR('hunter', 4, 3, ['Володар ночі', 'Lord of the night', 'Властелин ночи'], { eventFish: 0.3, rare: 0.20, coins: 0.06 });

// Нові гілки з v11
NR('idle', 1, 1500,  ['Спальний мішок', 'Sleeping bag', 'Спальник'], { offline: 0.06, offlineHours: 2 });
NR('idle', 2, 3500,  ['Намет', 'Tent', 'Палатка'], { offline: 0.04, offlineHours: 2 });
NR('idle', 3, 7000,  ['Табір', 'Camp', 'Лагерь'], { offline: 0.05, offlineHours: 4 });
NR('idle', 4, 14000, ['Рибальська хатина', 'Fishing hut', 'Рыбацкая хижина'], { offline: 0.05, offlineHours: 4 });
NR('tactics', 1, 2000,  ['Автозакидання', 'Auto-cast', 'Автозабрасывание'], { autoCast: 1 });
NR('tactics', 2, 4500,  ['Другий шанс', 'Second chance', 'Второй шанс'], { rescue: 0.25 });
NR('tactics', 3, 9000,  ['Влучна підсічка', 'Sharp strike', 'Меткая подсечка'], { crit: 0.08 });
NR('tactics', 4, 18000, ['Майстер хитрощів', 'Master of tricks', 'Мастер хитростей'], { rescue: 0.15, crit: 0.07 });
NR('wisdom', 1, 3, ['Втішний приз', 'Consolation prize', 'Утешительный приз'], { consolation: 0.5 });
NR('wisdom', 2, 4, ['Завсідник', 'Regular', 'Завсегдатай'], { dailyMul: 1 });
NR('wisdom', 3, 5, ['Слід удачі', 'Lucky trail', 'След удачи'], { crit: 0.05, rescue: 0.10 });
NR('wisdom', 4, 8, ['Легенда озера', 'Lake legend', 'Легенда озера'], { offline: 0.05, offlineHours: 4, doubleCatch: 0.05 });

const _renderStatsOld = renderStats;
renderStats = function () {
  _renderStatsOld();
  const m = Stats.mods(), list = $('statsBox').querySelector('.stat-list');
  if (!list) return;
  [
    ['st_eventfish', '+' + Math.round(m.eventFish * 100) + '%', 'moon', '#cfe3ff', m.eventFish > 0],
    ['st_streak', '+' + Math.round(m.streak * 100 * 10) / 10 + '% / ' + Math.round(m.streakCap * 100) + '%', 'compass', '#ffb86b', m.streak > 0],
  ].forEach(([key, val, icon, color, on]) => {
    const row = el('div', 'stat-row' + (on ? '' : ' zero'));
    row.append(iconCanvas(icon, on ? color : '#2f4660', 3), el('div', 'stat-name', t(key)), el('div', 'stat-val', val));
    list.appendChild(row);
  });
};

ACHIEVEMENTS.find(a => a.id === 'spAll').need = CONFIG.fishTypes.length;
ACHIEVEMENTS.find(a => a.id === 'l30').name = { uk: 'Рівень 30', en: 'Level 30', ru: 'Уровень 30' };
const EVENT_FISH = ['moonfish', 'goldcarp', 'stormray', 'cometfish', 'bloomfish'];
const _evCaught = d => EVENT_FISH.filter(id => d.index[id] && d.index[id].count > 0).length;
ACHIEVEMENTS.push(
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
  A('n50',     d => CONFIG.tree.filter(n => d.owned[n.id]).length, 50, 2000, 3, ['Майстер-інженер', 'Master engineer', 'Мастер-инженер'], ['Купи 50 вузлів прокачки', 'Buy 50 upgrade nodes', 'Купи 50 узлов прокачки'])
);

applyLang();
