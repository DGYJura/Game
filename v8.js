// ================== v8: УНІКАЛЬНІ ПРЕВ'Ю ДЛЯ МОРІВ ==================
function drawSeaThumb(c, sea) {
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);

  // 1. Фон (градієнт води)
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sea.water[0]);
  grad.addColorStop(1, sea.water[sea.water.length - 1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // 2. Унікальний декор для кожного моря
  if (sea.id === 'bay') {
    // Очерет і латаття
    ctx.fillStyle = '#3f7d3a';
    for(let k=0; k<4; k++) ctx.fillRect(10 + k*6, H-15 - (k*3), 2, 15 + (k*3));
    ctx.fillStyle = '#2f9a4a';
    ctx.fillRect(W/2, H-20, 12, 4);
    ctx.fillRect(W/2+3, H-24, 6, 4);
  } else if (sea.id === 'sea') {
    // Хвилі і буй
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for(let y=10; y<H; y+=15) {
      for(let x=0; x<W; x+=20) ctx.fillRect(x + (y%2)*10, y, 8, 2);
    }
    ctx.fillStyle = '#e53935'; ctx.fillRect(W/2, H/2, 6, 8);
    ctx.fillStyle = '#fff'; ctx.fillRect(W/2, H/2+4, 6, 4);
  } else if (sea.id === 'reef') {
    // Корали і рибка
    ctx.fillStyle = '#ff6b8a'; ctx.fillRect(10, H-14, 3, 14); ctx.fillRect(6, H-8, 4, 8);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(W-15, H-12, 3, 12); ctx.fillRect(W-10, H-6, 4, 6);
    ctx.fillStyle = '#c77dff'; ctx.fillRect(W/2, H-10, 2, 10); ctx.fillRect(W/2-4, H-6, 2, 6);
    ctx.fillStyle = '#ff7a1a'; ctx.fillRect(20, 20, 8, 4); ctx.fillRect(28, 18, 4, 8);
  } else if (sea.id === 'arctic') {
    // Айсберги і сніг
    ctx.fillStyle = '#e9f6ff'; ctx.fillRect(15, 10, 25, 10); ctx.fillRect(22, 20, 15, 5);
    ctx.fillStyle = '#bfe3f7'; ctx.fillRect(W-35, 15, 20, 8); ctx.fillRect(W-28, 23, 10, 4);
    ctx.fillStyle = '#fff';
    for(let k=0; k<10; k++) ctx.fillRect((k*13)%W, (k*7)%H, 2, 2);
  } else if (sea.id === 'abyss') {
    // Темрява і неонові вогники
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5aff8f';
    ctx.fillRect(W/4, H/3, 2, 2); ctx.fillRect(W/3, H/2, 2, 2);
    ctx.fillStyle = '#ff5c8a';
    ctx.fillRect(W*3/4, H*2/3, 2, 2); ctx.fillRect(W*2/3, H/4, 2, 2);
    ctx.fillStyle = '#4fd6c8'; ctx.fillRect(W/2, H*0.8, 2, 2);
  }
}

// Перехоплюємо відображення екрану морів, щоб намалювати нові прев'ю
const _showScreenSeas = showScreen;
showScreen = function(name) {
  _showScreenSeas(name);
  if (name === 'seas') {
    setTimeout(() => {
      const list = document.getElementById('seaList');
      if (!list) return;
      const canvases = list.querySelectorAll('.sea-prev');
      canvases.forEach((c, i) => {
        if (CONFIG.seas[i]) drawSeaThumb(c, CONFIG.seas[i]);
      });
    }, 10);
  }
};

// Якщо функція renderSeas існує окремо, патчимо і її
if (typeof renderSeas === 'function') {
  const _oldRenderSeas = renderSeas;
  renderSeas = function() {
    _oldRenderSeas();
    setTimeout(() => {
      const list = document.getElementById('seaList');
      if (!list) return;
      const canvases = list.querySelectorAll('.sea-prev');
      canvases.forEach((c, i) => {
        if (CONFIG.seas[i]) drawSeaThumb(c, CONFIG.seas[i]);
      });
    }, 10);
  };
}
