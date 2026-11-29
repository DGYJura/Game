// ================== v7: баланс, час у грі, налаштування, звук, декорації ==================

/* ---------- 1. БАЛАНС: усі числа тут, можна крутити ---------- */
const BAL = {
  newFishPoints: 0.55,        // ціна нових риб (рифи/Арктика/Безодня/події) × це
  newFishXp: 0.6,             // досвід нових риб ×
  eventFishPoints: 0.6,       // додатково для риб подій
  coinTierMul: [1, 1.25, 1.7, 2.3],   // подорожчання вузлів за монети за рівнем (1..4)
  spCostByTier: [1, 2, 3, 4],         // ціна вузлів за очки рівня
  achMul: 0.5,                // нагороди за досягнення ×
  // обмеження сумарних бонусів: [мін, макс]
  caps: {
    coins: [0, 1.75], xp: [0, 2], clicks: [-0.55, 0.5], time: [-0.5, 0.9], wait: [-2200, 500],
    rare: [0, 2.5], doubleTap: [0, 0.6], treasure: [0, 0.4], doubleCatch: [0, 0.4],
    night: [0, 0.9], nightFish: [0, 3], autoTap: [0, 4], eventFish: [0, 3],
  },
  seas: {
    sea:    { price: 500,   coinMul: 1.3, xpMul: 1.3 },
    reef:   { price: 2000,  coinMul: 1.6, xpMul: 1.5 },
    arctic: { price: 5500,  coinMul: 1.9, xpMul: 1.7 },
    abyss:  { price: 13000, coinMul: 2.4, xpMul: 2.0 },
  },
};

(function applyBalance() {
  const EVF = ['moonfish', 'goldcarp', 'stormray', 'cometfish', 'bloomfish'];
  CONFIG.fishTypes.forEach((f, i) => {
    if (i >= 20) { f.points = Math.round(f.points * BAL.newFishPoints); f.xp = Math.max(1, Math.round(f.xp * BAL.newFishXp)); }
    if (EVF.includes(f.id)) f.points = Math.round(f.points * BAL.eventFishPoints);
  });
  CONFIG.tree.forEach(n => {
    if (n.cur === 'coins') n.cost = Math.round(n.cost * BAL.coinTierMul[n.tier - 1] / 5) * 5;
    else n.cost = BAL.spCostByTier[n.tier - 1];
  });
  CONFIG.seas.forEach(s => { const b = BAL.seas[s.id]; if (b) Object.assign(s, b); });
  ACHIEVEMENTS.forEach(a => { a.coins = Math.round(a.coins * BAL.achMul / 10) * 10; a.sp = Math.ceil(a.sp * BAL.achMul); });
  Level.need = l => Math.round(30 + 18 * (l - 1) + 2.2 * (l - 1) * (l - 1));

  const gr = Events.list.find(e => e.id === 'goldrush');
  gr.mods.coins = 0.5;
  gr.desc = { uk: 'Монети +50%, більше скарбів, Золотий короп', en: 'Coins +50%, more treasure, Golden carp', ru: 'Монеты +50%, больше кладов, Золотой карп' };
  const st = Events.list.find(e => e.id === 'storm');
  st.mods.xp = 0.5; st.mods.doubleCatch = 0.1;
  st.desc = { uk: 'Досвід +50%, подвійна нагорода +10%, але менше часу на бій', en: 'XP +50%, double reward +10%, but less fight time', ru: 'Опыт +50%, двойная награда +10%, но меньше времени на бой' };
})();

{
  const prevMods = Stats.mods;
  Stats.mods = function () {
    const m = prevMods.call(Stats);
    for (const k in BAL.caps) { const [lo, hi] = BAL.caps[k]; if (m[k] < lo) m[k] = lo; if (m[k] > hi) m[k] = hi; }
    return m;
  };
}

