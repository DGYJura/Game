const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

const screens = {};
document.querySelectorAll('.screen').forEach(s => { screens[s.id] = s; });
const game = new Game($('canvas'));
let indexScope = 'all';   // 'all' — лобі (усі слоти), 'slot' — поточний слот
let treeTab = 'coins';
let selNode = null, justBought = null;

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  if (name === 'slots') renderSlots();
  if (name === 'hub') renderHub();
  if (name === 'seas') renderSeas();
  if (name === 'tree') renderTree();
  if (name === 'index') renderIndex();
  if (name === 'settings') refreshLangButtons();
}

function go(name, btn) {
  game.stop();
  if (name === 'index' && btn && btn.dataset.scope) indexScope = btn.dataset.scope;
  showScreen(name);
  if (name === 'game') game.start();
}
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go, b)));

// ---- Мова ----
function refreshLangButtons() {
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === Save.lang));
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  Save.lang = b.dataset.lang; Save.save(); applyLang(); refreshLangButtons();
}));

// ---- Попередній перегляд човна (вода поточного моря) ----
function drawPreview(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const water = (Save.data ? seaById(Save.data.sea) : CONFIG.seas[0]).water;
  [0, 1, 2, 3].forEach(i => { ctx.fillStyle = water[i]; ctx.fillRect(0, i * 25, canvas.width, 25); });
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let y = 20; y < 90; y += 26) for (let x = (y * 3) % 30; x < canvas.width; x += 30) ctx.fillRect(x, y, 9, 2);
  drawRig(ctx, 78, 70, Look.get(), performance.now(), 0);
}

// ---- Слоти ----
function renderSlots() {
  const list = $('slotList');
  list.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = Save.slots[i];
    const row = el('div', 'slot-row' + (s ? '' : ' empty'));
    const info = el('div', 'slot-info');
    info.appendChild(el('div', 's-name', t('slotN', { n: i + 1 })));
    if (s) {
      const day = Math.floor(s.minutes / 1440) + 1;
      const nodes = CONFIG.tree.filter(n => s.owned[n.id]).length;
      info.appendChild(el('div', 's-desc', `${t('level')} ${s.level} | ${t('day')} ${day} | ${t('caught')}: ${s.total}`));
      const c = el('div', 's-desc gold'); c.append(el('i', 'coin'), ' ' + s.coins + ' | ' + t('nodes') + ' ' + nodes + '/' + CONFIG.tree.length);
      info.appendChild(c);
    } else info.appendChild(el('div', 's-desc dim', t('emptySlot')));

    const btns = el('div', 'slot-btns');
    const main = el('button', 'btn small', s ? t('continue') : t('newGame'));
    main.addEventListener('click', () => { Save.select(i); selNode = null; go('hub'); });
    btns.appendChild(main);
    if (s) {
      const del = el('button', 'btn small red', t('del'));
      let armed = false;
      del.addEventListener('click', () => {
        if (!armed) { armed = true; del.textContent = t('sure'); setTimeout(() => { armed = false; del.textContent = t('del'); }, 2500); }
        else { Save.remove(i); renderSlots(); }
      });
      btns.appendChild(del);
    }
    row.append(info, btns);
    list.appendChild(row);
  }
}

// ---- Хаб слота ----
function nodeState(n) {
  const d = Save.data;
  if (d.owned[n.id]) return 'own';
  if (!n.requires.every(r => r === 'root' || d.owned[r])) return 'locked';
  return (n.cur === 'sp' ? d.sp : d.coins) >= n.cost ? 'avail afford' : 'avail';
}

function renderHub() {
  const d = Save.data;
  $('hubTitle').textContent = t('slotN', { n: Save.cur + 1 });
  $('hubStats').textContent = `${t('day')} ${Math.floor(d.minutes / 1440) + 1} | ${t('caught')}: ${d.total}`;
  $('hubLvl').textContent = `${t('level')} ${d.level}`;
  $('hubXp').style.width = Level.pct(d) + '%';
  $('hubCoins').textContent = d.coins;
  $('hubSp').textContent = d.sp;
  $('hubSea').textContent = tr(seaById(d.sea).name);
  drawPreview($('hubPreview'));
  $('hubUpg').classList.toggle('alert', CONFIG.tree.some(n => nodeState(n) === 'avail afford'));
}

// ---- Моря: список з рибами, умовами розблокування та бонусами ----
function seaBonusLines(s) {
  const lines = [];
  if (s.rare) lines.push(t('seaRare', { n: Math.round(s.rare * 100) }));
  if (s.coinMul !== 1) lines.push(t('seaCoins', { n: s.coinMul }));
  if (s.xpMul !== 1) lines.push(t('seaXp', { n: s.xpMul }));
  return lines.length ? lines : [t('seaNoBonus')];
}

