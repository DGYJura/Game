const I18N = {
  uk: {
    title: 'Рибалка', subtitle: 'Закинь вудку і злови рибу!',
    play: 'Грати', howto: 'Як грати', settings: 'Налаштування',
    fishIndex: 'Індекс риб', shop: 'Магазин', back: 'Назад', menu: 'Меню',
    language: 'Мова', day: 'День', caught: 'Спіймано',
    hintCast: 'Клікни по воді, щоб закинути', hintWait: 'Чекаємо на поклів...',
    tap: 'ТАПАЙ!', win: 'Спіймано!', lose: 'Втекла!', newFish: 'НОВА!',
    r1: 'Клікни по воді — закинь вудку', r2: 'Почекай на поклів',
    r3: 'Коли з\u2019явиться вікно — швидко тапай!', r4: 'Не встигнеш — риба втече',
    r5: 'За монети прокачуй вудку, волосінь і наживку', r6: 'Деякі риби клюють тільки вночі або вдень',
    rod: 'Вудка', rodDesc: 'Менше тапів на рибу (-8% за рівень)',
    line: 'Волосінь', lineDesc: 'Більше часу на бій (+12% за рівень)',
    bait: 'Наживка', baitDesc: 'Рідкісніша риба і швидший поклів',
    buy: 'Купити', maxLvl: 'МАКС', found: 'Знайдено',
    caughtCount: 'Спіймано: {n}', worth: 'Ціна: {n}',
    when_night: 'Тільки вночі', when_day: 'Тільки вдень',
  },
  en: {
    title: 'Fishing', subtitle: 'Cast your rod and catch fish!',
    play: 'Play', howto: 'How to play', settings: 'Settings',
    fishIndex: 'Fish index', shop: 'Shop', back: 'Back', menu: 'Menu',
    language: 'Language', day: 'Day', caught: 'Caught',
    hintCast: 'Click the water to cast', hintWait: 'Waiting for a bite...',
    tap: 'TAP!', win: 'Caught!', lose: 'It got away!', newFish: 'NEW!',
    r1: 'Click the water to cast', r2: 'Wait for a bite',
    r3: 'When the panel pops up, tap fast!', r4: 'Too slow and the fish escapes',
    r5: 'Spend coins on rod, line and bait upgrades', r6: 'Some fish only bite at night or by day',
    rod: 'Rod', rodDesc: 'Fewer taps per fish (-8% per level)',
    line: 'Line', lineDesc: 'More time to fight (+12% per level)',
    bait: 'Bait', baitDesc: 'Rarer fish and faster bites',
    buy: 'Buy', maxLvl: 'MAX', found: 'Found',
    caughtCount: 'Caught: {n}', worth: 'Worth: {n}',
    when_night: 'Night only', when_day: 'Daytime only',
  },
};

function t(key, vars) {
  let s = (I18N[Save.data.lang] || I18N.uk)[key];
  if (s === undefined) s = key;
  if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}
const fishName = f => f.name[Save.data.lang] || f.name.uk;

function applyLang() {
  document.documentElement.lang = Save.data.lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
}