/* ---------- 2. Переклади ---------- */
Object.assign(I18N.uk, {
  optTime: 'Час у грі', optTotal: 'Усього', optSound: 'Звук', optOn: 'УВІМК', optOff: 'ВИМК',
  optExport: 'Експорт', optImport: 'Імпорт', optSave: 'Збереження',
  optExported: 'Код збереження скопійовано! Встав його на іншому пристрої через «Імпорт».',
  optImportAsk: 'Встав код збереження:', optImportConfirm: 'Це замінить усі поточні збереження. Продовжити?',
  optImportBad: 'Невірний код збереження.',
  r10: 'Кожні 2 години 20 хвилин триває подія з особливою рибою. Таймер видно в грі',
  r11: 'На ПК: Пробіл — закинути вудку і тапати, Esc — назад',
});
Object.assign(I18N.en, {
  optTime: 'Play time', optTotal: 'Total', optSound: 'Sound', optOn: 'ON', optOff: 'OFF',
  optExport: 'Export', optImport: 'Import', optSave: 'Save data',
  optExported: 'Save code copied! Paste it on another device using Import.',
  optImportAsk: 'Paste the save code:', optImportConfirm: 'This will replace all current saves. Continue?',
  optImportBad: 'Invalid save code.',
  r10: 'Every 2 hours a 20-minute event brings a special fish. The timer is shown in game',
  r11: 'On PC: Space - cast and tap, Esc - go back',
});
Object.assign(I18N.ru, {
  optTime: 'Время в игре', optTotal: 'Всего', optSound: 'Звук', optOn: 'ВКЛ', optOff: 'ВЫКЛ',
  optExport: 'Экспорт', optImport: 'Импорт', optSave: 'Сохранение',
  optExported: 'Код сохранения скопирован! Вставь его на другом устройстве через «Импорт».',
  optImportAsk: 'Вставь код сохранения:', optImportConfirm: 'Это заменит все текущие сохранения. Продолжить?',
  optImportBad: 'Неверный код сохранения.',
  r10: 'Каждые 2 часа 20 минут идёт событие с особой рыбой. Таймер виден в игре',
  r11: 'На ПК: Пробел — забросить и тапать, Esc — назад',
});
{
  const rules = document.querySelector('#howto .rules');
  ['r10', 'r11'].forEach(k => { const li = el('li'); li.dataset.i18n = k; rules.appendChild(li); });
}

/* ---------- 3. Опції і звук ---------- */
const Opts = {
  key: 'pixel_fishing_opts', sound: true,
  load() { try { const o = JSON.parse(localStorage.getItem(this.key) || '{}'); if (o.sound === false) this.sound = false; } catch (e) {} },
  save() { try { localStorage.setItem(this.key, JSON.stringify({ sound: this.sound })); } catch (e) {} },
};
Opts.load();

let _ac = null;
function beep(freq, dur, type = 'square', vol = 0.05, slide = 0) {
  if (!Opts.sound) return;
  try {
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    if (_ac.state === 'suspended') _ac.resume();
    const now = _ac.currentTime, o = _ac.createOscillator(), g = _ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(40, freq + slide), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(_ac.destination);
    o.start(now); o.stop(now + dur);
  } catch (e) {}
}
{
  const tap = Game.prototype.tapFight, bite = Game.prototype.enterBite,
        win = Game.prototype.winFight, fail = Game.prototype.failFight;
  Game.prototype.tapFight = function (auto = false) { if (!auto) beep(500 + Math.random() * 120, 0.05, 'square', 0.03); return tap.call(this, auto); };
  Game.prototype.enterBite = function () { beep(330, 0.18, 'triangle', 0.07, 220); return bite.call(this); };
  Game.prototype.winFight = function () { const r = win.call(this); [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'square', 0.04), i * 90)); return r; };
  Game.prototype.failFight = function () { beep(220, 0.3, 'sawtooth', 0.04, -120); return fail.call(this); };
}

/* ---------- 4. Час у грі + налаштування ---------- */
const PT_KEY = 'pixel_fishing_time';
const PlayTime = {
  total: 0,
  load() { try { this.total = +localStorage.getItem(PT_KEY) || 0; } catch (e) {} },
  save() { try { localStorage.setItem(PT_KEY, String(Math.round(this.total))); } catch (e) {} },
};
PlayTime.load();

const TU = { uk: ['г', 'хв', 'с'], en: ['h', 'm', 's'], ru: ['ч', 'мин', 'с'] };
function fmtDur(sec) {
  const u = TU[Save.lang] || TU.uk;
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h ? h + u[0] + ' ' : '') + m + u[1] + ' ' + s + u[2];
}

const optBox = el('div', 'opt-box');
const optTitleT = el('div', 'opt-title'), optTitleS = el('div', 'opt-title');
const rowTotal = el('div', 'opt-row'), rowSlots = [0, 1, 2].map(() => el('div', 'opt-row'));
const btnSound = el('button', 'btn small blue'), btnExp = el('button', 'btn small blue'), btnImp = el('button', 'btn small blue');
const optBtns = el('div', 'opt-btns'); optBtns.append(btnSound, btnExp, btnImp);
optBox.append(optTitleT, rowTotal, ...rowSlots, optTitleS, optBtns);
$('settings').querySelector('.btn.sand').before(optBox);

function renderOpts() {
  optTitleT.textContent = t('optTime');
  optTitleS.textContent = t('optSave');
  const put = (row, name, val) => { row.innerHTML = ''; row.append(el('span', '', name), el('b', '', val)); };
  put(rowTotal, t('optTotal'), fmtDur(PlayTime.total));
  rowSlots.forEach((row, i) => { const s = Save.slots[i]; put(row, t('slotN', { n: i + 1 }), s ? fmtDur(s.playSec || 0) : '-'); });
  btnSound.textContent = t('optSound') + ': ' + (Opts.sound ? t('optOn') : t('optOff'));
  btnExp.textContent = t('optExport'); btnImp.textContent = t('optImport');
}
btnSound.addEventListener('click', () => { Opts.sound = !Opts.sound; Opts.save(); renderOpts(); beep(660, 0.1); });

