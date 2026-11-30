// ================== v9: ВАГА РИБИ ТА РЕКОРДИ ==================

// 1. Додаємо переклади
Object.assign(I18N.uk, {
  normalFish: 'Звичайна', bigFish: 'Велика', giantFish: 'Гігантська',
  kg: 'кг', record: 'Рекорд', newRecord: 'НОВИЙ РЕКОРД!'
});
Object.assign(I18N.en, {
  normalFish: 'Normal', bigFish: 'Big', giantFish: 'Giant',
  kg: 'kg', record: 'Record', newRecord: 'NEW RECORD!'
});
Object.assign(I18N.ru, {
  normalFish: 'Обычная', bigFish: 'Большая', giantFish: 'Гигантская',
  kg: 'кг', record: 'Рекорд', newRecord: 'НОВЫЙ РЕКОРД!'
});

// 2. Задаємо діапазони ваги для кожної рідкості (мін, макс)
const WEIGHT_RANGES = {
  common: [0.1, 1.5],
  uncommon: [0.5, 4.0],
  rare: [1.0, 10.0],
  epic: [5.0, 40.0],
  legendary: [15.0, 100.0],
  mythic: [50.0, 250.0]
};

// Додаємо ці діапазони до всіх риб у конфігу
CONFIG.fishTypes.forEach(f => {
  f.weightRange = WEIGHT_RANGES[f.rarity] || [0.1, 5.0];
});

// 3. Перехоплюємо функцію виграшу (winFight), щоб додати вагу
const _winFightV9 = Game.prototype.winFight;
Game.prototype.winFight = function () {
  const type = this.currentFishType;
  const range = type.weightRange;

  // Генеруємо випадкову вагу (2 знаки після коми)
  let weight = range[0] + Math.random() * (range[1] - range[0]);
  weight = Math.round(weight * 100) / 100;

  // Визначаємо розмір (відсоток від максимуму)
  const pct = (weight - range[0]) / (range[1] - range[0]);
  let mult = 1;
  let sizeKey = 'normalFish';
  let sizeColor = '#ffffff';

  if (pct >= 0.99) {
    mult = 3;
    sizeKey = 'giantFish';
    sizeColor = '#ffd54f'; // Золото
  } else if (pct >= 0.85) {
    mult = 1.5;
    sizeKey = 'bigFish';
    sizeColor = '#b0bec5'; // Срібло
  }

  // Зберігаємо рекорд у профіль
  const d = Save.data;
  const rec = d.index[type.id] || (d.index[type.id] = { count: 0, best: 0 });
  let isRecord = false;
  if (!rec.best || weight > rec.best) {
    rec.best = weight;
    isRecord = true;
  }

  // Тимчасово множимо очки риби, щоб базова функція дала більше монет
  const originalPoints = type.points;
  type.points = Math.round(type.points * mult);

  // Викликаємо оригінальну функцію
  _winFightV9.call(this);

  // Повертаємо очки назад
  type.points = originalPoints;

  // Додаємо текст із вагою на екран
  const txt = weight + ' ' + t('kg') + ' (' + t(sizeKey) + ')';
  this.floatTexts.push(new FloatText(this.boat.x, this.boat.y - 50, txt, sizeColor));
  
  if (isRecord) {
    this.floatTexts.push(new FloatText(this.boat.x, this.boat.y - 65, t('newRecord'), '#ffd54f'));
  }

  Save.save();
};

// 4. Показуємо рекорди в Індексі
const _showScreenV9 = showScreen;
showScreen = function (name) {
  _showScreenV9(name);
  if (name === 'index') {
    // Чекаємо трохи, поки DOM згенерується, і додаємо рекорди
    setTimeout(() => {
      const grid = document.getElementById('indexGrid');
      if (!grid) return;
      const cards = grid.querySelectorAll('.card');
      const d = Save.data;

      cards.forEach(card => {
        if (card.querySelector('.c-record')) return; // Вже додано
        const nameEl = card.querySelector('.c-name');
        if (!nameEl) return;
        
        const fishName = nameEl.textContent.trim();
        const fish = CONFIG.fishTypes.find(f => tr(f.name) === fishName);

        if (fish && d.index[fish.id] && d.index[fish.id].best) {
          const recEl = document.createElement('div');
          recEl.className = 'c-record';
          recEl.style.fontSize = '8px';
          recEl.style.color = '#ffd54f';
          recEl.style.marginTop = '4px';
          recEl.style.background = 'rgba(0,0,0,0.5)';
          recEl.style.padding = '2px 4px';
          recEl.style.border = '1px solid #2a5f86';
          recEl.textContent = t('record') + ': ' + d.index[fish.id].best + ' ' + t('kg');
          card.appendChild(recEl);
        }
      });
    }, 50);
  }
};