function drawSeaPreview(canvas, s) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const bh = canvas.height / s.water.length;
  s.water.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.floor(i * bh), canvas.width, Math.ceil(bh)); });
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  for (let y = 10; y < canvas.height; y += 16) for (let x = (y * 7) % 24; x < canvas.width; x += 24) ctx.fillRect(x, y, 8, 2);
  // три найрідкісніші риби цього моря
  const rarest = Object.keys(s.fish).sort((a, b) => s.fish[a] - s.fish[b]).slice(0, 3).map(fishById);
  rarest.forEach((f, i) => drawSprite(ctx, f.sprite, 24 + i * 36, 20 + (i % 2) * 22, 2, f.color, 1));
}

function renderSeas() {
  const d = Save.data;
  $('seasCoins').textContent = d.coins;
  $('seasLvl').textContent = d.level;
  const list = $('seaList');
  list.innerHTML = '';
  CONFIG.seas.forEach(s => {
    const owned = !!d.seas[s.id], cur = d.sea === s.id;
    const card = el('div', 'sea-card' + (cur ? ' cur' : '') + (owned ? '' : ' locked'));

    const head = el('div', 'sea-head');
    const prev = el('canvas', 'pix sea-prev'); prev.width = 120; prev.height = 64;
    drawSeaPreview(prev, s);
    const info = el('div', 'sea-info');
    info.append(el('div', 's-name', tr(s.name)), el('div', 's-desc', tr(s.desc)));
    seaBonusLines(s).forEach(l => info.appendChild(el('div', 'sea-bonus', l)));
    if (!owned) info.appendChild(el('div', 's-desc gold', t('reqs', { lvl: s.minLevel, n: s.price })));
    head.append(prev, info);
    card.appendChild(head);

    card.appendChild(el('div', 's-desc dim', t('canCatch')));
    const fl = el('div', 'sea-fish');
    Object.keys(s.fish).sort((a, b) => s.fish[b] - s.fish[a]).forEach(id => {
      const f = fishById(id);
      const chip = el('div', 'fchip');
      chip.style.boxShadow = 'inset 0 0 0 2px ' + RARITY[f.rarity].color;
      chip.appendChild(spriteCanvas(f, 2, false));
      const nm = el('span', 'fchip-name', fishName(f)); nm.style.color = RARITY[f.rarity].color;
      chip.appendChild(nm);
      if (f.when) chip.appendChild(iconCanvas(f.when === 'night' ? 'moon' : 'sun', f.when === 'night' ? '#cfe3ff' : '#ffd54f', 2));
      fl.appendChild(chip);
    });
    card.appendChild(fl);

    let label, disabled = false, act = null;
    if (cur) { label = t('current'); disabled = true; }
    else if (owned) { label = t('select'); act = () => { d.sea = s.id; Save.save(); renderSeas(); }; }
    else if (d.level < s.minLevel) { label = t('needLevel', { n: s.minLevel }); disabled = true; }
    else if (d.coins < s.price) { label = t('noCoins'); disabled = true; }
    else {
      label = t('buyFor', { n: s.price });
      act = () => { d.coins -= s.price; d.seas[s.id] = true; d.sea = s.id; Save.save(); renderSeas(); };
    }
    const btn = el('button', 'btn small' + (owned || !disabled ? '' : ' blue'), label);
    btn.disabled = disabled;
    if (act) btn.addEventListener('click', act);
    card.appendChild(btn);
    list.appendChild(card);
  });
}

// ---- Дерево прокачки (дві вкладки: монети / рівень) ----
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
  treeTab = b.dataset.tab; selNode = null; renderTree();
}));

function renderTree() {
  const CW = 120, CH = 96, d = Save.data;
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === treeTab));
  const isStats = treeTab === 'stats';
  $('treeWrap').classList.toggle('hidden', isStats);
  $('statsBox').classList.toggle('hidden', !isStats);
  if (isStats) {
    $('treeCoins').textContent = d.coins; $('treeSp').textContent = d.sp;
    drawPreview($('treePreview'));
    renderStats();
    return;
  }
  const nodes = CONFIG.tree.filter(n => n.tab === treeTab);
  const rows = Math.max(...nodes.map(n => n.row)) + 1, rootRow = Math.floor(rows / 2);

  const box = $('treeBox');
  box.innerHTML = '';
  box.style.width = (5 * CW) + 'px';
  box.style.height = (rows * CH) + 'px';

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', 5 * CW); svg.setAttribute('height', rows * CH);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const byId = { root: { id: 'root', col: 0, row: rootRow } };
  nodes.forEach(n => { byId[n.id] = n; });
  const pos = n => ({ x: n.col * CW + 60, y: n.row * CH + 26 });

  nodes.forEach(n => n.requires.forEach(r => {
    const p = pos(byId[r]), c = pos(n);
    const x1 = p.x + 26, x2 = c.x - 26, xm = Math.round((x1 + x2) / 2);
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', `M${x1} ${p.y}H${xm}V${c.y}H${x2}`);
    path.setAttribute('fill', 'none'); path.setAttribute('stroke-width', '4');
    path.setAttribute('stroke', d.owned[n.id] ? '#f0cf7a' : '#2a5f86');
    svg.appendChild(path);
  }));
  box.appendChild(svg);

  const place = (n, state, canvasEl, label, onClick) => {
    const b = el('button', 'node ' + state + (selNode === n.id ? ' sel' : '') + (justBought === n.id ? ' pop' : ''));
    b.style.left = (n.col * CW + 4) + 'px';
    b.style.top = (n.row * CH) + 'px';
    const nb = el('div', 'nbox'); nb.appendChild(canvasEl);
    b.append(nb, el('div', 'nlabel', label));
    if (onClick) b.addEventListener('click', onClick);
    box.appendChild(b);
  };

  place(byId.root, 'own', spriteCanvas({ sprite: 'round', color: '#ffd54f' }, 3, false), '', null);
  nodes.forEach(n => {
    const st = nodeState(n);
    place(n, st, iconCanvas(n.icon, st === 'locked' ? '#2f4660' : n.color, 4), tr(n.name), () => { selNode = n.id; renderTree(); });
  });
  justBought = null;

  $('treeCoins').textContent = d.coins;
  $('treeSp').textContent = d.sp;
  drawPreview($('treePreview'));
  renderTreeInfo();
}