let _importing = false;
btnExp.addEventListener('click', () => {
  Save.save();
  const code = btoa(unescape(encodeURIComponent(localStorage.getItem(Save.key) || '')));
  const done = () => alert(t('optExported'));
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done).catch(() => prompt('Copy:', code));
  else prompt('Copy:', code);
});
btnImp.addEventListener('click', () => {
  const code = prompt(t('optImportAsk'));
  if (!code) return;
  try {
    const raw = decodeURIComponent(escape(atob(code.trim())));
    const o = JSON.parse(raw);
    if (!Array.isArray(o.slots)) throw new Error('bad');
    if (!confirm(t('optImportConfirm'))) return;
    _importing = true;
    localStorage.setItem(Save.key, raw);
    location.reload();
  } catch (e) { alert(t('optImportBad')); }
});

{
  const prev = showScreen;
  showScreen = function (name) { prev(name); if (name === 'settings') renderOpts(); };
}

let _ptTick = 0;
setInterval(() => {
  if (document.hidden || !Save.data) return;
  const act = document.querySelector('.screen.active');
  if (!act || ['menu', 'slots', 'howto', 'settings'].includes(act.id)) return;
  PlayTime.total += 1;
  Save.data.playSec = (Save.data.playSec || 0) + 1;
  if (++_ptTick % 10 === 0) { PlayTime.save(); Save.save(); }
}, 1000);
setInterval(() => { if (screens.settings.classList.contains('active')) renderOpts(); }, 1000);
window.addEventListener('pagehide', () => { if (!_importing) { PlayTime.save(); if (Save.data) Save.save(); } });

/* ---------- 5. НОВІ ДЕКОРАЦІЇ МОРІВ ---------- */
const _rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const _layers = {};
function _layer(id, W, H, paint) {
  const k = id + W + 'x' + H;
  if (!_layers[k]) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; paint(cv.getContext('2d'), W, H); _layers[k] = cv; }
  return _layers[k];
}
// блоки з темним контуром, світлим краєм і тінню
function _blocks(c, rects, col) {
  c.fillStyle = 'rgba(8,20,40,0.75)'; rects.forEach(([x, y, w, h]) => c.fillRect(x - 1, y - 1, w + 2, h + 2));
  c.fillStyle = col; rects.forEach(([x, y, w, h]) => c.fillRect(x, y, w, h));
  c.fillStyle = shade(col, 1.35); rects.forEach(([x, y, w, h]) => c.fillRect(x, y, 1, Math.min(h, 6)));
  c.fillStyle = shade(col, 0.7); rects.forEach(([x, y, w, h]) => c.fillRect(x + w - 1, y + Math.max(0, h - 5), 1, Math.min(h, 5)));
}
function _caustics(ctx, W, H, t, alpha, color) {
  ctx.fillStyle = color; ctx.globalAlpha = alpha;
  for (let y = 0; y < H - 40; y += 8) for (let x = 0; x < W; x += 8) {
    const v = Math.sin(x * 0.09 + t * 0.9) + Math.sin(y * 0.11 - t * 0.7) + Math.sin((x + y) * 0.05 + t * 0.5);
    if (v > 1.9) ctx.fillRect(x, y, 4, 2);
  }
  ctx.globalAlpha = 1;
}
function _rays(ctx, W, H, t, color, a) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const bx = 40 + i * 85 + Math.sin(t * 0.3 + i) * 10, w = 14 + (i % 3) * 6;
    ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 1.7));
    for (let y = 0; y < H - 30; y += 6) ctx.fillRect(Math.round(bx + y * 0.3), y, w, 6);
  }
  ctx.globalAlpha = 1;
}
function _bubbles(ctx, t, W, H, n, seed) {
  for (let i = 0; i < n; i++) {
    const x = (i * 61 + seed) % W + Math.sin(t * 2 + i) * 3, y = H - ((t * (18 + (i % 4) * 4) + i * 43) % H);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}
function _jelly(ctx, x, y, t, i, c1, c2) {
  x = Math.round(x); y = Math.round(y);
  const p = Math.floor(t * 3 + i) % 2;
  ctx.globalAlpha = 0.25; ctx.fillStyle = c1; ctx.fillRect(x - 10, y - 6, 20, 16);
  ctx.globalAlpha = 0.75; ctx.fillRect(x - 6, y, 12, 4 + p); ctx.fillRect(x - 4, y - 2, 8, 2); ctx.fillRect(x - 2, y - 3, 4, 1);
  ctx.fillStyle = c2; ctx.fillRect(x - 3, y, 2, 2);
  ctx.globalAlpha = 0.55; for (let k = -4; k <= 4; k += 4) ctx.fillRect(x + k + Math.round(Math.sin(t * 4 + k + i)), y + 5 + p, 1, 6);
  ctx.globalAlpha = 1;
}
function _kelp(ctx, x, base, h, t, i, c1, c2) {
  for (let y = 0; y < h; y += 4) {
    const sx = Math.round(Math.sin(t * 1.6 + y * 0.1 + i) * 3 * (y / h + 0.3));
    ctx.fillStyle = (y / 4) % 2 ? c1 : c2; ctx.fillRect(x + sx, base - y, 3, 4);
    if (y % 12 === 0) { ctx.fillStyle = c1; ctx.fillRect(x + sx + 3, base - y, 3, 2); }
  }
}
function _lily(ctx, x, y, flower) {
  ctx.fillStyle = '#0b3a1c'; ctx.fillRect(x - 8, y, 16, 5); ctx.fillRect(x - 6, y - 2, 12, 2); ctx.fillRect(x - 6, y + 5, 12, 2);
  ctx.fillStyle = '#2f9a4a'; ctx.fillRect(x - 7, y + 1, 14, 3); ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillRect(x - 5, y + 4, 10, 1);
  ctx.fillStyle = '#57c26a'; ctx.fillRect(x - 5, y + 1, 6, 1); ctx.fillRect(x - 4, y - 1, 4, 1);
  ctx.fillStyle = '#0b3a1c'; ctx.fillRect(x + 1, y + 1, 2, 3);
  if (flower) {
    ctx.fillStyle = '#d96b9a'; ctx.fillRect(x - 4, y - 3, 8, 3);
    ctx.fillStyle = '#ffb3d1'; ctx.fillRect(x - 3, y - 5, 6, 3); ctx.fillRect(x - 1, y - 7, 2, 2);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y - 4, 4, 1);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(x - 1, y - 3, 2, 2);
  }
}

