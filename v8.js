// ================== v8: ГАРНІ ПРЕВ'Ю МОРІВ (розріз: небо + вода + дно) ==================
const _TN_K = '#0b1626';

function _tnRng(seed) { let s = (seed >>> 0) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

// блок із темним контуром, світлим краєм зверху-зліва і тінню знизу-справа
function _tnBlk(c, x, y, w, h, col) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.fillStyle = _TN_K; c.fillRect(x - 1, y - 1, w + 2, h + 2);
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.fillStyle = shade(col, 1.35); c.fillRect(x, y, w, 1); c.fillRect(x, y, 1, h);
  c.fillStyle = shade(col, 0.7); c.fillRect(x + w - 1, y, 1, h); c.fillRect(x, y + h - 1, w, 1);
}
function _tnDisc(c, cx, cy, r, col) {
  c.fillStyle = col;
  for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2, 1); }
}
function _tnGlow(c, x, y, r, col) {
  for (let i = 3; i > 0; i--) { c.globalAlpha = 0.08 * (4 - i); _tnDisc(c, x, y, Math.round(r * i / 3), col); }
  c.globalAlpha = 1;
}
function _tnFish(c, name, x, y, px, col, dir, a) {
  if (!SPRITES[name]) return;
  c.globalAlpha = a == null ? 1 : a;
  drawSprite(c, name, Math.round(x), Math.round(y), px, col, dir, false, true);
  c.globalAlpha = 1;
}
function _tnSky(c, W, h, cols) {
  const bh = h / cols.length;
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.round(i * bh), W, Math.ceil(bh) + 1); });
}
// вода смугами з дизерингом на стиках — як у самій грі
function _tnWater(c, W, H, y0, bands) {
  const bh = (H - y0) / bands.length;
  bands.forEach((col, i) => {
    const y = Math.round(y0 + i * bh);
    c.fillStyle = col; c.fillRect(0, y, W, Math.ceil(bh) + 1);
    if (i > 0) { c.fillStyle = bands[i - 1]; for (let x = 0; x < W; x += 8) { c.fillRect(x, y, 4, 2); c.fillRect(x + 4, y + 2, 4, 2); } }
  });
}
function _tnRays(c, W, y0, y1, col, a, n) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const bx = 10 + i * (W / n);
    c.globalAlpha = a * (0.65 + 0.35 * ((i * 7) % 3) / 2);
    for (let y = y0; y < y1; y += 4) c.fillRect(Math.round(bx + (y - y0) * 0.35), y, 8 + (i % 3) * 4, 4);
  }
  c.globalAlpha = 1;
}
function _tnSurface(c, W, y, r) {
  c.fillStyle = 'rgba(255,255,255,0.65)';
  for (let x = 0; x < W; x += 5) c.fillRect(x, y, 2 + Math.floor(r() * 4), 1);
  c.fillStyle = 'rgba(8,40,80,0.22)'; c.fillRect(0, y + 1, W, 1);
}
function _tnCloud(c, x, y, s) {
  c.fillStyle = 'rgba(255,255,255,0.88)';
  c.fillRect(x, y + 3 * s, 16 * s, 3 * s); c.fillRect(x + 3 * s, y, 9 * s, 4 * s); c.fillRect(x + 9 * s, y + s, 8 * s, 3 * s);
  c.fillStyle = 'rgba(170,200,230,0.55)'; c.fillRect(x + s, y + 5 * s, 14 * s, s);
}
function _tnBubbles(c, pts) {
  pts.forEach(([x, y, s]) => {
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x, y, s, s);
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(x, y, 1, 1);
  });
}
function _tnJelly(c, x, y, col, a) {
  c.fillStyle = col;
  c.globalAlpha = 0.22 * a; c.fillRect(x - 10, y - 7, 20, 17);
  c.globalAlpha = 0.85 * a; c.fillRect(x - 6, y, 12, 4); c.fillRect(x - 4, y - 2, 8, 2); c.fillRect(x - 2, y - 3, 4, 1);
  c.fillStyle = '#fff'; c.globalAlpha = 0.6 * a; c.fillRect(x - 3, y - 1, 2, 2);
  c.fillStyle = col; c.globalAlpha = 0.6 * a; for (let k = -4; k <= 4; k += 4) c.fillRect(x + k, y + 4, 1, 7);
  c.globalAlpha = 1;
}
function _tnKelp(c, x, base, h, i, c1, c2) {
  for (let y = 0; y < h; y += 3) {
    c.fillStyle = (y / 3) % 2 ? c1 : c2;
    c.fillRect(x + Math.round(Math.sin(y * 0.5 + i) * 2), base - y, 3, 3);
    if (y % 9 === 0) c.fillRect(x + Math.round(Math.sin(y * 0.5 + i) * 2) + 3, base - y, 2, 2);
  }
}
function _tnLily(c, x, y, flower) {
  c.fillStyle = '#0b3a1c'; c.fillRect(x - 8, y, 16, 5); c.fillRect(x - 6, y - 1, 12, 1); c.fillRect(x - 6, y + 5, 12, 1);
  c.fillStyle = '#2f9a4a'; c.fillRect(x - 7, y + 1, 14, 3);
  c.fillStyle = '#57c26a'; c.fillRect(x - 5, y + 1, 6, 1);
  c.fillStyle = '#0b3a1c'; c.fillRect(x + 1, y + 1, 2, 3);
  if (flower) {
    c.fillStyle = '#d96b9a'; c.fillRect(x - 3, y - 3, 7, 3);
    c.fillStyle = '#ffb3d1'; c.fillRect(x - 2, y - 5, 5, 3);
    c.fillStyle = '#ffd54f'; c.fillRect(x, y - 3, 2, 2);
  }
}
function _tnFrame(c, W, H) {
  for (let i = 0; i < 22; i++) { c.fillStyle = 'rgba(5,12,28,' + (i / 22 * 0.3) + ')'; c.fillRect(0, H - 22 + i, W, 1); }
  c.fillStyle = 'rgba(6,14,30,0.28)';
  c.fillRect(0, 0, W, 1); c.fillRect(0, H - 1, W, 1); c.fillRect(0, 0, 1, H); c.fillRect(W - 1, 0, 1, H);
}

