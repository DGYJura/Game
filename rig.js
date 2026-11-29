// Вигляд човна, вудки і рибалки залежить від куплених вузлів дерева
const ROD_COLORS    = ['#3e2723', '#b08a45', '#2e9e8a', '#455a64', '#ffd54f'];
const LINE_COLORS   = ['rgba(255,255,255,0.8)', '#a5d6a7', '#ffe082', '#ff8a80', '#80d8ff'];
const BOBBER_COLORS = ['#e53935', '#fb8c00', '#43a047', '#8e24aa', '#00e5ff'];
const HAT_COLORS    = ['#c0392b', '#f1c40f', '#3498db', '#9b59b6', '#ffd54f'];
const HULL_COLORS   = ['#7b4a2d', '#2f6a9c', '#2f6a9c', '#9c3a2f', '#9c3a2f'];
const GUN_COLORS    = ['#a0673d', '#c9d6df', '#c9d6df', '#e0c070', '#e0c070'];

const Look = {
  get: () => ({
    rod: Stats.tier('rod'), line: Stats.tier('line'), bait: Stats.tier('bait'),
    boat: Stats.tier('boat'), skill: Stats.tier('skill'),
  }),
};

// bend — наскільки вудка зігнута під вагою риби (пікселі)
function rodTipOf(look, bx, by, bend = 0) {
  return { x: Math.round(bx) + 42 + look.rod * 3 - Math.round(bend * 0.4), y: by - 46 - look.rod * 2 + Math.round(bend) };
}

// Малює човен з рибалкою та вудкою. Повертає кінчик вудки.
function drawRig(ctx, bx, by, look, time, nightK, bend = 0) {
  bx = Math.round(bx);
  const bt = look.boat, w = 28 + (bt >= 1 ? 3 : 0), K = '#1a0f08';

  // тінь і брижі
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx - w - 2, by + 14, 2 * w + 4, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const s of [-1, 1]) {
    const x = bx + s * (w + 5) + Math.round(Math.sin(time / 400 + s) * 2);
    ctx.fillRect(x - 4, by + 12, 8, 1); ctx.fillRect(x - 2, by + 15, 5, 1);
  }

  if (bt >= 3) { // піна й мотор
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 4; i++) ctx.fillRect(bx - w - 8 - Math.round((time * 0.03 + i * 9) % 30), by + 9 + (i % 2) * 3, 3, 2);
    ctx.fillStyle = K; ctx.fillRect(bx - w - 8, by - 4, 9, 13);
    ctx.fillStyle = '#455a64'; ctx.fillRect(bx - w - 7, by - 3, 7, 9);
    ctx.fillStyle = '#263238'; ctx.fillRect(bx - w - 5, by + 6, 3, 6);
  }

  // корпус з контуром
  ctx.fillStyle = K; ctx.fillRect(bx - w - 1, by - 1, 2 * w + 2, 10); ctx.fillRect(bx - w + 5, by + 8, 2 * w - 10, 7);
  ctx.fillStyle = HULL_COLORS[bt]; ctx.fillRect(bx - w, by, 2 * w, 8); ctx.fillRect(bx - w + 6, by + 8, 2 * w - 12, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(bx - w, by, 2 * w, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(bx - w, by + 2, 2 * w, 1); ctx.fillRect(bx - w, by + 5, 2 * w, 1); ctx.fillRect(bx - w + 6, by + 10, 2 * w - 12, 1);
  ctx.fillStyle = K; ctx.fillRect(bx - w - 4, by - 4, 2 * w + 8, 6);
  ctx.fillStyle = GUN_COLORS[bt]; ctx.fillRect(bx - w - 3, by - 3, 2 * w + 6, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx - w - 3, by - 3, 2 * w + 6, 1);
  if (bt >= 1) { ctx.fillStyle = '#90a4ae'; for (let i = -w + 6; i < w - 4; i += 12) ctx.fillRect(bx + i, by + 3, 2, 2); }

  if (bt >= 4) { // прапор
    const mx = bx - w + 2;
    ctx.fillStyle = '#263238'; ctx.fillRect(mx, by - 34, 1, 31);
    ctx.fillStyle = '#e53935';
    for (let i = 0; i < 8; i++) ctx.fillRect(mx + 1 + i, by - 34 + Math.round(Math.sin(time * 0.008 + i * 0.6)) + (i >> 1), 1, 6 - (i >> 1));
  }
  if (bt >= 2) { // ліхтар
    const lx = bx + w - 2;
    ctx.fillStyle = 'rgba(255,224,130,' + (0.12 + nightK * 0.4) + ')'; ctx.fillRect(lx - 5, by - 21, 11, 11);
    ctx.fillStyle = '#263238'; ctx.fillRect(lx, by - 14, 1, 11);
    ctx.fillStyle = '#ffe082'; ctx.fillRect(lx - 1, by - 17, 3, 3);
  }

  // рибалка (під час бою трохи відхиляється назад)
  const lean = Math.round(bend * 0.12);
  ctx.fillStyle = '#1976d2'; ctx.fillRect(bx - 14 - lean, by - 12, 10, 9);
  ctx.fillStyle = '#1459a3'; ctx.fillRect(bx - 14 - lean, by - 6, 10, 3);
  ctx.fillStyle = '#1565c0'; ctx.fillRect(bx - 5 - lean, by - 11, 6, 3);
  ctx.fillStyle = '#ffcc80'; ctx.fillRect(bx + 1 - lean, by - 11, 2, 2);
  ctx.fillRect(bx - 12 - lean, by - 19, 6, 6);
  ctx.fillStyle = '#111'; ctx.fillRect(bx - 8 - lean, by - 17, 1, 1);
  ctx.fillStyle = HAT_COLORS[look.skill]; ctx.fillRect(bx - 13 - lean, by - 22, 8, 3); ctx.fillRect(bx - 7 - lean, by - 20, 4, 1);

  // вудка: вигинається дугою, коли риба тягне
  const rest = rodTipOf(look, bx, by, 0);
  const tip = rodTipOf(look, bx, by, bend);
  const p0 = { x: bx - 6, y: by - 10 };
  if (bend < 0.5) {
    pxLine(ctx, p0.x, p0.y, tip.x, tip.y, ROD_COLORS[look.rod], 2);
  } else {
    const c = { x: p0.x + (rest.x - p0.x) * 0.6, y: p0.y + (rest.y - p0.y) * 0.6 };
    pxCurve(ctx, p0.x, p0.y, c.x, c.y, tip.x, tip.y, ROD_COLORS[look.rod], 2, 14);
  }
  if (look.rod >= 2) { ctx.fillStyle = '#cfd8dc'; ctx.fillRect(bx - 4, by - 14, 4, 4); }
  if (look.rod >= 4 && Math.floor(time / 250) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(tip.x + 2, tip.y - 3, 2, 2); }
  return tip;
}