// --- корали
function _cBranch(x, y, h, r) {
  const rc = [[x - 2, y - h, 4, h]];
  for (let i = 0; i < 3; i++) {
    const d = i % 2 ? 1 : -1, len = 8 + Math.floor(r() * 6), yy = Math.round(y - h * (0.28 + 0.24 * i));
    rc.push([d > 0 ? x + 2 : x - 2 - len, yy, len, 3]);
    rc.push([d > 0 ? x + len - 1 : x - 2 - len, yy - 8, 3, 9]);
  }
  rc.push([x - 5, y - h - 3, 3, 4], [x + 2, y - h - 5, 3, 6]);
  return rc;
}
function _cBrain(x, y) { return [[10, 4], [16, 4], [20, 4], [22, 4]].map(([w, h], i) => [x - w / 2, y - 16 + i * 4, w, h]); }
function _cFan(x, y, h) {
  const rc = [[x - 1, y - 6, 3, 6]];
  for (let i = -3; i <= 3; i++) { const hh = Math.round(h * (1 - Math.abs(i) * 0.12)); rc.push([x + i * 3 - 1, y - 6 - hh, 2, hh]); }
  rc.push([x - 9, y - 6 - Math.round(h * 0.55), 19, 2]);
  return rc;
}
function _cTube(x, y, r) { return [-6, 0, 6].map(o => { const h = 10 + Math.floor(r() * 14); return [x + o - 2, y - h, 5, h]; }); }

// --- айсберг
function _berg(c, x, y, w, h, seed) {
  const r = _rng(seed), rows = [];
  for (let i = 0; i < h; i += 4) {
    const k = i / h, ww = Math.round(w * (0.4 + 0.6 * k));
    rows.push([x + Math.round((w - ww) / 2) + Math.round((r() - 0.5) * 4), y + i, ww]);
  }
  for (let i = 0; i < h * 0.8; i += 4) {
    const k = 1 - i / (h * 0.8), ww = Math.round(w * (0.2 + 0.8 * k));
    c.fillStyle = 'rgba(150,210,245,0.35)'; c.fillRect(x + Math.round((w - ww) / 2), y + h + i, ww, 4);
  }
  c.fillStyle = '#0b1626'; rows.forEach(([a, b, ww]) => c.fillRect(a - 1, b - 1, ww + 2, 6));
  rows.forEach(([a, b, ww]) => {
    c.fillStyle = '#f4fcff'; c.fillRect(a, b, ww, 4);
    c.fillStyle = '#c3e4f7'; c.fillRect(a + Math.round(ww * 0.62), b, Math.round(ww * 0.38), 4);
    c.fillStyle = '#9fcbe6'; c.fillRect(a + ww - 3, b, 3, 4);
  });
  c.fillStyle = '#fff'; rows.forEach(([a, b]) => c.fillRect(a + 2, b, 2, 1));
}