/* ---------- ТИХА ЗАТОКА: ранок, очерет, латаття ---------- */
function _tnBay(c, W, H, sea) {
  const WL = 26, r = _tnRng(11);
  _tnSky(c, W, WL, ['#8fd0ea', '#a9dcee', '#c6e8ee', '#e3f3e6']);
  _tnDisc(c, 124, 11, 11, 'rgba(255,248,205,0.35)'); _tnDisc(c, 124, 11, 8, 'rgba(255,248,205,0.6)'); _tnDisc(c, 124, 11, 5, '#fff7c2');
  _tnCloud(c, 12, 5, 1); _tnCloud(c, 66, 11, 1);
  for (let x = 0; x < W; x += 2) {
    const h1 = 7 + Math.round(Math.sin(x * 0.045) * 3 + Math.sin(x * 0.11) * 2);
    c.fillStyle = '#7fb98a'; c.fillRect(x, WL - h1, 2, h1);
    const h2 = 3 + Math.round(Math.sin(x * 0.08 + 2) * 2);
    c.fillStyle = '#5a9a66'; c.fillRect(x, WL - h2, 2, h2);
  }
  _tnWater(c, W, H, WL, sea.water);
  _tnRays(c, W, WL, H - 10, '#e6faff', 0.07, 4);
  _tnSurface(c, W, WL, r);
  // дно
  for (let x = 0; x < W; x += 4) {
    const h = 6 + Math.floor(r() * 4);
    c.fillStyle = '#5e5032'; c.fillRect(x, H - h, 4, h);
    c.fillStyle = r() < 0.5 ? '#8a7650' : '#76643f'; c.fillRect(x, H - h, 4, 2);
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.round(r() * (W - 6)), y = H - 8 + Math.round(r() * 3), w = 2 + Math.floor(r() * 4);
    c.fillStyle = _TN_K; c.fillRect(x - 1, y - 1, w + 2, 4);
    c.fillStyle = ['#7d8b99', '#9aa7b5', '#6b7785'][i % 3]; c.fillRect(x, y, w, 2);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, w, 1);
  }
  [34, 70, 120, 144].forEach((x, i) => _tnKelp(c, x, H - 7, 16 + (i % 2) * 6, i, '#2f8a4a', '#256e3b'));
  // риби
  _tnFish(c, 'round', 52, 54, 2, '#e8b53a', 1);
  [[98, 46], [108, 50], [90, 52], [102, 56]].forEach(([x, y]) => _tnFish(c, 'round', x, y, 1, '#b0bec5', -1, 0.9));
  _tnFish(c, 'long', 112, 72, 2, '#6b8e23', -1, 0.85);
  _tnFish(c, 'fat', 68, 74, 2, '#4f7a4a', 1, 0.9);
  // очерет
  [7, 14, 22, W - 8, W - 16, W - 24].forEach((x, i) => {
    const top = WL - 10 - (i * 7) % 12, b = H - 6;
    for (let y = top; y < b; y += 2) { c.fillStyle = y < WL ? '#5fa34f' : '#2f6a2f'; c.fillRect(x + (y < WL && i % 2 ? 1 : 0), y, 2, 2); }
    c.fillStyle = _TN_K; c.fillRect(x - 1, top - 8, 5, 10);
    c.fillStyle = '#7a4b22'; c.fillRect(x, top - 7, 3, 8);
    c.fillStyle = '#a0673d'; c.fillRect(x, top - 7, 1, 8);
  });
  _tnLily(c, 56, WL + 1, true); _tnLily(c, 84, WL + 2, false); _tnLily(c, 108, WL + 1, true);
  _tnBubbles(c, [[60, 66, 2], [64, 58, 2], [92, 70, 3], [118, 62, 2], [40, 76, 2]]);
}

