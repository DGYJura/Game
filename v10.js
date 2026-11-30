// ================== v10: МІЙ ПРОФІЛЬ ТА СТАТИСТИКА ==================

// 1. Переклади
Object.assign(I18N.uk, {
  myProfile: 'Мій профіль',
  profTotal: 'Всього спіймано', profLargest: 'Найбільша риба', profStreak: 'Найдовша серія',
  profFavSea: 'Улюблене море', profTime: 'Загальний час у грі', profLegends: 'Легендарні улови',
  profTop5: 'Топ-5 улюблених риб', profNone: 'Поки немає', profTimes: 'разів', 
  profFishCount: 'риб', profCatches: 'уловів'
});
Object.assign(I18N.en, {
  myProfile: 'My Profile',
  profTotal: 'Total caught', profLargest: 'Largest fish', profStreak: 'Longest streak',
  profFavSea: 'Favorite sea', profTime: 'Total playtime', profLegends: 'Legendary catches',
  profTop5: 'Top-5 favorite fish', profNone: 'None yet', profTimes: 'times', 
  profFishCount: 'fish', profCatches: 'catches'
});
Object.assign(I18N.ru, {
  myProfile: 'Мой профиль',
  profTotal: 'Всего поймано', profLargest: 'Самая большая рыба', profStreak: 'Длиннейшая серия',
  profFavSea: 'Любимое море', profTime: 'Общее время в игре', profLegends: 'Легендарные уловы',
  profTop5: 'Топ-5 любимых рыб', profNone: 'Пока нет', profTimes: 'раз', 
  profFishCount: 'рыб', profCatches: 'уловов'
});

// 2. Відстеження улюбленого моря
const _winFightV10 = Game.prototype.winFight;
Game.prototype.winFight = function () {
  _winFightV10.call(this);
  const d = Save.data;
  if (!d.seaStats) d.seaStats = {};
  const currentSea = this.sea().id;
  d.seaStats[currentSea] = (d.seaStats[currentSea] || 0) + 1;
  Save.save();
};

// 3. Функція відображення профілю
function renderProfile() {
  const d = Save.data;
  const box = document.getElementById('profileContent');
  if (!box || !d) return;
  box.innerHTML = '';

  // А) Всього спіймано
  const totalC = d.total || 0;

  // Б) Найбільша риба
  let bestFish = null;
  let maxWeight = 0;
  for (const id in d.index) {
    if (d.index[id].best > maxWeight) {
      maxWeight = d.index[id].best;
      bestFish = fishById(id);
    }
  }
  const largestTxt = bestFish 
    ? `${tr(bestFish.name)} — ${maxWeight} ${t('kg')}` 
    : t('profNone');

  // В) Найдовша серія
  const streak = d.bestStreak || 0;

  // Г) Улюблене море
  let favSea = null;
  let maxCatches = 0;
  if (d.seaStats) {
    for (const id in d.seaStats) {
      if (d.seaStats[id] > maxCatches) {
        maxCatches = d.seaStats[id];
        favSea = seaById(id);
      }
    }
  }
  // Якщо статистики нема, беремо поточне
  if (!favSea) favSea = seaById(d.sea);
  const favSeaTxt = favSea ? tr(favSea.name) : '-';

  // Д) Загальний час у грі
  const timeSec = (typeof PlayTime !== 'undefined' && PlayTime.total) ? PlayTime.total : (d.playSec || 0);
  const timeTxt = fmtDur(timeSec);

  // Е) Легендарні улови
  let legends = 0;
  for (const id in d.index) {
    const f = fishById(id);
    if (f && f.rarity === 'legendary') legends += d.index[id].count;
  }

  // Ж) Топ-5 риб
  const fishList = Object.keys(d.index).map(id => ({ id, count: d.index[id].count }));
  fishList.sort((a, b) => b.count - a.count);
  const top5 = fishList.slice(0, 5);
  
  let top5Html = '';
  if (top5.length === 0) {
    top5Html = `<div class="prof-row"><span>${t('profNone')}</span></div>`;
  } else {
    top5.forEach((f, i) => {
      const fish = fishById(f.id);
      if (fish) {
        top5Html += `<div class="prof-row">
          <span class="gold">#${i + 1} ${tr(fish.name)}</span>
          <span class="dim">${f.count} ${t('profTimes')}</span>
        </div>`;
      }
    });
  }

  // Будуємо HTML
  const html = `
    <div class="prof-row"><span>${t('profTotal')}</span><b class="gold">${totalC} ${t('profFishCount')}</b></div>
    <div class="prof-row"><span>${t('profLargest')}</span><b class="gold">${largestTxt}</b></div>
    <div class="prof-row"><span>${t('profStreak')}</span><b class="gold">${streak} ${t('profCatches')}</b></div>
    <div class="prof-row"><span>${t('profFavSea')}</span><b class="gold">${favSeaTxt}</b></div>
    <div class="prof-row"><span>${t('profTime')}</span><b class="gold">${timeTxt}</b></div>
    <div class="prof-row"><span>${t('profLegends')}</span><b class="gold">${legends}</b></div>
    <div class="prof-title" style="margin-top:10px; color:var(--sand); font-size:10px;">${t('profTop5')}</div>
    <div class="prof-list">${top5Html}</div>
  `;
  box.innerHTML = html;
}

// 4. Перехоплення відкриття екрану
const _showScreenV10 = showScreen;
showScreen = function (name) {
  _showScreenV10(name);
  if (name === 'profile') {
    renderProfile();
  }
};

// 5. Видаляємо дублювання часу з налаштувань
const _renderOptsV10 = renderOpts;
renderOpts = function () {
  _renderOptsV10();
  // Знаходимо блок налаштувань і ховаємо перші 5 рядків (заголовок часу і самі рядки)
  const optBox = document.querySelector('.opt-box');
  if (optBox) {
    const children = Array.from(optBox.children);
    children.forEach((c, i) => {
      if (i < 5) c.style.display = 'none';
    });
  }
};

applyLang(); // Оновлюємо переклади одразу
