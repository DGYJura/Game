// Усі налаштування в одному місці — легко крутити баланс
const CONFIG = {
  maxFish: 7,               // скільки риб максимум на екрані
  spawnInterval: [40, 100], // кадрів між спавнами (мін, макс)

  fishTypes: [
    {
      name: 'Карась',
      color: '#e8b53a',
      clicks: 8,        // скільки кліків треба
      time: 2000,       // за скільки мс
      points: 10,
      speed: 1.0,
      size: 14,
    },
    {
      name: 'Окунь',
      color: '#3d7eb8',
      clicks: 12,
      time: 2000,
      points: 25,
      speed: 1.6,
      size: 16,
    },
    {
      name: 'Щука',
      color: '#6b8e23',
      clicks: 16,       // ось твої 16 кліків за 2 секунди
      time: 2000,
      points: 50,
      speed: 2.2,
      size: 18,
    },
  ],
};