/* ---------- ВІДКРИТЕ МОРЕ: маяк, вітрильник, чайки, хвилі ---------- */
function _tnSea(c, W, H, sea) {
  const WL = 34, r = _tnRng(5);
  _tnSky(c, W, WL, ['#58b0e8', '#74c0ee', '#93d0f3', '#b6e2f8']);
  _tnDisc(c, 132, 12, 10, 'rgba(255,248,205,0.35)'); _tnDisc(c, 132, 12, 7, 'rgba(255,248,205,0.6)'); _tnDisc(c, 132, 12, 4, '#fff7c2');
  _tnCloud(c, 56, 6, 1); _tnCloud(c, 92, 16, 1);
  // чайки
  [[74, 12], [90, 6], [52, 20]].forEach(([x, y], i) => {
    c.fillStyle = '#fff'; const up = i % 2;
    c.fillRect(x - 4, y + (up ? -1 : 0), 3, 1); c.fillRect(x - 1, y + 1, 2, 1); c.fillRect(x + 1, y + (up ? -1 : 0), 3, 1);
  });
  // вітрильник
  c.fillStyle = _TN_K; c.fillRect(101, WL - 4, 16, 5);
  c.fillStyle = '#8b4a2b'; c.fillRect(102, WL - 3, 14, 3);
  c.fillStyle = '#d8d8d8'; c.fillRect(109, WL - 20, 1, 17);
  for (let i = 0; i < 13; i++) { c.fillStyle = '#f4f4f4'; c.fillRect(110, WL - 19 + i, 1 + Math.floor(i * 0.7), 1); }
  for (let i = 0; i < 8; i++) { c.fillStyle = '#e6edf5'; c.fillRect(108 - Math.floor(i * 0.5), WL - 13 + i, 1 + Math.floor(i * 0.5), 1); }
  _tnWater(c, W, H, WL, sea.water);
  _tnRays(c, W, WL, H - 10, '#e8fbff', 0.07, 4);
  // хвилі й піна
  for (let k = 0; k < 6; k++) {
    const y = WL + 6 + k * 11;
    for (let x = ((k * 23) % 40) - 20; x < W; x += 40) {
      c.fillStyle = 'rgba(255,255,255,' + (k < 2 ? 0.4 : 0.2) + ')'; c.fillRect(x, y, 14, 2); c.fillRect(x + 4, y - 1, 6, 1);
    }
  }
  _tnSurface(c, W, WL, r);
  // острівець і маяк
  _tnBlk(c, 4, WL - 6, 36, 8, '#6e7a86'); _tnBlk(c, 9, WL - 11, 26, 6, '#7d8a96');
  c.fillStyle = '#4a8a45'; c.fillRect(12, WL - 13, 16, 2);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = _TN_K; c.fillRect(18, WL - 24 + i * 4 - 1, 12, 6);
    c.fillStyle = i % 2 ? '#d9453d' : '#f2f2f2'; c.fillRect(19, WL - 24 + i * 4, 10, 4);
    c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(26, WL - 24 + i * 4, 3, 4);
  }
  c.fillStyle = _TN_K; c.fillRect(16, WL - 27, 16, 4); c.fillStyle = '#37474f'; c.fillRect(17, WL - 26, 14, 2);
  c.fillStyle = _TN_K; c.fillRect(19, WL - 31, 10, 5); c.fillStyle = '#fff3a0'; c.fillRect(20, WL - 30, 8, 3);
  c.fillStyle = _TN_K; c.fillRect(18, WL - 34, 12, 4); c.fillStyle = '#d9453d'; c.fillRect(19, WL - 33, 10, 2);
  c.fillStyle = 'rgba(255,243,160,0.16)';
  for (let i = 0; i < 40; i++) c.fillRect(30 + i * 2, WL - 30 - Math.floor(i * 0.12), 2, 3 + Math.floor(i * 0.22));
  _tnGlow(c, 24, WL - 28, 9, '#fff3a0');
  // буй
  const bx = 132, by = WL - 4;
  c.fillStyle = _TN_K; c.fillRect(bx + 2, by - 12, 2, 8); c.fillRect(bx - 5, by - 5, 16, 12);
  c.fillStyle = '#ffd54f'; c.fillRect(bx + 4, by - 12, 5, 3);
  c.fillStyle = '#e53935'; c.fillRect(bx - 4, by - 4, 14, 4);
  c.fillStyle = '#fff'; c.fillRect(bx - 4, by, 14, 3);
  c.fillStyle = '#e53935'; c.fillRect(bx - 3, by + 3, 12, 3);
  // підводний світ
  _tnJelly(c, 54, 56, '#ff96dc', 1); _tnJelly(c, 92, 70, '#ffb0e8', 0.85);
  for (let i = 0; i < 9; i++) _tnFish(c, 'round', 96 + (i % 3) * 8 + (i >> 2), 46 + Math.floor(i / 3) * 5, 1, '#9fb8d0', -1, 0.9);
  _tnFish(c, 'fat', 122, 66, 2, '#3a5a9a', -1);
  // дно
  _tnBlk(c, 0, H - 14, 40, 14, '#4a5663'); _tnBlk(c, 6, H - 22, 24, 8, '#4a5663');
  _tnBlk(c, W - 46, H - 12, 46, 12, '#4a5663'); _tnBlk(c, W - 34, H - 19, 24, 7, '#4a5663');
  [12, 22, 34, W - 14, W - 26].forEach((x, i) => _tnKelp(c, x, H - 14, 18 + (i % 3) * 5, i, '#2f8a4a', '#256e3b'));
  _tnBubbles(c, [[70, 76, 2], [74, 68, 3], [110, 82, 2], [50, 80, 2]]);
}

