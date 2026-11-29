// ==== НАЛАШТУВАННЯ ГРИ ====
const CONFIG = {
  // Час: 1 реальна секунда = 0.5 ігрової хвилини (=> 1 хв = 30 ігрових хв)
  gameMinutesPerRealSecond: 0.5,
  startHour: 6,      // старт о 06:00
  startDay: 1,

  // Тайминги закидання
  castDuration: 400,    // мс — політ поплавка
  waitDuration: 3000,   // мс — чекаємо на поклів
  resultDuration: 800,  // мс — показ результату

  fishTypes: [
    {
      name: 'Карась',
      emoji: '🐟',
      color: '#e8b53a',
      clicks: 8,        // треба кліків
      time: 2500,       // за стільки мс
      points: 10,
    },
    {
      name: 'Окунь',
      emoji: '🐠',
      color: '#3d7eb8',
      clicks: 12,
      time: 2500,
      points: 25,
    },
    {
      name: 'Щука',
      emoji: '🦈',
      color: '#6b8e23',
      clicks: 16,       // ось твої 16 кліків
      time: 3000,       // хочеш складніше — постав 2000
      points: 50,
    },
  ],
};