function renderTreeInfo() {
  const info = $('treeInfo');
  info.innerHTML = '';
  const n = CONFIG.tree.find(x => x.id === selNode);
  if (!n) { info.appendChild(el('div', 's-desc dim', t('pickNode'))); return; }
  const st = nodeState(n);
  info.appendChild(el('div', 's-name', tr(n.name)));
  info.appendChild(el('div', 's-desc', tr(n.desc)));
  const price = el('div', 's-desc gold');
  price.append(t('cost') + ': ', el('i', n.cur === 'sp' ? 'spi' : 'coin'), ' ' + n.cost);
  info.appendChild(price);

  let label, disabled = true;
  if (st === 'own') label = t('owned');
  else if (st === 'locked') label = t('locked', { n: tr(CONFIG.tree.find(x => x.id === n.requires[0]).name) });
  else if (st === 'avail') label = n.cur === 'sp' ? t('noPoints') : t('noCoins');
  else { label = t('buy'); disabled = false; }
  const btn = el('button', 'btn small', label);
  btn.disabled = disabled;
  btn.addEventListener('click', () => {
    const d = Save.data;
    if (d.owned[n.id] || (n.cur === 'sp' ? d.sp : d.coins) < n.cost) return;
    if (n.cur === 'sp') d.sp -= n.cost; else d.coins -= n.cost;
    d.owned[n.id] = true;
    Save.save();
    justBought = n.id;
    renderTree();
  });
  info.appendChild(btn);
}

// ---- Індекс риб ----
function renderIndex() {
  const counts = {};
  if (indexScope === 'all') {
    Save.slots.forEach(s => { if (s) for (const id in s.index) counts[id] = (counts[id] || 0) + s.index[id].count; });
    $('indexScope').textContent = t('indexAll');
  } else {
    for (const id in Save.data.index) counts[id] = Save.data.index[id].count;
    $('indexScope').textContent = t('slotN', { n: Save.cur + 1 });
  }
  $('indexBack').dataset.go = indexScope === 'all' ? 'menu' : 'hub';

  const grid = $('indexGrid');
  grid.innerHTML = '';
  let found = 0;
  CONFIG.fishTypes.forEach(f => {
    const cnt = counts[f.id];
    if (cnt) found++;
    const card = el('div', 'card' + (cnt ? '' : ' locked'));
    card.appendChild(spriteCanvas(f, 4, !cnt));
    card.appendChild(el('div', 'c-name', cnt ? fishName(f) : '???'));
    if (cnt) {
      const col = RARITY[f.rarity].color;
      card.style.boxShadow = 'inset 0 0 0 2px ' + col;
      const r = el('div', 'rar', t('r_' + f.rarity)); r.style.color = col;
      card.appendChild(r);
      card.appendChild(el('div', 'c-desc', tr(f.desc)));
      card.appendChild(el('div', 'c-line', t('caughtCount', { n: cnt })));
      card.appendChild(el('div', 'c-line gold', t('worth', { n: f.points })));
      card.appendChild(el('div', 'c-line', t('xpLine', { n: f.xp })));
      const where = CONFIG.seas.filter(s => s.fish[f.id]).map(s => tr(s.name)).join(', ');
      if (where) card.appendChild(el('div', 'c-line dim', t('inSeas', { n: where })));
      if (f.when) card.appendChild(el('div', 'c-line dim', t('when_' + f.when)));
    }
    grid.appendChild(card);
  });
  $('indexCount').textContent = found + ' / ' + CONFIG.fishTypes.length;
}

// ---- Старт ----
applyLang();
const mf = $('menuFish').getContext('2d');
mf.imageSmoothingEnabled = false;
drawSprite(mf, 'round', 48, 24, 6, '#ffd54f');
window.addEventListener('pagehide', () => { if (game.running) game.persist(); });