/* ---------- КОРАЛОВІ РИФИ: тропіки, коралові будівлі, анемона ---------- */
function _tnReef(c, W, H, sea) {
  const WL = 26, r = _tnRng(21);
  _tnSky(c, W, WL, ['#7fdde8', '#9ae6ec', '#b8efee', '#d6f7ef']);
  _tnDisc(c, 28, 11, 10, 'rgba(255,250,210,0.35)'); _tnDisc(c, 28, 11, 7, 'rgba(255,250,210,0.6)'); _tnDisc(c, 28, 11, 4, '#fffbd0');
  _tnCloud(c, 66, 7, 1);
  // острівець із пальмою
  for (let i = 0; i < 5; i++) { c.fillStyle = i < 2 ? '#f0e0aa' : '#d9c48a'; c.fillRect(112 + i * 2, WL - 5 + i, 38 - i * 4, 1); }
  c.fillStyle = '#ecd9a0'; c.fillRect(112, WL - 4, 38, 4);
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#6e4520' : '#8b5a2b'; c.fillRect(130 + Math.floor(i * 0.3), WL - 5 - i, 2, 1); }
  [[123, 17, 9], [132, 16, 9], [126, 20, 5], [136, 20, 6]].forEach(([x, y, w]) => { c.fillStyle = _TN_K; c.fillRect(x - 1, y - 1, w + 2, 4); c.fillStyle = '#2f9a4a'; c.fillRect(x, y, w, 2); c.fillStyle = '#57c26a'; c.fillRect(x, y, w, 1); });
  c.fillStyle = '#6e4520'; c.fillRect(131, 19, 2, 2); c.fillRect(134, 19, 2, 2);
  _tnWater(c, W, H, WL, sea.water);
  _tnRays(c, W, WL, H - 10, '#fffbe0', 0.1, 5);
  _tnSurface(c, W, WL, r);
  // піщане дно
  for (let x = 0; x < W; x += 4) { const h = 7 + Math.floor(r() * 3); c.fillStyle = '#d9c48a'; c.fillRect(x, H - h, 4, h); c.fillStyle = r() < 0.4 ? '#efdca0' : '#c4ae72'; c.fillRect(x, H - h, 4, 2); }
  const b = H - 8;
  const branch = (x, h, col) => { _tnBlk(c, x - 2, b - h, 4, h, col); _tnBlk(c, x + 2, b - h * 0.6, 8, 3, col); _tnBlk(c, x + 8, b - h * 0.6 - 7, 3, 10, col); _tnBlk(c, x - 9, b - h * 0.35, 8, 3, col); _tnBlk(c, x - 9, b - h * 0.35 - 6, 3, 9, col); };
  const brain = (x, col) => { [[10, 4], [16, 4], [20, 4]].forEach(([w, h], i) => _tnBlk(c, x - w / 2, b - 12 + i * 4, w, h, col)); c.fillStyle = shade(col, 0.7); for (let k = -6; k <= 6; k += 4) { c.fillRect(Math.round(x + k), b - 9, 2, 1); c.fillRect(Math.round(x + k + 2), b - 5, 2, 1); } };
  const fan = (x, h, col) => { for (let i = -3; i <= 3; i++) _tnBlk(c, x + i * 3 - 1, b - 5 - Math.round(h * (1 - Math.abs(i) * 0.12)), 2, Math.round(h * (1 - Math.abs(i) * 0.12)), col); _tnBlk(c, x - 9, b - 5 - Math.round(h * 0.55), 19, 2, col); };
  const tube = (x, col) => [-6, 0, 6].forEach((o, i) => _tnBlk(c, x + o - 2, b - (10 + i * 5 % 14), 5, 10 + i * 5 % 14, col));
  branch(12, 26, '#ff6b8a'); brain(36, '#ffb347'); tube(58, '#c77dff'); fan(80, 26, '#4fe3d0');
  branch(118, 22, '#ffd84a'); brain(138, '#ff6bb5'); tube(154, '#ff8a5c');
  // анемона з клоуном
  for (let k = -8; k <= 8; k += 3) { pxLine(c, 98 + k, H - 6, 98 + k + (k % 2 ? 2 : -2), H - 18 - Math.abs(k) % 4, '#ff8ac0', 2); c.fillStyle = '#ffd0e8'; c.fillRect(98 + k + (k % 2 ? 2 : -2), H - 20 - Math.abs(k) % 4, 2, 2); }
  _tnFish(c, 'round', 96, H - 26, 1, '#ff7a1a', 1); _tnFish(c, 'round', 106, H - 22, 1, '#ff7a1a', -1);
  // риби
  _tnFish(c, 'flat', 58, 44, 2, '#ffd83a', 1);
  _tnFish(c, 'fat', 112, 52, 2, '#3fd1b0', -1);
  _tnFish(c, 'flat', 134, 70, 2, '#3a7fe0', -1, 0.95);
  for (let i = 0; i < 7; i++) _tnFish(c, 'round', 24 + (i % 4) * 7, 38 + Math.floor(i / 4) * 6, 1, '#ffe14a', 1, 0.95);
  [[20, 74], [52, 66], [90, 58]].forEach(([x, y], i) => _tnKelp(c, x, H - 8, 14 + i * 3, i, '#2f9a4a', '#3fbf5f'));
  _tnBubbles(c, [[70, 60, 2], [74, 52, 3], [124, 78, 2], [44, 60, 2]]);
}

