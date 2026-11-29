// Керування екранами
const screens = {
  menu: document.getElementById('menu'),
  howto: document.getElementById('howto'),
  game: document.getElementById('game'),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

const canvas = document.getElementById('canvas');
const game = new Game(canvas);

document.getElementById('playBtn').addEventListener('click', () => {
  showScreen('game');
  game.start();
});

document.getElementById('howBtn').addEventListener('click', () => {
  showScreen('howto');
});

document.getElementById('backBtn').addEventListener('click', () => {
  showScreen('menu');
});

document.getElementById('menuBtn').addEventListener('click', () => {
  game.stop();
  showScreen('menu');
});
