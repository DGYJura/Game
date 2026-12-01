// ================== v11: офлайн-нагорода, щоденний бонус, автозакидання ==================

// ---- Переклади ----
Object.assign(I18N.uk, {
  offTitle: 'ОФЛАЙН-НАГОРОДА', offAway: 'Тебе не було: {n}', dailyTitle: 'ЩОДЕННИЙ БОНУС', dailyDay: 'День {n} з 7',
  coinsWord: 'монет', spWord: 'очк.', autoOn: 'АВТО: ТАК', autoOff: 'АВТО: НІ',
  rescueTxt: 'ДРУГИЙ ШАНС!', critTxt: 'КРИТ!', uH: 'год', uM: 'хв',
  st_offline: 'Офлайн-дохід', st_crit: 'Критичний улов', st_rescue: 'Другий шанс', st_consol: 'Досвід за втечу',
});
Object.assign(I18N.en, {
  offTitle: 'OFFLINE REWARD', offAway: 'You were away: {n}', dailyTitle: 'DAILY BONUS', dailyDay: 'Day {n} of 7',
  coinsWord: 'coins', spWord: 'SP', autoOn: 'AUTO: ON', autoOff: 'AUTO: OFF',
  rescueTxt: 'SECOND CHANCE!', critTxt: 'CRIT!', uH: 'h', uM: 'm',
  st_offline: 'Offline income', st_crit: 'Critical catch', st_rescue: 'Second chance', st_consol: 'XP for escapes',
});
Object.assign(I18N.ru, {
  offTitle: 'ОФЛАЙН-НАГРАДА', offAway: 'Тебя не было: {n}', dailyTitle: 'ЕЖЕДНЕВНЫЙ БОНУС', dailyDay: 'День {n} из 7',
  coinsWord: 'монет', spWord: 'очк.', autoOn: 'АВТО: ДА', autoOff: 'АВТО: НЕТ',
  rescueTxt: 'ВТОРОЙ ШАНС!', critTxt: 'КРИТ!', uH: 'ч', uM: 'мин',
  st_offline: 'Офлайн-доход', st_crit: 'Критический улов', st_rescue: 'Второй шанс', st_consol: 'Опыт за побег',
});

function wrapGame(name, make) {
  const old = Game.prototype[name];
  if (typeof old === 'function') Game.prototype[name] = make(old);
}
function treeSum(key) {
  const o = Save.data ? Save.data.owned : {};
  let s = 0;
  CONFIG.tree.forEach(n => { if (o[n.id] && n.effect[key]) s += n.effect[key]; });
  return s;
}
function toast(title, name, rew, ms = 6000) {
  const box = $('achToasts');
  if (!box) return;
  const d = el('div', 'ach-toast ev-toast');
  d.append(el('div', 'at-title', title), el('div', 'at-name', name), el('div', 'at-rew', rew));
  box.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
function fmtAway(ms) {
  const h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return (h ? h + ' ' + t('uH') + ' ' : '') + m + ' ' + t('uM');
}
function refreshAfterReward() {
  if (typeof game !== 'undefined' && game.running) game.updateHUD();
  if (typeof screens !== 'undefined' && screens.hub && screens.hub.classList.contains('active')) renderHub();
  Ach.check();
}

// ================== ОФЛАЙН-НАГОРОДА ==================
const OFF_FISH_PER_MIN = 4;   

function avgReward(d) {
  const sea = seaById(d.sea || 'bay');
  let sw = 0, sp = 0, sx = 0;
  for (const id in sea.fish) {
    const f = fishById(id);
    if (!f) continue;
    const w = sea.fish[id];
    sw += w; sp += w * f.points; sx += w * f.xp;
  }
  if (!sw) return { c: 10, x: 5 };
  return { c: sp / sw * (sea.coinMul || 1) * (1 + treeSum('coins')), x: sx / sw * (sea.xpMul || 1) * (1 + treeSum('xp')) };
}

function claimOffline() {
  const d = Save.data;
  if (!d) return;
  const now = Date.now(), last = d.lastSeen || now;
  d.lastSeen = now;
  const eff = treeSum('offline'), cap = treeSum('offlineHours'), away = now - last;
  if (!(eff > 0) || away < 5 * 60e3) return;               
  const mins = Math.min(away / 36e5, cap) * 60;
  const a = avgReward(d);
  const coins = Math.round(mins * OFF_FISH_PER_MIN * a.c * eff);
  const xp = Math.round(mins * OFF_FISH_PER_MIN * a.x * eff * 0.5);
  if (coins <= 0) return;
  d.coins += coins;
  d.earned = (d.earned || 0) + coins;
  d.offlineClaims = (d.offlineClaims || 0) + 1;
  const ups = Level.add(xp);
  Save.save();
  toast(t('offTitle'), t('offAway', { n: fmtAway(away) }),
    '+' + coins + ' ' + t('coinsWord') + ', +' + xp + ' XP' + (ups ? ' (' + t('levelUp') + ')' : ''));
  refreshAfterReward();
}

setInterval(() => { if (Save.data && !document.hidden) Save.data.lastSeen = Date.now(); }, 4000);
function stampSeen() { if (Save.data) { Save.data.lastSeen = Date.now(); Save.save(); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) stampSeen(); else claimOffline(); });
window.addEventListener('pagehide', stampSeen);