function _paintBay(c, W, H) {
  const r = _rng(7);
  for (let x = 0; x < W; x += 4) { c.fillStyle = r() < 0.5 ? 'rgba(16,50,40,0.45)' : 'rgba(16,50,40,0.22)'; c.fillRect(x, H - 11 + Math.floor(r() * 3), 4, 11 - Math.floor(r() * 3)); }
  for (let i = 0; i < 26; i++) {
    const x = Math.round(r() < 0.5 ? r() * 90 : W - 90 + r() * 90), y = Math.round(H - 9 + r() * 5), w = 3 + Math.floor(r() * 5);
    c.fillStyle = '#0b1626'; c.fillRect(x - 1, y - 1, w + 2, 5);
    c.fillStyle = ['#7d8b99', '#9aa7b5', '#6b7785'][i % 3]; c.fillRect(x, y, w, 3);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, w, 1);
  }
}
function _paintSea(c, W, H) {
  _blocks(c, [[12, 70, 56, 10], [18, 62, 44, 10], [26, 56, 28, 8]], '#6e7a86');
  c.fillStyle = '#4a8a45'; c.fillRect(28, 54, 22, 3);
  const sx = 34, top = 24;
  for (let i = 0; i < 5; i++) {
    c.fillStyle = '#0b1626'; c.fillRect(sx - 1, top + i * 6 - 1, 14, 8);
    c.fillStyle = i % 2 ? '#d9453d' : '#f2f2f2'; c.fillRect(sx, top + i * 6, 12, 6);
  }
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(sx + 8, top, 4, 30);
  c.fillStyle = '#0b1626'; c.fillRect(sx - 4, top - 5, 20, 6);
  c.fillStyle = '#37474f'; c.fillRect(sx - 3, top - 4, 18, 4);
  c.fillStyle = '#0b1626'; c.fillRect(sx, top - 13, 12, 9);
  c.fillStyle = '#fff3a0'; c.fillRect(sx + 1, top - 12, 10, 7);
  c.fillStyle = '#0b1626'; c.fillRect(sx - 2, top - 18, 16, 6);
  c.fillStyle = '#d9453d'; c.fillRect(sx - 1, top - 17, 14, 4);
  c.fillStyle = '#0b1626'; c.fillRect(sx + 5, top - 22, 2, 5);
  // скелі й водорості внизу по краях
  _blocks(c, [[0, H - 14, 40, 14], [6, H - 22, 24, 8]], '#4a5663');
  _blocks(c, [[W - 46, H - 12, 46, 12], [W - 34, H - 20, 24, 8]], '#4a5663');
  const r = _rng(5);
  [10, 22, 34, W - 14, W - 26, W - 38].forEach((x, i) => {
    const h = 20 + Math.floor(r() * 16);
    for (let y = 0; y < h; y += 4) { c.fillStyle = (y / 4) % 2 ? '#2f8a4a' : '#256e3b'; c.fillRect(x + Math.round(Math.sin(y * 0.3 + i) * 2), H - 20 - y, 3, 4); }
  });
}
function _paintReef(c, W, H) {
  const r = _rng(21), base = H - 6;
  for (let x = 0; x < W; x += 4) {
    const h = 6 + Math.floor(r() * 4);
    c.fillStyle = '#d9c48a'; c.fillRect(x, H - h, 4, h);
    c.fillStyle = r() < 0.4 ? '#efdca0' : '#c4ae72'; c.fillRect(x, H - h, 4, 2);
  }
  const pal = ['#ff6b8a', '#ffb347', '#c77dff', '#4fe3d0', '#ffd84a', '#ff8a5c'];
  [14, 40, 70, 100, 128, 262, 290, 322, 352, 380].forEach((x, i) => {
    const col = pal[(i * 2 + 1) % pal.length], kind = i % 4;
    let rc;
    if (kind === 0) rc = _cBranch(x, base, 22 + Math.floor(r() * 14), r);
    else if (kind === 1) rc = _cBrain(x, base);
    else if (kind === 2) rc = _cFan(x, base, 24 + Math.floor(r() * 10));
    else rc = _cTube(x, base, r);
    _blocks(c, rc, col);
    if (kind === 1) { c.fillStyle = shade(col, 0.7); for (let k = -8; k <= 8; k += 4) { c.fillRect(x + k, base - 10, 2, 1); c.fillRect(x + k + 2, base - 6, 2, 1); } }
  });
  [[52, H - 4], [300, H - 3], [360, H - 5]].forEach(([x, y]) => {
    c.fillStyle = '#ff7a3a'; c.fillRect(x - 1, y - 3, 3, 7); c.fillRect(x - 3, y - 1, 7, 3);
    c.fillStyle = '#ffc08a'; c.fillRect(x, y - 1, 1, 1);
  });
}
function _paintArctic(c, W, H) {
  _berg(c, 20, 34, 70, 34, 3); _berg(c, 250, 56, 84, 38, 5); _berg(c, 150, 22, 44, 22, 8); _berg(c, 330, 30, 50, 24, 2);
}
function _paintAbyss(c, W, H) {
  const r = _rng(31);
  for (let y = H - 110; y < H; y += 6) {
    const wl = 14 + Math.floor(r() * 26) + (y - (H - 110)) * 0.2, wr = 14 + Math.floor(r() * 26) + (y - (H - 110)) * 0.2;
    c.fillStyle = '#0a1222'; c.fillRect(0, y, wl, 6); c.fillRect(W - wr, y, wr, 6);
    c.fillStyle = '#16233a'; c.fillRect(wl - 3, y, 3, 6); c.fillRect(W - wr, y, 3, 6);
  }
  c.fillStyle = '#0a1222'; c.fillRect(0, H - 8, W, 8);
  const vx = W - 92;
  _blocks(c, [[vx - 12, H - 14, 24, 14], [vx - 8, H - 26, 16, 12], [vx - 5, H - 34, 10, 8]], '#3a2523');
}