/* ---------- АРКТИКА: північне сяйво, айсберги, пінгвін ---------- */
function _tnBerg(c, x, y, w, h, seed) {
  const r = _tnRng(seed), rows = [];
  for (let i = 0; i < h; i += 4) { const ww = Math.round(w * (0.35 + 0.65 * i / h)); rows.push([x + Math.round((w - ww) / 2) + Math.round((r() - 0.5) * 4), y + i, ww]); }
  for (let i = 0; i < h * 0.9; i += 4) { const ww = Math.round(w * (0.2 + 0.8 * (1 - i / (h * 0.9)))); c.fillStyle = 'rgba(160,215,245,0.35)'; c.fillRect(x + Math.round((w - ww) / 2), y + h + i, ww, 4); }
  c.fillStyle = _TN_K; rows.forEach(([a, b, ww]) => c.fillRect(a - 1, b - 1, ww + 2, 6));
  rows.forEach(([a, b, ww]) => {
    c.fillStyle = '#f4fcff'; c.fillRect(a, b, ww, 4);
    c.fillStyle = '#c3e4f7'; c.fillRect(a + Math.round(ww * 0.62), b, Math.round(ww * 0.38), 4);
    c.fillStyle = '#9fcbe6'; c.fillRect(a + ww - 3, b, 3, 4);
  });
  c.fillStyle = '#fff'; rows.forEach(([a, b]) => c.fillRect(a + 2, b, 2, 1));
}
function _tnArctic(c, W, H, sea) {
  const WL = 34, r = _tnRng(3);
  _tnSky(c, W, WL, ['#0c1a3d', '#14295a', '#1f3d73', '#2f5788']);
  for (let i = 0; i < 24; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,0.7)' : '#fff'; c.fillRect(Math.round(r() * W), Math.round(r() * (WL - 8)), 1, 1); }
  // північне сяйво
  for (let x = 0; x < W; x += 2) {
    const h = Math.round(16 + Math.sin(x * 0.06) * 7 + Math.sin(x * 0.17) * 3), y0 = 3 + Math.round(Math.sin(x * 0.04) * 3);
    c.globalAlpha = 0.16 + 0.1 * Math.sin(x * 0.05);
    c.fillStyle = x % 46 < 28 ? '#5fe0a0' : '#b36bff'; c.fillRect(x, y0, 2, h);
    c.globalAlpha = 0.55; c.fillStyle = '#e8fff4'; c.fillRect(x, y0, 2, 1);
  }
  c.globalAlpha = 1;
  _tnDisc(c, 140, 9, 4, '#eef6ff'); _tnDisc(c, 142, 8, 3, '#2a4a7c');
  _tnWater(c, W, H, WL, sea.water);
  _tnRays(c, W, WL, H - 12, '#dff4ff', 0.06, 3);
  c.fillStyle = 'rgba(235,248,255,0.12)'; for (let x = 0; x < W; x += 14) c.fillRect(x + (x * 7) % 5, WL - 2, 12, 3);
  _tnSurface(c, W, WL, r);
  // айсберги
  _tnBerg(c, 14, WL - 22, 50, 22, 3); _tnBerg(c, 104, WL - 16, 38, 16, 5);
  // пінгвін
  const px = 38, py = WL - 22;
  c.fillStyle = _TN_K; c.fillRect(px - 4, py - 10, 8, 11);
  c.fillStyle = '#1c2733'; c.fillRect(px - 3, py - 9, 6, 9);
  c.fillStyle = '#f4fcff'; c.fillRect(px - 2, py - 6, 4, 6);
  c.fillStyle = '#ff9a2a'; c.fillRect(px + 3, py - 7, 2, 1); c.fillRect(px - 3, py, 3, 1); c.fillRect(px + 1, py, 3, 1);
  c.fillStyle = '#fff'; c.fillRect(px + 1, py - 8, 1, 1);
  // крижини
  [[72, WL + 3], [30, WL + 10]].forEach(([x, y]) => { c.fillStyle = _TN_K; c.fillRect(x - 1, y - 1, 22, 6); c.fillStyle = '#e9f6ff'; c.fillRect(x, y, 20, 2); c.fillStyle = '#9fcbe6'; c.fillRect(x + 2, y + 2, 16, 2); });
  // риби
  for (let i = 0; i < 8; i++) _tnFish(c, 'round', 74 + (i % 4) * 7, 54 + Math.floor(i / 4) * 6, 1, '#aebfd0', 1, 0.9);
  _tnFish(c, 'fat', 46, 70, 2, '#b9a98a', 1, 0.95);
  _tnFish(c, 'whale', 116, 64, 2, '#9fb3c8', -1);
  _tnFish(c, 'long', 34, 54, 2, '#cfeaff', 1, 0.55);
  // дно зі снігом
  [[0, 14, 36], [30, 9, 30], [W - 44, 12, 44], [W - 30, 8, 22]].forEach(([x, h, w]) => { _tnBlk(c, x, H - h, w, h, '#46607a'); c.fillStyle = '#e9f6ff'; c.fillRect(x, H - h, w, 2); });
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 18; i++) c.fillRect(Math.round(r() * W), Math.round(r() * (H - 20)), 1 + (i % 2), 1 + (i % 2));
}