// ================== ЩОДЕННИЙ БОНУС ==================
const _ymd = dt => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');

function claimDaily() {
  const d = Save.data;
  if (!d) return;
  const today = _ymd(new Date());
  if (d.daily === today) return;
  const yesterday = _ymd(new Date(Date.now() - 864e5));
  d.dailyStreak = d.daily === yesterday ? (d.dailyStreak || 0) + 1 : 1;
  d.daily = today;
  const day = ((d.dailyStreak - 1) % 7) + 1, mul = 1 + treeSum('dailyMul');
  const coins = Math.round((30 + 10 * d.level) * (0.6 + 0.4 * day) * mul);
  const sp = day === 7 ? Math.round(mul) : 0;               
  d.coins += coins; d.earned = (d.earned || 0) + coins; d.sp += sp;
  Save.save();
  toast(t('dailyTitle'), t('dailyDay', { n: day }), '+' + coins + ' ' + t('coinsWord') + (sp ? ', +' + sp + ' ' + t('spWord') : ''));
  refreshAfterReward();
}

const _showScreen11 = showScreen;
showScreen = function (name) {
  _showScreen11(name);
  if (name === 'hub' && Save.data) { claimDaily(); claimOffline(); }
};

// ================== АВТОЗАКИДАННЯ, ДРУГИЙ ШАНС, КРИТ ==================
wrapGame('enterIdle', old => function () {
  old.call(this);
  if (this.running && (this.mods.autoCast || 0) > 0 && Save.data && !Save.data.autoOff) {
    this.castTo(90 + Math.random() * 220, 70 + Math.random() * 110);
  }
});

wrapGame('failFight', old => function () {
  const m = this.mods || {}, ff = this.fightFish;
  if (ff && !ff._rescued && Math.random() < (m.rescue || 0)) {
    ff._rescued = true;
    this.fightRemaining = 1200;
    const p = this.getFightFishPos();
    this.floatTexts.push(new FloatText(p.x, p.y - 14, t('rescueTxt'), '#8ef07a'));
    return;
  }
  const type = this.currentFishType;
  old.call(this);
  if (type && (m.consolation || 0) > 0) {
    const xp = Math.max(1, Math.round(type.xp * m.consolation));
    Level.add(xp);
    Save.save();
    this.floatTexts.push(new FloatText(this.bobber.x, this.bobber.y - 26, '+' + xp + ' XP', '#8fd3ff'));
    this.updateHUD();
  }
});

wrapGame('winFight', old => function () {
  const type = this.currentFishType;
  old.call(this);
  const d = Save.data, m = this.mods || {};
  if (type && Math.random() < (m.crit || 0)) {
    const extra = 2 * Math.round(type.points * (1 + (m.coins || 0)));
    d.coins += extra;
    d.earned = (d.earned || 0) + extra;
    Save.save();
    this.floatTexts.push(new FloatText(this.bobber.x, this.bobber.y - 40, t('critTxt') + ' +' + extra, '#ff9ef0'));
    this.spawnSplash(this.bobber.x, this.bobber.y, 10, '#ff9ef0');
    this.updateHUD();
  }
});

