// Вигляд човна, вудки і рибалки залежить від куплених вузлів дерева
const ROD_COLORS    = ['#3e2723', '#b08a45', '#2e9e8a', '#455a64', '#ffd54f'];
const LINE_COLORS   = ['rgba(255,255,255,0.8)', '#a5d6a7', '#ffe082', '#ff8a80', '#80d8ff'];
const BOBBER_COLORS = ['#e53935', '#fb8c00', '#43a047', '#8e24aa', '#00e5ff'];
const HAT_COLORS    = ['#c0392b', '#f1c40f', '#3498db', '#9b59b6', '#ffd54f'];
const HULL_COLORS   = ['#7b4a2d', '#2f6a9c', '#2f6a9c', '#9c3a2f', '#9c3a2f'];
const GUN_COLORS    = ['#a0673d', '#c9d6df', '#c9d6df', '#e0c070', '#e0c070'];

const Look = {
  get: () => {
    const o = Save.data ? Save.data.owned : {};
    return {
      rod: Stats.tier('rod'), line: Stats.tier('line'), bait: Stats.tier('bait'),
      boat: Stats.tier('boat'), skill: Stats.tier('skill'),
      auto: Stats.tier('auto'), net: Stats.tier('net'), tempo: Stats.tier('tempo'),
      luck: Stats.tier('luck'), merch: Stats.tier('merch'), xp: Stats.tier('xp'),
      instinct: Stats.tier('instinct'),
      charm: Stats.tier('charm'), lure: Stats.tier('lure'),
      sailor: Stats.tier('sailor'), hunter: Stats.tier('hunter'),
      total: CONFIG.tree.filter(n => o[n.id]).length,   // усього куплених вузлів
    };
  },
};

// bend — наскільки вудка зігнута під вагою риби (пікселі)
function rodTipOf(look, bx, by, bend = 0) {
  return { x: Math.round(bx) + 42 + look.rod * 3 - Math.round(bend * 0.4), y: by - 46 - look.rod * 2 + Math.round(bend) };
}