/* ---------- БЕЗОДНЯ: темрява, жерло, світні істоти ---------- */
function _tnAbyss(c, W, H, sea) {
  const r = _tnRng(31);
  _tnWater(c, W, H, 0, sea.water);
  _tnRays(c, W, 0, Math.round(H * 0.7), '#7ab8ff', 0.06, 3);
  c.fillStyle = 'rgba(0,0,0,0.24)'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(120,180,255,0.12)'; c.fillRect(0, 0, W, 3);
  // скелясті стіни
  for (let y = 14; y < H; y += 4) {
    const wl = 8 + Math.floor(r() * 10) + (y - 14) * 0.12, wr = 8 + Math.floor(r() * 10) + (y - 14) * 0.12;
    c.fillStyle = '#0a1222'; c.fillRect(0, y, wl, 4); c.fillRect(W - wr, y, wr, 4);
    c.fillStyle = '#16233a'; c.fillRect(Math.round(wl) - 2, y, 2, 4); c.fillRect(Math.round(W - wr), y, 2, 4);
  }
  c.fillStyle = '#0a1222'; c.fillRect(0, H - 6, W, 6); c.fillStyle = '#16233a'; c.fillRect(0, H - 6, W, 1);
  // жерло
  const vx = W - 46;
  _tnBlk(c, vx - 14, H - 12, 28, 6, '#3a2523'); _tnBlk(c, vx - 9, H - 18, 18, 6, '#3a2523'); _tnBlk(c, vx - 5, H - 23, 10, 5, '#3a2523');
  _tnGlow(c, vx, H - 25, 14, '#ff7a3a');
  c.fillStyle = '#ff9a3a'; c.fillRect(vx - 3, H - 25, 6, 2); c.fillStyle = '#ffd27a'; c.fillRect(vx - 1, H - 25, 2, 1);
  for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(255,176,112,' + (0.55 - i * 0.05) + ')'; c.fillRect(Math.round(vx + Math.sin(i * 1.3) * 4 + i), H - 28 - i * 5, 3, 3); }
  // планктон
  for (let i = 0; i < 26; i++) {
    c.fillStyle = i % 3 === 1 ? 'rgba(255,120,220,0.85)' : 'rgba(90,255,230,0.85)';
    c.fillRect(Math.round(14 + r() * (W - 28)), Math.round(8 + r() * (H - 30)), 1 + (i % 2), 1 + (i % 2));
  }
  // велетенський кальмар у далині
  _tnFish(c, 'squid', 58, 26, 2, '#c0392b', -1, 0.3);
  // світні медузи
  _tnGlow(c, 36, 44, 14, '#4fe3ff'); _tnJelly(c, 36, 44, '#4fe3ff', 1);
  _tnGlow(c, 104, 30, 12, '#ff7adf'); _tnJelly(c, 104, 30, '#ff7adf', 0.9);
  // вудильник із вогником
  _tnFish(c, 'fat', 70, 66, 2, '#8a5fa8', 1, 0.92);
  pxLine(c, 78, 58, 86, 48, '#5a3a78', 1); pxLine(c, 86, 48, 92, 52, '#5a3a78', 1);
  _tnGlow(c, 92, 53, 10, '#fff3a0'); c.fillStyle = '#fff3a0'; c.fillRect(91, 52, 3, 3); c.fillStyle = '#fff'; c.fillRect(92, 53, 1, 1);
  // очі в темряві
  [[24, 74], [128, 58]].forEach(([x, y]) => { c.fillStyle = '#ffd54f'; c.fillRect(x, y, 2, 2); c.fillRect(x + 6, y, 2, 2); });
}

