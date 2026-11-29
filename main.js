const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

const screens = {};
document.querySelectorAll('.screen').forEach(s => { screens[s.id] = s; });

const canvas = $('canvas');
const game = new Game(canvas);

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  if (name === 'index') renderIndex();
  if (name === 'shop') renderShop();
  if (name === 'settings') refreshLangButtons();
}

function go(name) {
  game.stop();
  showScreen(name);
  if (name === 'game') game.start();
}

document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));

// ---- Мова ----
function refreshLangButtons() {
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === Save.data.lang));
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  Save.data.lang = b.dataset.lang;
  Save.save();
  applyLang();
  refreshLangButtons();
}));

// ---- Індекс риб ----
function renderIndex() {
  const grid = $('indexGrid');
  grid.innerHTML = '';
  let found = 0;
  CONFIG.fishTypes.forEach(f => {
    const rec = Save.data.index[f.id];
    if (rec) found++;
    const card = el('div', 'card' + (rec ? '' : ' locked'));
    card.appendChild(spriteCanvas(f, 4, !rec));
    card.appendChild(el('div', 'c-name', rec ? fishName(f) : '???'));
    if (rec) {
      card.appendChild(el('div', 'c-line', t('caughtCount', { n: rec.count })));
      card.appendChild(el('div', 'c-line gold', t('worth', { n: f.points })));
      if (f.when) card.appendChild(el('div', 'c-line dim', t('when_' + f.when)));
    }
    grid.appendChild(card);
  });
  $('indexCount').textContent = found + ' / ' + CONFIG.fishTypes.length;
}

// ---- Магазин ----
function renderShop() {
  $('shopCoins').textContent = Save.data.coins;
  const list = $('shopList');
  list.innerHTML = '';
  ['rod', 'line', 'bait'].forEach(k => {
    const lvl = Save.data[k], max = CONFIG.maxLevel, cost = upgradeCost(k, lvl);
    const row = el('div', 'shop-row');
    const info = el('div', 'shop-info');
    info.append(el('div', 's-name', t(k)), el('div', 's-desc', t(k + 'Desc')));
    const pips = el('div', 'pips');
    for (let i = 0; i < max; i++) pips.appendChild(el('span', 'pip' + (i < lvl ? ' on' : '')));
    info.appendChild(pips);
    const btn = el('button', 'btn small', lvl >= max ? t('maxLvl') : t('buy') + ' ' + cost);
    btn.disabled = lvl >= max || Save.data.coins < cost;
    btn.addEventListener('click', () => {
      if (Save.data.coins < cost || lvl >= max) return;
      Save.data.coins -= cost;
      Save.data[k]++;
      Save.save();
      renderShop();
    });
    row.append(info, btn);
    list.appendChild(row);
  });
}

// ---- Старт ----
(function init() {
  applyLang();
  const mf = $('menuFish').getContext('2d');
  mf.imageSmoothingEnabled = false;
  drawSprite(mf, 'round', 48, 24, 6, '#ffd54f');
})();
