const I18N = {
  uk: {
    levelUp: 'РІВЕНЬ!', level: 'Рівень', tabCoins: 'Монети', tabLevel: 'Рівень', noPoints: 'Бракує очок',
    r_common: 'Звичайна', r_uncommon: 'Незвичайна', r_rare: 'Рідкісна', r_epic: 'Епічна', r_legendary: 'Легендарна',
    r8: 'За рибу дають досвід. Новий рівень — очко для вмінь рівня', xpLine: 'Досвід: {n}',
    title: 'Рибалка', subtitle: 'Закинь вудку і злови рибу!',
    play: 'Грати', howto: 'Як грати', settings: 'Налаштування', fishIndex: 'Індекс риб',
    back: 'Назад', menu: 'Меню', language: 'Мова', day: 'День', caught: 'Спіймано',
    hintCast: 'Клікни по воді, щоб закинути', hintWait: 'Чекаємо на поклів...',
    tap: 'ТАПАЙ!', win: 'Спіймано!', lose: 'Втекла!', newFish: 'НОВА!', treasure: 'СКАРБ!',
    r1: 'Клікни по воді — закинь вудку', r2: 'Почекай на поклів',
    r3: 'Коли з\u2019явиться вікно — швидко тапай!', r4: 'Не встигнеш — риба втече',
    r5: 'Монети вкладай у Прокачку: вудка, волосінь, наживка, човен і вміння',
    r6: 'Деякі риби клюють тільки вночі або вдень',
    r7: 'Є 3 слоти збереження — кожен зі своїм прогресом',
    chooseSlot: 'Обери слот', slotN: 'Слот {n}', emptySlot: 'Порожній слот',
    newGame: 'Нова гра', continue: 'Продовжити', del: 'Видалити', sure: 'Точно?',
    goFish: 'Ловити рибу', upgrades: 'Прокачка', indexAll: 'Усі слоти',
    found: 'Знайдено', caughtCount: 'Спіймано: {n}', worth: 'Ціна: {n}',
    when_night: 'Тільки вночі', when_day: 'Тільки вдень',
    cost: 'Ціна', owned: 'Куплено', locked: 'Спершу: {n}', noCoins: 'Бракує монет',
    buy: 'Купити', pickNode: 'Обери вузол дерева', nodes: 'Вузли',
  },
  en: {
    levelUp: 'LEVEL UP!', level: 'Level', tabCoins: 'Coins', tabLevel: 'Level', noPoints: 'Not enough points',
    r_common: 'Common', r_uncommon: 'Uncommon', r_rare: 'Rare', r_epic: 'Epic', r_legendary: 'Legendary',
    r8: 'Fish give XP. Each level gives a point for level skills', xpLine: 'XP: {n}',
    title: 'Fishing', subtitle: 'Cast your rod and catch fish!',
    play: 'Play', howto: 'How to play', settings: 'Settings', fishIndex: 'Fish index',
    back: 'Back', menu: 'Menu', language: 'Language', day: 'Day', caught: 'Caught',
    hintCast: 'Click the water to cast', hintWait: 'Waiting for a bite...',
    tap: 'TAP!', win: 'Caught!', lose: 'It got away!', newFish: 'NEW!', treasure: 'TREASURE!',
    r1: 'Click the water to cast', r2: 'Wait for a bite',
    r3: 'When the panel pops up, tap fast!', r4: 'Too slow and the fish escapes',
    r5: 'Spend coins on Upgrades: rod, line, bait, boat and skills',
    r6: 'Some fish only bite at night or by day',
    r7: 'There are 3 save slots, each with its own progress',
    chooseSlot: 'Choose a slot', slotN: 'Slot {n}', emptySlot: 'Empty slot',
    newGame: 'New game', continue: 'Continue', del: 'Delete', sure: 'Sure?',
    goFish: 'Go fishing', upgrades: 'Upgrades', indexAll: 'All slots',
    found: 'Found', caughtCount: 'Caught: {n}', worth: 'Worth: {n}',
    when_night: 'Night only', when_day: 'Daytime only',
    cost: 'Cost', owned: 'Owned', locked: 'First: {n}', noCoins: 'Not enough coins',
    buy: 'Buy', pickNode: 'Pick a node in the tree', nodes: 'Nodes',
  },
};

function t(key, vars) {
  let s = (I18N[Save.lang] || I18N.uk)[key];
  if (s === undefined) s = key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
const tr = o => o[Save.lang] || o.uk;
const fishName = f => tr(f.name);

function applyLang() {
  document.documentElement.lang = Save.lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
}