// кнопка АВТО в панелі
const autoChip = el('span', 'chip auto-chip hidden');
autoChip.style.cursor = 'pointer';
autoChip.addEventListener('click', () => {
  if (!Save.data) return;
  Save.data.autoOff = !Save.data.autoOff;
  Save.save();
  refreshAutoChip();
});
$('hud').append(autoChip);
function refreshAutoChip() {
  const on = !!Save.data && (Stats.mods().autoCast || 0) > 0;
  autoChip.classList.toggle('hidden', !on);
  if (on) autoChip.textContent = Save.data.autoOff ? t('autoOff') : t('autoOn');
}
setInterval(refreshAutoChip, 1000);

// ================== ВИГЛЯД: табір біля човна ==================
const _lookGet11 = Look.get;
Look.get = () => Object.assign(_lookGet11(), {
  idle: Stats.tier('idle'), tactics: Stats.tier('tactics'), wisdom: Stats.tier('wisdom'),
});

const _drawRig11 = drawRig;
drawRig = function (...a) {
  const tip = _drawRig11(...a);
  const [ctx, bx, by, look, time] = a;
  if (look && look.idle > 0) {
    const w = 28 + (look.boat >= 1 ? 3 : 0), x = Math.round(bx) + w + 7, bob = Math.round(Math.sin(time / 500));
    const y = by + 4 + bob;
    ctx.fillStyle = '#1a0f08'; ctx.fillRect(x - 1, y - 1, 12, 10);
    ctx.fillStyle = '#a0673d'; ctx.fillRect(x, y, 10, 8);
    ctx.fillStyle = '#7b4a2d'; ctx.fillRect(x, y + 3, 10, 1); ctx.fillRect(x + 4, y, 1, 8);
    if (look.idle >= 2) {
      for (let r = 0; r < 4; r++) { ctx.fillStyle = r % 2 ? '#ffb199' : '#ff8a65'; ctx.fillRect(x + 4 - r, y - 5 + r, 2 + 2 * r, 1); }
    }
    if (look.idle >= 3) { ctx.fillStyle = '#263238'; ctx.fillRect(x + 11, y - 6, 1, 7); }
    if (look.idle >= 4 && Math.floor(time / 400) % 2) { ctx.fillStyle = '#ffe082'; ctx.fillRect(x + 10, y - 8, 3, 2); }
  }
  return tip;
};

// ================== БОНУСИ: нові рядки ==================
const _renderStats11 = renderStats;
renderStats = function () {
  _renderStats11();
  const m = Stats.mods(), list = $('statsBox').querySelector('.stat-list');
  if (!list) return;
  const pc = v => Math.round((v || 0) * 100) + '%';
  [
    ['st_offline', pc(m.offline) + ' / ' + (m.offlineHours || 0) + ' ' + t('uH'), 'zzz', '#a0b8ff', (m.offline || 0) > 0],
    ['st_crit', pc(m.crit), 'target', '#ff8a65', (m.crit || 0) > 0],
    ['st_rescue', pc(m.rescue), 'shield', '#ffd27a', (m.rescue || 0) > 0],
    ['st_consol', pc(m.consolation), 'shield', '#ffd27a', (m.consolation || 0) > 0],
  ].forEach(([key, val, icon, color, on]) => {
    const row = el('div', 'stat-row' + (on ? '' : ' zero'));
    row.append(iconCanvas(icon, on ? color : '#2f4660', 3), el('div', 'stat-name', t(key)), el('div', 'stat-val', val));
    list.appendChild(row);
  });
};

// ================== ДОСЯГНЕННЯ ==================
ACHIEVEMENTS.push(
  A('off1', d => d.offlineClaims || 0, 1, 1500, 1, ['Сплячий рибалка', 'Sleeping angler', 'Спящий рыбак'], ['Отримай офлайн-нагороду', 'Collect an offline reward', 'Получи офлайн-награду']),
  A('daily7', d => d.dailyStreak || 0, 7, 1000, 2, ['Постійний гість', 'Regular visitor', 'Постоянный гость'], ['Заходь у гру 7 днів поспіль', 'Play 7 days in a row', 'Заходи в игру 7 дней подряд']),
  A('idleAll', d => ['idle1', 'idle2', 'idle3', 'idle4'].filter(i => d.owned[i]).length, 4, 5000, 3, ['Табір готовий', 'Camp ready', 'Лагерь готов'], ['Купи всю гілку відпочинку', 'Buy the entire rest branch', 'Купи всю ветку отдыха'])
);

applyLang();