// Малює човен з рибалкою та вудкою. Повертає кінчик вудки.
function drawRig(ctx, bx, by, look, time, nightK, bend = 0) {
  bx = Math.round(bx);
  const bt = look.boat, w = 28 + (bt >= 1 ? 3 : 0), K = '#1a0f08';
  // стадія човна: росте разом з усіма куплені вузлами (0..4)
  const stage = Math.min(4, Math.floor((look.total || 0) / 14));

  // тінь і брижі
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx - w - 2, by + 14, 2 * w + 4, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (const s of [-1, 1]) {
    const x = bx + s * (w + 5) + Math.round(Math.sin(time / 400 + s) * 2);
    ctx.fillRect(x - 4, by + 12, 8, 1); ctx.fillRect(x - 2, by + 15, 5, 1);
  }

  // золоте сяйво навколо човна (макс. стадія)
  if (stage >= 4) {
    ctx.globalAlpha = 0.10 + 0.07 * Math.sin(time / 400);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(bx - w - 8, by - 10, 2 * w + 16, 30);
    ctx.globalAlpha = 1;
  }

  // слід від швидкості (гілка «Темп»)
  if (look.tempo > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < look.tempo; i++) {
      ctx.fillRect(Math.round(bx - w - 6 - ((time * 0.05 + i * 11) % 26)), by + 11 + (i % 2) * 3, 6, 1);
    }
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

  // стадія 3+: золота смуга на борту
  if (stage >= 3) {
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(bx - w, by + 1, 2 * w, 1);
    ctx.fillRect(bx - w + 6, by + 11, 2 * w - 12, 1);
  }
  // кольоровий камінь на носі (гілка «Удача»)
  if (look.luck > 0) { ctx.fillStyle = '#ff9ef0'; ctx.fillRect(bx + w - 14, by + 2, 3, 3); ctx.fillStyle = '#fff'; ctx.fillRect(bx + w - 14, by + 2, 1, 1); }

  // конюшини на борту (гілка «Талісмани»)
  for (let i = 0; i < (look.charm || 0); i++) {
    const cx = bx - 18 + i * 8, cy = by + 2;
    ctx.fillStyle = K; ctx.fillRect(cx - 1, cy - 1, 7, 7);
    ctx.fillStyle = '#4fc15a'; ctx.fillRect(cx, cy, 2, 2); ctx.fillRect(cx + 3, cy, 2, 2); ctx.fillRect(cx, cy + 3, 2, 2); ctx.fillRect(cx + 3, cy + 3, 2, 2);
    ctx.fillStyle = '#a6f0a0'; ctx.fillRect(cx, cy, 1, 1);
    ctx.fillStyle = '#2b7a36'; ctx.fillRect(cx + 2, cy + 2, 1, 1);
  }
  // рятувальне коло (гілка «Морський вовк»)
  if (look.sailor > 0) {
    const rx = bx + w - 30, ry = by + 1;
    ctx.fillStyle = K; ctx.fillRect(rx - 1, ry - 1, 9, 9);
    ctx.fillStyle = '#e53935'; ctx.fillRect(rx, ry, 7, 7);
    ctx.fillStyle = '#fff'; ctx.fillRect(rx, ry, 2, 2); ctx.fillRect(rx + 5, ry + 5, 2, 2);
    ctx.fillStyle = HULL_COLORS[bt]; ctx.fillRect(rx + 2, ry + 2, 3, 3);
    if (look.sailor >= 4) { ctx.fillStyle = '#ffd54f'; ctx.fillRect(rx + 3, ry + 3, 1, 1); }
  }
  // скринька з місячною принадою (гілка «Принада подій»)
  if (look.lure > 0) {
    const lx = bx + w - 22, ly = by - 8;
    ctx.globalAlpha = 0.10 + 0.05 * look.lure + 0.05 * Math.sin(time / 300);
    ctx.fillStyle = '#cfe3ff'; ctx.fillRect(lx - 4, ly - 6, 16, 14);
    ctx.globalAlpha = 1;
    ctx.fillStyle = K; ctx.fillRect(lx - 1, ly - 1, 9, 6);
    ctx.fillStyle = '#37474f'; ctx.fillRect(lx, ly, 7, 4);
    ctx.fillStyle = Math.floor(time / 400) % 2 ? '#cfe3ff' : '#8fb4d0'; ctx.fillRect(lx + 2, ly - 2, 3, 2);
  }

  // стадія 1+: каюта; 2+: з віконцем і дахом
  if (stage >= 1) {
    const x0 = bx - w + 2;
    ctx.fillStyle = K; ctx.fillRect(x0 - 1, by - 19, 13, 16);
    ctx.fillStyle = '#c9b27a'; ctx.fillRect(x0, by - 18, 11, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(x0, by - 12, 11, 1);
    if (stage >= 2) {
      ctx.fillStyle = '#8fd3ff'; ctx.fillRect(x0 + 3, by - 16, 5, 4);
      ctx.fillStyle = '#fff'; ctx.fillRect(x0 + 3, by - 16, 2, 1);
    }
    ctx.fillStyle = K; ctx.fillRect(x0 - 3, by - 22, 17, 4);
    ctx.fillStyle = stage >= 3 ? '#ffd54f' : '#8b3a2f'; ctx.fillRect(x0 - 2, by - 21, 15, 2);
  }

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

  // скриня з монетами (гілка «Торговець»)
  if (look.merch > 0) {
    const cx = bx + 5, cy = by - 8;
    ctx.fillStyle = K; ctx.fillRect(cx - 1, cy - 1, 11, 6);
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(cx, cy, 9, 4);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(cx, cy, 9, 2);
    for (let i = 0; i < look.merch; i++) ctx.fillRect(cx + 1 + (i % 2) * 4, cy - 2 - (i >> 1) * 2, 3, 2);
  }
  // автотап-механізм (гілка «Автотап»)
  if (look.auto > 0) {
    const ax = bx + 17, ay = by - 12;
    ctx.fillStyle = K; ctx.fillRect(ax - 1, ay - 1, 12, 10);
    ctx.fillStyle = '#546e7a'; ctx.fillRect(ax, ay, 10, 8);
    const f = Math.floor(time / Math.max(60, 220 - look.auto * 40)) % 2;
    ctx.fillStyle = '#cfd8dc'; ctx.fillRect(ax + 3, ay + 2, 4, 4);
    ctx.fillStyle = '#ffe14a';
    if (f) { ctx.fillRect(ax + 2, ay + 3, 6, 2); ctx.fillRect(ax + 4, ay + 1, 2, 6); }
    else { ctx.fillRect(ax + 2, ay + 2, 2, 2); ctx.fillRect(ax + 6, ay + 2, 2, 2); ctx.fillRect(ax + 2, ay + 5, 2, 2); ctx.fillRect(ax + 6, ay + 5, 2, 2); }
    ctx.fillStyle = f ? '#7bd16a' : '#ff5252'; ctx.fillRect(ax + 8, ay + 1, 1, 1);
    if (look.auto >= 3) pxLine(ctx, ax, ay + 3, ax - 5, ay - 2, '#90a4ae', 2);
  }
  // сітка за бортом (гілка «Улов»)
  if (look.net > 0) {
    const nx = bx + w - 6, h = 6 + look.net * 3;
    ctx.fillStyle = 'rgba(200,230,255,0.85)';
    for (let y = 0; y <= h; y += 3) ctx.fillRect(nx, by - 3 + y, 8, 1);
    for (let x = 0; x <= 8; x += 3) ctx.fillRect(nx + x, by - 3, 1, h);
    ctx.fillStyle = '#fb8c00'; ctx.fillRect(nx - 1, by - 4, 2, 2); ctx.fillRect(nx + 7, by - 4, 2, 2);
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
  // окуляри нічного бачення (гілка «Нічний мисливець»)
  if (look.hunter > 0) {
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(bx - 13 - lean, by - 18, 8, 3);
    ctx.fillStyle = look.hunter >= 3 ? '#7fffd4' : '#4fb89a';
    ctx.fillRect(bx - 12 - lean, by - 18, 2, 2); ctx.fillRect(bx - 8 - lean, by - 18, 2, 2);
  }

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

  // зірочки досвіду над головою (гілка «Досвід»)
  if (look.xp > 0) {
    ctx.fillStyle = '#8fd3ff';
    for (let i = 0; i < look.xp; i++) ctx.fillRect(bx - 14 - lean + i * 4, by - 28 - (Math.floor(time / 300 + i) % 2), 2, 2);
  }
  // іскорки удачі
  if (look.luck > 0) {
    ctx.fillStyle = '#ff9ef0';
    for (let i = 0; i < look.luck; i++) {
      if (Math.floor(time / 250 + i) % 2) continue;
      const x = bx - 20 + i * 16, y = by - 30 + Math.round(Math.sin(time / 300 + i * 2) * 3);
      ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
    }
  }
  return tip;
}