const DECORS = {};
DECORS.bay = (ctx, t, W, H) => {
  _caustics(ctx, W, H, t, 0.10, '#bfeaff');
  _rays(ctx, W, H, t, '#d8f6ff', 0.05);
  ctx.drawImage(_layer('bay', W, H, _paintBay), 0, 0);
  // кола на воді
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.35 + i / 3) % 1, cx = [90, 300, 220][i], cy = [110, 150, 70][i], rr = 4 + k * 16;
    ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = '#fff';
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) ctx.fillRect(Math.round(cx + Math.cos(a) * rr * 1.6), Math.round(cy + Math.sin(a) * rr * 0.5), 2, 1);
  }
  ctx.globalAlpha = 1;
  // плаваючі листочки
  for (let i = 0; i < 3; i++) {
    const x = Math.round((t * 6 + i * 130) % (W + 40) - 20), y = 100 + i * 45 + Math.round(Math.sin(t + i) * 2);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 1, y - 1, 7, 4);
    ctx.fillStyle = i % 2 ? '#c9833a' : '#8f6b2f'; ctx.fillRect(x, y, 5, 2);
  }
  // стрибок рибки
  const k = (t % 9) / 9;
  if (k < 0.08) {
    const p = k / 0.08;
    drawSprite(ctx, 'round', 120 + p * 40, 190 - Math.sin(Math.PI * p) * 28, 1, '#e8b53a', 1, false, false);
  }
  // латаття
  [[56, 64], [338, 92], [92, 196], [316, 214], [210, 40], [150, 120]].forEach(([x, y], i) => _lily(ctx, x, y + Math.round(Math.sin(t * 1.2 + i)), i % 2 === 0));
  // очерет
  [12, 24, 37, 52, W - 14, W - 27, W - 40, W - 55].forEach((x, i) => {
    const base = H - 6, h = 46 + (i * 13) % 26, sw = Math.round(Math.sin(t * 1.5 + i) * 2);
    pxLine(ctx, x, base, x + sw, base - h, '#2f6a2f', 2);
    pxLine(ctx, x + 1, base, x + sw + 1, base - h + 4, '#5fa34f', 1);
    pxLine(ctx, x + sw, base - h * 0.5, x + sw + (i % 2 ? 7 : -7), base - h * 0.5 - 8, '#4f8f45', 1);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x + sw - 2, base - h - 9, 6, 12);
    ctx.fillStyle = '#7a4b22'; ctx.fillRect(x + sw - 1, base - h - 8, 4, 10);
    ctx.fillStyle = '#a0673d'; ctx.fillRect(x + sw, base - h - 8, 1, 10);
    ctx.fillStyle = '#4f8f45'; ctx.fillRect(x + sw, base - h - 12, 1, 4);
  });
  // бабка
  const dx = Math.round((t * 34) % (W + 60) - 30), dy = Math.round(70 + Math.sin(t * 3) * 16), f = Math.floor(t * 20) % 2;
  ctx.fillStyle = '#2fd0c0'; ctx.fillRect(dx, dy, 7, 1); ctx.fillStyle = '#e0fffa'; ctx.fillRect(dx + 6, dy, 1, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(dx + 1, dy - 2 + f, 3, 1); ctx.fillRect(dx + 1, dy + 2 - f, 3, 1);
};
DECORS.sea = (ctx, t, W, H) => {
  _caustics(ctx, W, H, t, 0.08, '#d8f2ff');
  _rays(ctx, W, H, t, '#e8fbff', 0.05);
  for (let r = 0; r < 6; r++) {
    const y = 22 + r * 44, off = (t * (26 + r * 6)) % 64;
    for (let x = -64; x < W; x += 64) {
      const xx = Math.round(x + off), wob = Math.round(Math.sin(t * 2 + r + x) * 1);
      ctx.fillStyle = 'rgba(255,255,255,0.30)'; ctx.fillRect(xx, y + wob, 16, 2); ctx.fillRect(xx + 4, y - 2 + wob, 8, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(xx - 6, y + 2 + wob, 8, 1); ctx.fillRect(xx + 18, y + 2 + wob, 6, 1);
    }
  }
  _bubbles(ctx, t, W, H, 9, 23);
  ctx.drawImage(_layer('sea', W, H, _paintSea), 0, 0);
  // промінь маяка
  const L = Math.sin(t * 0.8), n = Math.floor(Math.abs(L) * 38);
  ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff3a0';
  for (let i = 0; i < n; i++) ctx.fillRect(L > 0 ? 46 + i * 4 : 34 - i * 4, 14 - Math.round(i * 0.15), 4, 6 + Math.round(i * 0.35));
  ctx.globalAlpha = 0.25 + 0.2 * Math.abs(L); ctx.fillRect(28, 6, 24, 22); ctx.globalAlpha = 1;
  // вітрильник вдалині
  const bx = Math.round((t * 7) % (W + 120) - 60), by = 44;
  ctx.fillStyle = '#0b1626'; ctx.fillRect(bx - 9, by + 6, 19, 5);
  ctx.fillStyle = '#8b4a2b'; ctx.fillRect(bx - 8, by + 6, 17, 4);
  ctx.fillStyle = '#d8d8d8'; ctx.fillRect(bx, by - 8, 1, 14);
  for (let i = 0; i < 12; i += 2) { ctx.fillStyle = '#f4f4f4'; ctx.fillRect(bx + 1, by - 8 + i, Math.round(2 + i * 0.8), 2); }
  // медузи
  [0, 1, 2].forEach(i => _jelly(ctx, 110 + i * 100 + Math.sin(t * 0.7 + i) * 22, 150 + (i % 2) * 40 + Math.sin(t * 1.5 + i) * 8, t, i, '#ff96dc', '#fff'));
  // буй
  const bx2 = 64, by2 = 112 + Math.round(Math.sin(t * 1.6) * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(bx2 - 9, by2 + 5, 18, 2);
  ctx.fillStyle = '#263238'; ctx.fillRect(bx2, by2 - 16, 2, 8);
  ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ffd54f' : '#fff3b0'; ctx.fillRect(bx2 + 2, by2 - 16, 6, 3);
  ctx.fillStyle = '#0b1626'; ctx.fillRect(bx2 - 7, by2 - 9, 16, 15);
  ctx.fillStyle = '#e53935'; ctx.fillRect(bx2 - 6, by2 - 8, 14, 5);
  ctx.fillStyle = '#fff'; ctx.fillRect(bx2 - 6, by2 - 3, 14, 4);
  ctx.fillStyle = '#e53935'; ctx.fillRect(bx2 - 5, by2 + 1, 12, 3);
  // чайки
  for (let i = 0; i < 3; i++) {
    const gx = Math.round((t * (38 + i * 12) + i * 130) % (W + 80) - 40), gy = Math.round(30 + i * 24 + Math.sin(t * 2 + i) * 4), up = Math.floor(t * 4 + i) % 2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(gx - 5, gy + (up ? -2 : 0), 4, 1); ctx.fillRect(gx - 2, gy + (up ? -1 : 1), 3, 1);
    ctx.fillRect(gx + 1, gy + (up ? -1 : 1), 3, 1); ctx.fillRect(gx + 4, gy + (up ? -2 : 0), 4, 1);
  }
};
DECORS.reef = (ctx, t, W, H) => {
  _caustics(ctx, W, H, t, 0.14, '#e8fff8');
  _rays(ctx, W, H, t, '#fffbe0', 0.07);
  // зграя дрібної рибки
  for (let i = 0; i < 9; i++) {
    const x = Math.round((t * 30 + i * 37) % (W + 40) - 20), y = Math.round(80 + (i * 23) % 90 + Math.sin(t * 2 + i) * 4);
    ctx.fillStyle = 'rgba(20,70,100,0.45)'; ctx.fillRect(x, y, 4, 2); ctx.fillRect(x - 2, y - 1, 2, 4);
  }
  ctx.drawImage(_layer('reef', W, H, _paintReef), 0, 0);
  // водорості
  [[150, 34], [182, 26], [222, 30], [248, 38]].forEach(([x, h], i) => _kelp(ctx, x, H - 6, h + 14, t, i, '#2f9a4a', '#3fbf5f'));
  // анемона з рибками-клоунами
  const ax = 322, ay = H - 8;
  for (let k = -8; k <= 8; k += 3) {
    const sw = Math.round(Math.sin(t * 2 + k) * 3);
    pxLine(ctx, ax + k, ay, ax + k + sw, ay - 12 - Math.abs(k) % 4, '#ff8ac0', 2);
    ctx.fillStyle = '#ffd0e8'; ctx.fillRect(ax + k + sw, ay - 14 - Math.abs(k) % 4, 2, 2);
  }
  [0, 1].forEach(i => {
    const a = t * 1.2 + i * 3.1;
    drawSprite(ctx, 'round', ax + Math.cos(a) * 16, ay - 20 + Math.sin(a * 1.3) * 6, 1, '#ff7a1a', -Math.sin(a) >= 0 ? 1 : -1, false, false);
  });
  _bubbles(ctx, t, W, H, 8, 17);
};
DECORS.arctic = (ctx, t, W, H) => {
  // північне сяйво (вертикальні смуги)
  for (let x = 0; x < W; x += 4) {
    const h = 30 + Math.sin(x * 0.04 + t * 0.6) * 14 + Math.sin(x * 0.11 + t) * 6, y0 = Math.round(Math.sin(t * 0.5 + x * 0.02) * 4);
    ctx.globalAlpha = 0.10 + 0.05 * Math.sin(t + x * 0.05);
    ctx.fillStyle = x % 24 < 12 ? '#5fe0a0' : '#b36bff'; ctx.fillRect(x, y0, 4, Math.round(h));
    ctx.fillStyle = '#e8fff4'; ctx.fillRect(x, y0, 4, 2);
  }
  ctx.globalAlpha = 1;
  _caustics(ctx, W, H, t, 0.07, '#e8f8ff');
  // туман над водою
  ctx.fillStyle = 'rgba(235,248,255,0.07)';
  for (let x = 0; x < W; x += 16) ctx.fillRect(x + Math.round(Math.sin(t * 0.4 + x) * 6), 96, 20, 6);
  // крижини, що дрейфують
  for (let i = 0; i < 3; i++) {
    const x = Math.round((t * 5 + i * 140) % (W + 60) - 30), y = 130 + i * 50;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 1, y - 1, 24, 7);
    ctx.fillStyle = '#e9f6ff'; ctx.fillRect(x, y, 22, 3); ctx.fillStyle = '#9fcbe6'; ctx.fillRect(x + 2, y + 3, 18, 2);
  }
  ctx.drawImage(_layer('arctic', W, H, _paintArctic), 0, 0);
  // пінгвін на айсбергу
  const px = 288 + Math.round(Math.sin(t * 3) * 1), py = 46;
  ctx.fillStyle = '#0b1626'; ctx.fillRect(px - 4, py - 1, 8, 11);
  ctx.fillStyle = '#1c2733'; ctx.fillRect(px - 3, py, 6, 9);
  ctx.fillStyle = '#f4fcff'; ctx.fillRect(px - 2, py + 3, 4, 6);
  ctx.fillStyle = '#ff9a2a'; ctx.fillRect(px + 3, py + 2, 2, 1); ctx.fillRect(px - 3, py + 9, 3, 1); ctx.fillRect(px + 1, py + 9, 3, 1);
  ctx.fillStyle = Math.floor(t * 0.7) % 4 === 0 ? '#1c2733' : '#fff'; ctx.fillRect(px + 1, py + 1, 1, 1);
  // сніг
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 20; i++) ctx.fillRect(Math.round((i * 29 + 11) % W + Math.sin(t + i) * 6), Math.round((t * 18 + i * 23) % H), 2, 2);
};
DECORS.abyss = (ctx, t, W, H) => {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 0, W, H);
  _rays(ctx, W, H, t, '#7ab8ff', 0.03);
  ctx.drawImage(_layer('abyss', W, H, _paintAbyss), 0, 0);
  // жерло: світіння й дим
  const vx = W - 92;
  ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4); ctx.fillStyle = '#ff7a3a'; ctx.fillRect(vx - 4, H - 36, 8, 4);
  ctx.globalAlpha = 0.12; ctx.fillRect(vx - 14, H - 46, 28, 20); ctx.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    const k = ((t * 0.4 + i / 7) % 1);
    ctx.fillStyle = 'rgba(255,170,100,' + (0.55 * (1 - k)) + ')';
    ctx.fillRect(Math.round(vx + Math.sin(t * 3 + i) * 5 + k * 6), Math.round(H - 38 - k * 140), 3, 3);
  }
  // планктон
  for (let i = 0; i < 26; i++) {
    if (Math.floor(t * 2 + i) % 3 === 0) continue;
    const x = (i * 53 + 7) % W + Math.sin(t * 0.7 + i) * 8, y = (i * 37 + 13) % H + Math.sin(t * 0.9 + i * 2) * 6;
    ctx.fillStyle = i % 3 === 1 ? 'rgba(255,120,220,0.8)' : 'rgba(90,255,230,0.8)';
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  }
  // світні медузи
  _jelly(ctx, 90 + Math.sin(t * 0.5) * 30, 110 + Math.sin(t * 0.9) * 10, t, 0, '#4fe3ff', '#e8fcff');
  _jelly(ctx, 290 + Math.sin(t * 0.4 + 2) * 26, 70 + Math.sin(t * 0.8 + 1) * 10, t, 1, '#ff7adf', '#ffe8f8');
  // вогник вудильника
  const lx = Math.round(180 + Math.sin(t * 0.6) * 60), ly = Math.round(150 + Math.sin(t * 1.1) * 10);
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff3a0'; ctx.fillRect(lx - 6, ly - 6, 13, 13); ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff3a0'; ctx.fillRect(lx - 1, ly - 1, 3, 3);
  // очі в темряві
  [[40, 230], [W - 38, 200]].forEach(([x, y], i) => {
    if ((Math.floor(t / 2) + i) % 5 < 2) { ctx.fillStyle = '#ffd54f'; ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 6, y, 2, 2); }
  });
};

const _decorPrev = drawDecor;
drawDecor = function (ctx, id, now, W, H) {
  const f = DECORS[id];
  if (f) f(ctx, now / 1000, W, H); else _decorPrev(ctx, id, now, W, H);
};

applyLang();
renderOpts();