/* ---------- ВХІД ---------- */
function drawSeaThumb(cv, sea) {
  const W = 160, H = 96, narrow = window.innerWidth <= 600;
  cv.width = W; cv.height = H;
  cv.style.width = narrow ? '100%' : W + 'px';
  cv.style.height = narrow ? 'auto' : H + 'px';
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);
  const fn = { bay: _tnBay, sea: _tnSea, reef: _tnReef, arctic: _tnArctic, abyss: _tnAbyss }[sea.id];
  try {
    if (fn) fn(c, W, H, sea); else _tnWater(c, W, H, 0, sea.water);
    _tnFrame(c, W, H);
  } catch (e) {
    c.globalAlpha = 1; _tnWater(c, W, H, 0, sea.water);
  }
  cv.dataset.thumb = sea.id;
}

// renderSeas у main.js викликає саме цю функцію
drawSeaPreview = function (canvas, s) { drawSeaThumb(canvas, s); };

// страховка: якщо якийсь інший файл перемалює список по-своєму
if (typeof renderSeas === 'function') {
  const _oldRenderSeas = renderSeas;
  renderSeas = function () {
    _oldRenderSeas();
    document.querySelectorAll('#seaList .sea-prev').forEach((cv, i) => {
      if (!cv.dataset.thumb && CONFIG.seas[i]) drawSeaThumb(cv, CONFIG.seas[i]);
    });
  };
}
