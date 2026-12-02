// ================== v12: онлайн-лідерборд, профілі та друзі (Firebase) ==================
// Цей файл САМ створює свій інтерфейс і стилі. Замінює старий v12.js повністю.
(function () {
  const FB_URL = 'https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js';
  const NAME_RE = /^[\p{L}\p{N}_ -]{2,15}$/u;   // літери, цифри, _ - пробіл, 2–15 символів
  const ONLINE_MS = 2 * 60 * 1000;               // «онлайн», якщо оновлювався менше 2 хв тому
  const BEST_UNIT = '';                          // одиниця рекорду, напр. ' кг'
  const $id = id => document.getElementById(id);
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

  // ---------- Переклади ----------
  Object.assign(I18N.uk, {
    lbBtn: 'Лідерборд', lbTitle: 'Топ гравців', lbNick: 'Твій нік', lbNickPh: 'Введи нік', lbSave: 'Зберегти',
    nickBad: 'Нік: 2–15 символів (літери, цифри, _ - пробіл)', nickTaken: 'Цей нік уже зайнятий', nickSaved: 'Нік збережено!',
    nickNeed: 'Введи нік, щоб потрапити в таблицю', nickNoData: 'Спершу створи слот і зіграй, тоді з’явишся в таблиці',
    scopeAll: 'Усі', scopeFriends: 'Друзі', sCatches: 'Улови', sLevel: 'Рівень', sSpecies: 'Види', sBest: 'Рекорд',
    lbSearch: 'Пошук гравця…', lbRefresh: 'Оновити', lbLoading: 'Завантаження…', lbEmpty: 'Поки нікого немає. Стань першим!',
    lbEmptyFriends: 'Друзів поки немає. Натисни зірку біля гравця або додай за ніком.', lbNone: 'Нікого не знайдено',
    lbErr: 'Немає зв’язку з сервером', lbMe: 'Твоє місце: #{r} з {n}', you: 'ти', online: 'онлайн',
    agoNow: 'щойно', agoM: '{n} хв тому', agoH: '{n} год тому', agoD: '{n} дн тому',
    friendAddPh: 'Нік друга', friendAdd: 'Додати', friendAdded: 'Друга додано!', friendNotFound: 'Гравця з таким ніком не знайдено',
    friendSelf: 'Це ти :)', friendAddBtn: 'Додати в друзі', friendDel: 'Видалити з друзів',
    pSpecies: 'Види риб', pBest: 'Рекорд', pSea: 'Море', pSeen: 'Був у грі', pCatches: 'Улови',
  });
  Object.assign(I18N.en, {
    lbBtn: 'Leaderboard', lbTitle: 'Top players', lbNick: 'Your nickname', lbNickPh: 'Enter nickname', lbSave: 'Save',
    nickBad: 'Nickname: 2–15 chars (letters, digits, _ - space)', nickTaken: 'This nickname is taken', nickSaved: 'Nickname saved!',
    nickNeed: 'Enter a nickname to appear in the table', nickNoData: 'Create a slot and play first to appear in the table',
    scopeAll: 'All', scopeFriends: 'Friends', sCatches: 'Catches', sLevel: 'Level', sSpecies: 'Species', sBest: 'Record',
    lbSearch: 'Search player…', lbRefresh: 'Refresh', lbLoading: 'Loading…', lbEmpty: 'Nobody here yet. Be the first!',
    lbEmptyFriends: 'No friends yet. Tap the star next to a player or add by nickname.', lbNone: 'Nobody found',
    lbErr: 'Cannot reach the server', lbMe: 'Your rank: #{r} of {n}', you: 'you', online: 'online',
    agoNow: 'just now', agoM: '{n} min ago', agoH: '{n} h ago', agoD: '{n} d ago',
    friendAddPh: 'Friend’s nickname', friendAdd: 'Add', friendAdded: 'Friend added!', friendNotFound: 'No player with that nickname',
    friendSelf: 'That’s you :)', friendAddBtn: 'Add friend', friendDel: 'Remove friend',
    pSpecies: 'Fish species', pBest: 'Record', pSea: 'Sea', pSeen: 'Last seen', pCatches: 'Catches',
  });
  Object.assign(I18N.ru, {
    lbBtn: 'Лидерборд', lbTitle: 'Топ игроков', lbNick: 'Твой ник', lbNickPh: 'Введи ник', lbSave: 'Сохранить',
    nickBad: 'Ник: 2–15 символов (буквы, цифры, _ - пробел)', nickTaken: 'Этот ник уже занят', nickSaved: 'Ник сохранён!',
    nickNeed: 'Введи ник, чтобы попасть в таблицу', nickNoData: 'Сначала создай слот и поиграй, тогда появишься в таблице',
    scopeAll: 'Все', scopeFriends: 'Друзья', sCatches: 'Уловы', sLevel: 'Уровень', sSpecies: 'Виды', sBest: 'Рекорд',
    lbSearch: 'Поиск игрока…', lbRefresh: 'Обновить', lbLoading: 'Загрузка…', lbEmpty: 'Пока никого нет. Стань первым!',
    lbEmptyFriends: 'Друзей пока нет. Нажми звезду рядом с игроком или добавь по нику.', lbNone: 'Никого не найдено',
    lbErr: 'Нет связи с сервером', lbMe: 'Твоё место: #{r} из {n}', you: 'ты', online: 'онлайн',
    agoNow: 'только что', agoM: '{n} мин назад', agoH: '{n} ч назад', agoD: '{n} дн назад',
    friendAddPh: 'Ник друга', friendAdd: 'Добавить', friendAdded: 'Друг добавлен!', friendNotFound: 'Игрок с таким ником не найден',
    friendSelf: 'Это ты :)', friendAddBtn: 'Добавить в друзья', friendDel: 'Удалить из друзей',
    pSpecies: 'Виды рыб', pBest: 'Рекорд', pSea: 'Море', pSeen: 'Был в игре', pCatches: 'Уловы',
  });

  // ---------- Стилі ----------
  const css = mk('style');
  css.id = 'v12-css';
  css.textContent = `
  #leaderboard .nick-box { width:100%; max-width:560px; display:flex; flex-direction:column; align-items:center; gap:8px;
    background:#0a1a2c; border:4px solid #000; box-shadow:inset 0 0 0 2px #2a5f86; padding:14px; }
  .nick-row { display:flex; gap:8px; width:100%; justify-content:center; flex-wrap:wrap; }
  .nick-row .pix-input { margin:0; flex:1 1 180px; max-width:none; }
  .nick-status { font-size:8px; line-height:1.6; min-height:14px; color:#ffd54f; }
  .nick-status.ok { color:#8ef07a; } .nick-status.err { color:#ff8a80; }
  .pix-input.small { font-size:9px; max-width:560px; margin:0; }
  .lb-me { font-size:9px; color:#8ef07a; min-height:14px; }
  .lb-list { max-height:none; overflow:visible; margin-bottom:6px; }
  .lb-row { cursor:pointer; min-width:0; }
  .lb-row:hover { filter:brightness(1.12); }
  .lb-rank { width:34px; text-align:center; font-size:10px; color:#8fb4d0; flex:none; }
  .lb-rank.m1 { color:#ffd54f; } .lb-rank.m2 { color:#cfd8dc; } .lb-rank.m3 { color:#d08a4a; }
  .lb-dot { width:8px; height:8px; background:#34465a; border:2px solid #000; flex:none; }
  .lb-dot.on { background:#7bd16a; }
  .lb-name { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .lb-score { flex:none; }
  .lb-lvl { flex:none; }
  .lb-star { background:none; border:0; cursor:pointer; padding:2px; flex:none; line-height:0; }
  .lb-star canvas { image-rendering:pixelated; }
  .lb-star:hover { filter:brightness(1.4); }
  #lbFriendAdd { width:100%; max-width:560px; display:flex; flex-direction:column; gap:6px; align-items:center; }
  #lbProfile .profile-box { gap:6px; }
  @media (max-width:600px) { .lb-row { font-size:9px; padding:8px; gap:6px; } .lb-lvl { display:none; } }
  `;
  document.head.appendChild(css);

  // ---------- Особистість гравця ----------
  let playerId = localStorage.getItem('fishing_player_id');
  if (!playerId) { playerId = 'player_' + Math.random().toString(36).slice(2, 10); localStorage.setItem('fishing_player_id', playerId); }
  let playerName = localStorage.getItem('fishing_player_name') || '';
  if (playerName === 'Безіменний') playerName = '';
  let friends = [];
  try { friends = JSON.parse(localStorage.getItem('fishing_friends') || '[]'); } catch (e) {}
  const saveFriends = () => localStorage.setItem('fishing_friends', JSON.stringify(friends));
  const nameKey = n => n.trim().toLowerCase().replace(/\s+/g, '_');
  const cleanName = s => s.replace(/\s+/g, ' ').trim();

  // ---------- Firebase ----------
  let _fb = null;
  const FB = () => window.__FB || _fb || (_fb = import(FB_URL));
  const dbReady = () => !!window.db;

  async function claimName(name) {
    const { ref, runTransaction } = await FB();
    const key = nameKey(name);
    const r = await runTransaction(ref(window.db, 'names/' + key), cur => (cur === null || cur === playerId) ? playerId : undefined);
    if (!r.committed) return false;
    const old = localStorage.getItem('fishing_name_key');
    if (old && old !== key) {                                   // звільняємо старий нік
      try { await runTransaction(ref(window.db, 'names/' + old), cur => cur === playerId ? null : undefined); } catch (e) {}
    }
    localStorage.setItem('fishing_name_key', key);
    return true;
  }

  // найкращий слот гравця (за кількістю уловів) — з нього беремо дані для таблиці
  function bestSlot() {
    let best = null;
    (Save.slots || []).forEach(s => { if (s && (!best || (s.total || 0) > (best.total || 0))) best = s; });
    return best;
  }
  function snapshotOf(s) {
    const keep = Save.data;
    let look = {};
    Save.data = s;
    try { look = Look.get(); } catch (e) {}
    Save.data = keep;
    const L = {};
    Object.keys(look).forEach(k => { if (typeof look[k] === 'number') L[k] = look[k]; });
    let best = 0;
    for (const id in (s.index || {})) best = Math.max(best, +s.index[id].best || 0);
    return {
      name: playerName,
      score: s.total || 0,
      level: s.level || 1,
      species: Object.keys(s.index || {}).filter(k => s.index[k].count > 0).length,
      ach: Object.keys(s.ach || {}).length,
      bestFish: best,
      sea: s.sea || 'bay',
      look: L,
      updated: Date.now(),
    };
  }

  let lastPush = 0;
  async function pushScore(force) {
    if (!dbReady() || !playerName) return false;
    const s = bestSlot();
    if (!s) return false;
    if (!force && Date.now() - lastPush < 10000) return false;
    try {
      const { ref, set } = await FB();
      await set(ref(window.db, 'leaderboard/' + playerId), snapshotOf(s));
      lastPush = Date.now();
      return true;
    } catch (e) { console.warn('❌ Firebase write error:', e); return false; }
  }

  async function fetchTop() {
    const { ref, get, query, orderByChild, limitToLast } = await FB();
    const snap = await get(query(ref(window.db, 'leaderboard'), orderByChild('score'), limitToLast(100)));
    const list = [];
    snap.forEach(c => { const v = c.val(); if (v && typeof v === 'object') list.push(Object.assign({ id: c.key }, v)); });
    return list;
  }
  async function fetchOne(id) {
    try {
      const { ref, get } = await FB();
      const s = await get(ref(window.db, 'leaderboard/' + id));
      return s.exists() ? Object.assign({ id }, s.val()) : null;
    } catch (e) { return null; }
  }

  // ---------- Стан екрана ----------
  const view = { scope: 'all', sort: 'score', q: '' };
  let cache = [], cacheAt = 0, loading = false, failed = false, lbBack = 'menu', current = null;

  const SORTS = [['score', 'sCatches'], ['level', 'sLevel'], ['species', 'sSpecies'], ['bestFish', 'sBest']];
  const isOnline = p => p.id === playerId || Date.now() - (p.updated || 0) < ONLINE_MS;
  function ago(ts) {
    const m = Math.floor((Date.now() - (ts || 0)) / 60000);
    if (m < 1) return t('agoNow');
    if (m < 60) return t('agoM', { n: m });
    if (m < 1440) return t('agoH', { n: Math.floor(m / 60) });
    return t('agoD', { n: Math.floor(m / 1440) });
  }
  const bestStr = p => +(+p.bestFish || 0).toFixed(2) + BEST_UNIT;
  function valueOf(p) {
    if (view.sort === 'level') return 'LV' + (p.level || 1);
    if (view.sort === 'species') return (p.species || 0) + '/' + CONFIG.fishTypes.length;
    if (view.sort === 'bestFish') return bestStr(p);
    return String(p.score || 0);
  }

  // ---------- Побудова інтерфейсу ----------
  const lb = $id('leaderboard');
  lb.innerHTML = `
    <h2 data-i18n="lbTitle"></h2>
    <div class="nick-box">
      <p class="gold" data-i18n="lbNick"></p>
      <div class="nick-row">
        <input type="text" id="playerNameInput" class="pix-input" maxlength="15" autocomplete="off" spellcheck="false">
        <button id="nickSave" class="btn small" data-i18n="lbSave"></button>
      </div>
      <p id="nickStatus" class="nick-status"></p>
    </div>
    <div class="tabs" id="lbScope"></div>
    <div class="tabs" id="lbSort"></div>
    <input type="text" id="lbSearch" class="pix-input small" maxlength="15" autocomplete="off">
    <div id="lbFriendAdd" class="hidden">
      <div class="nick-row"><input type="text" id="friendInput" class="pix-input small" maxlength="15" autocomplete="off">
        <button id="friendBtn" class="btn small blue" data-i18n="friendAdd"></button></div>
      <p id="friendStatus" class="nick-status"></p>
    </div>
    <p id="lbMe" class="lb-me"></p>
    <div id="lbList" class="lb-list"></div>
    <div class="row">
      <button id="lbRefresh" class="btn small blue" data-i18n="lbRefresh"></button>
      <button id="lbBack" class="btn small sand" data-go="menu" data-i18n="back"></button>
    </div>`;

  const nameInput = $id('playerNameInput'), nickBtn = $id('nickSave'), nickStatus = $id('nickStatus');
  const setStatus = (el, text, cls) => { el.textContent = text || ''; el.className = 'nick-status' + (cls ? ' ' + cls : ''); };

  function buildTabs() {
    const sc = $id('lbScope'), so = $id('lbSort');
    sc.innerHTML = ''; so.innerHTML = '';
    [['all', 'scopeAll'], ['friends', 'scopeFriends']].forEach(([k, key]) => {
      const b = mk('button', 'btn small blue tab' + (view.scope === k ? ' on' : ''), t(key));
      b.addEventListener('click', () => { view.scope = k; buildTabs(); refresh(false); });
      sc.appendChild(b);
    });
    SORTS.forEach(([k, key]) => {
      const b = mk('button', 'btn small blue tab' + (view.sort === k ? ' on' : ''), t(key));
      b.addEventListener('click', () => { view.sort = k; buildTabs(); render(); });
      so.appendChild(b);
    });
    $id('lbFriendAdd').classList.toggle('hidden', view.scope !== 'friends');
    nameInput.placeholder = t('lbNickPh');
    $id('lbSearch').placeholder = t('lbSearch');
    $id('friendInput').placeholder = t('friendAddPh');
  }

  // ---------- Збереження ніку ----------
  async function saveNick() {
    const raw = cleanName(nameInput.value);
    if (!NAME_RE.test(raw)) return setStatus(nickStatus, t('nickBad'), 'err');
    if (!dbReady()) return setStatus(nickStatus, t('lbErr'), 'err');
    nickBtn.disabled = true;
    setStatus(nickStatus, t('lbLoading'));
    try {
      if (!(await claimName(raw))) { setStatus(nickStatus, t('nickTaken'), 'err'); return; }
      playerName = raw;
      localStorage.setItem('fishing_player_name', raw);
      nameInput.value = raw;
      if (!bestSlot()) setStatus(nickStatus, t('nickSaved') + ' ' + t('nickNoData'), 'ok');
      else setStatus(nickStatus, t('nickSaved'), 'ok');
      await pushScore(true);
      await refresh(true);
    } catch (e) {
      console.warn('❌ Nick error:', e);
      setStatus(nickStatus, t('lbErr'), 'err');
    } finally { nickBtn.disabled = false; }
  }
  nickBtn.addEventListener('click', saveNick);
  nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveNick(); } });

  // ---------- Друзі ----------
  function toggleFriend(id) {
    const i = friends.indexOf(id);
    if (i >= 0) friends.splice(i, 1); else friends.push(id);
    saveFriends();
    render();
    if (current && current.id === id) fillProfile();
  }
  async function addFriendByName() {
    const st = $id('friendStatus');
    const name = cleanName($id('friendInput').value);
    if (!NAME_RE.test(name)) return setStatus(st, t('nickBad'), 'err');
    if (!dbReady()) return setStatus(st, t('lbErr'), 'err');
    setStatus(st, t('lbLoading'));
    try {
      const { ref, get } = await FB();
      const id = (await get(ref(window.db, 'names/' + nameKey(name)))).val();
      if (!id) return setStatus(st, t('friendNotFound'), 'err');
      if (id === playerId) return setStatus(st, t('friendSelf'), 'err');
      const p = await fetchOne(id);
      if (!p) return setStatus(st, t('friendNotFound'), 'err');
      if (!friends.includes(id)) { friends.push(id); saveFriends(); }
      if (!cache.find(x => x.id === id)) cache.push(p);
      $id('friendInput').value = '';
      setStatus(st, t('friendAdded'), 'ok');
      render();
    } catch (e) { setStatus(st, t('lbErr'), 'err'); }
  }
  $id('friendBtn').addEventListener('click', addFriendByName);
  $id('friendInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addFriendByName(); } });

  // ---------- Список ----------
  async function refresh(force) {
    if (!force && cache.length && Date.now() - cacheAt < 20000) { render(); return; }
    if (loading) return;
    loading = true; render();
    try {
      if (!dbReady()) throw new Error('no db');
      const list = await fetchTop();
      const have = new Set(list.map(p => p.id));
      const extra = await Promise.all(friends.filter(id => !have.has(id)).map(fetchOne));
      extra.forEach(p => p && list.push(p));
      cache = list; cacheAt = Date.now(); failed = false;
    } catch (e) { console.warn('❌ Firebase read error:', e); failed = true; }
    loading = false; render();
  }

  function rowFor(p, rank) {
    const isMe = p.id === playerId, isFr = friends.includes(p.id);
    const r = mk('div', 'lb-row' + (isMe ? ' me' : ''));
    const dot = mk('span', 'lb-dot' + (isOnline(p) ? ' on' : ''));
    r.append(mk('div', 'lb-rank' + (rank <= 3 ? ' m' + rank : ''), '#' + rank), dot,
      mk('div', 'lb-name', (p.name || '???') + (isMe ? ' (' + t('you') + ')' : '')),
      mk('div', 'lb-score', valueOf(p)));
    if (view.sort !== 'level') r.append(mk('div', 'lb-lvl', 'LV' + (p.level || 1)));
    if (!isMe) {
      const b = mk('button', 'lb-star');
      b.title = isFr ? t('friendDel') : t('friendAddBtn');
      b.appendChild(iconCanvas('star', isFr ? '#ffd54f' : '#2f4660', 2));
      b.addEventListener('click', e => { e.stopPropagation(); toggleFriend(p.id); });
      r.append(b);
    }
    r.addEventListener('click', () => openProfile(p));
    return r;
  }

  function render() {
    const box = $id('lbList');
    box.innerHTML = '';
    if (loading && !cache.length) { box.appendChild(mk('p', 'dim', t('lbLoading'))); return; }
    if (failed && !cache.length) { box.appendChild(mk('p', 'nick-status err', t('lbErr'))); $id('lbMe').textContent = ''; return; }
    const k = view.sort;
    const list = cache.filter(p => view.scope === 'all' || friends.includes(p.id) || p.id === playerId)
      .sort((a, b) => (b[k] || 0) - (a[k] || 0) || (b.score || 0) - (a.score || 0) || (b.level || 0) - (a.level || 0));
    const me = list.findIndex(p => p.id === playerId);
    $id('lbMe').textContent = me >= 0 ? t('lbMe', { r: me + 1, n: list.length }) : '';
    const q = view.q.trim().toLowerCase();
    const shown = list.map((p, i) => ({ p, rank: i + 1 })).filter(x => !q || String(x.p.name || '').toLowerCase().includes(q));
    if (!shown.length) {
      box.appendChild(mk('p', 'dim', q ? t('lbNone') : view.scope === 'friends' ? t('lbEmptyFriends') : t('lbEmpty')));
      return;
    }
    shown.forEach(x => box.appendChild(rowFor(x.p, x.rank)));
  }
  $id('lbSearch').addEventListener('input', e => { view.q = e.target.value; render(); });
  $id('lbRefresh').addEventListener('click', () => refresh(true));
  $id('lbBack').addEventListener('click', () => go(lbBack));

  // ---------- Профіль гравця ----------
  const prof = mk('div', 'screen page');
  prof.id = 'lbProfile';
  prof.innerHTML = `
    <h2 id="lbpName"></h2>
    <p id="lbpSeen" class="dim"></p>
    <canvas id="lbpCanvas" class="preview pix" width="160" height="100"></canvas>
    <div id="lbpStats" class="profile-box"></div>
    <div class="row">
      <button id="lbpFriend" class="btn small blue"></button>
      <button id="lbpBack" class="btn small sand" data-go="leaderboard" data-i18n="back"></button>
    </div>`;
  $id('app').appendChild(prof);
  screens.lbProfile = prof;
  $id('lbpFriend').addEventListener('click', () => { if (current) toggleFriend(current.id); });
  $id('lbpBack').addEventListener('click', () => go('leaderboard'));

  function drawBoat(canvas, lookData) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ['#2a80a8', '#237396', '#1d6688', '#185a7a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * 25, 160, 25); });
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let y = 20; y < 90; y += 26) for (let x = (y * 3) % 30; x < 160; x += 30) ctx.fillRect(x, y, 9, 2);
    const L = Object.assign({ rod: 0, line: 0, bait: 0, boat: 0, skill: 0, total: 0 }, lookData || {});
    try { drawRig(ctx, 78, 70, L, performance.now(), 0); } catch (e) {}
  }
  function profileLoop() {
    if (!prof.classList.contains('active') || !current) return;
    drawBoat($id('lbpCanvas'), current.look);
    requestAnimationFrame(profileLoop);
  }
  function fillProfile() {
    const p = current;
    if (!p) return;
    $id('lbpName').textContent = p.name || '???';
    $id('lbpSeen').textContent = isOnline(p) ? t('online') : t('pSeen') + ': ' + ago(p.updated);
    $id('lbpSeen').style.color = isOnline(p) ? '#8ef07a' : '';
    const box = $id('lbpStats');
    box.innerHTML = '';
    const sea = seaById(p.sea || 'bay');
    [
      [t('level'), p.level || 1],
      [t('pCatches'), p.score || 0],
      [t('pSpecies'), (p.species || 0) + ' / ' + CONFIG.fishTypes.length],
      [t('ach'), (p.ach || 0) + ' / ' + ACHIEVEMENTS.length],
      [t('pBest'), bestStr(p)],
      [t('pSea'), tr(sea.name)],
    ].forEach(([k, v]) => { const r = mk('div', 'prof-row'); r.append(mk('span', '', k), mk('b', '', String(v))); box.appendChild(r); });
    const fb = $id('lbpFriend');
    fb.classList.toggle('hidden', p.id === playerId);
    fb.textContent = friends.includes(p.id) ? t('friendDel') : t('friendAddBtn');
  }
  function openProfile(p) {
    current = p;
    fillProfile();
    go('lbProfile');
    requestAnimationFrame(profileLoop);
  }

  // ---------- Відкриття екрана ----------
  function onOpen() {
    nameInput.value = playerName;
    if (!playerName) setStatus(nickStatus, t('nickNeed'));
    else if (!bestSlot()) setStatus(nickStatus, t('nickNoData'));
    else setStatus(nickStatus, '');
    buildTabs();
    const back = $id('lbBack');
    back.dataset.go = lbBack;
    pushScore(false).then(() => refresh(false));
    render();
  }

  const _show12 = showScreen;
  showScreen = function (name) {
    _show12(name);
    if (name === 'hub' || name === 'menu') { lbBack = name; pushScore(false); }
    if (name === 'leaderboard') onOpen();
  };

  // кнопка «Лідерборд» в меню слота та в лобі
  const menuBtn = document.querySelector('#menu [data-go="leaderboard"]');
  if (menuBtn) menuBtn.setAttribute('data-i18n', 'lbBtn');
  const hubBtns = document.querySelector('#hub .hub-btns');
  if (hubBtns) {
    const b = mk('button', 'btn blue');
    b.setAttribute('data-go', 'leaderboard');
    b.setAttribute('data-i18n', 'lbBtn');
    b.addEventListener('click', () => go('leaderboard', b));
    hubBtns.insertBefore(b, hubBtns.lastElementChild);
  }

  // автооновлення
  setInterval(() => { if (!document.hidden) pushScore(false); }, 30000);
  setInterval(() => { if (lb.classList.contains('active') && !document.hidden) refresh(true); }, 30000);
  window.addEventListener('pagehide', () => pushScore(true));

  window.pushScore = pushScore;
  window.renderLeaderboard = () => refresh(true);
  applyLang();
})();
