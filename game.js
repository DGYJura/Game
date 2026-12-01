const STATE = { IDLE: 'idle', CASTING: 'casting', WAITING: 'waiting', FIGHT: 'fight', RESULT: 'result' };

function pxLine(ctx, x0, y0, x1, y1, color, size = 1) {
  ctx.fillStyle = color;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), size, size);
}

// піксельна крива (квадратична Безьє) — для вигнутої вудки й провисання волосіні
function pxCurve(ctx, x0, y0, cx, cy, x1, y1, color, size = 1, steps = 12) {
  let px = x0, py = y0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    pxLine(ctx, px, py, x, y, color, size);
    px = x; py = y;
  }
}

function pxText(ctx, text, x, y, color, size = 8) {
  ctx.font = size + 'px "Press Start 2P", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000'; ctx.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
  ctx.fillStyle = color; ctx.fillText(text, Math.round(x), Math.round(y));
}

class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 3.5; this.vy = (Math.random() - 0.5) * 3.5 - 1.5;
    this.life = 30; this.maxLife = 30; this.color = color; this.size = 2;
  }
  update() { this.x += this.vx; this.y += this.vy; this.vy += 0.1; this.life--; return this.life > 0; }
  draw(ctx) {
    ctx.globalAlpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.fillRect(Math.round(this.x), Math.round(this.y), this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

// коло на воді, що розходиться від місця, де риба б'ється
class Ring {
  constructor(x, y, r = 3) { this.x = x; this.y = y; this.r = r; this.life = 26; this.max = 26; }
  update() { this.r += 0.9; this.life--; return this.life > 0; }
  draw(ctx) {
    ctx.globalAlpha = (this.life / this.max) * 0.75;
    ctx.fillStyle = '#fff';
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
      ctx.fillRect(Math.round(this.x + Math.cos(a) * this.r * 1.6), Math.round(this.y + 6 + Math.sin(a) * this.r * 0.55), 2, 1);
    }
    ctx.globalAlpha = 1;
  }
}

// ==== ДЕКОР МОРІВ: у кожного моря свій вигляд ====
function drawDecor(ctx, id, now, W, H) {
  const t = now / 1000;
  if (id === 'bay') {
    // латаття з квітами
    [[56, 64], [338, 92], [92, 196], [316, 214], [210, 40], [150, 120]].forEach(([x, y], i) => {
      const b = Math.round(Math.sin(t * 1.2 + i) * 1);
      ctx.fillStyle = '#1f6b35'; ctx.fillRect(x - 8, y + b, 16, 5); ctx.fillRect(x - 6, y - 2 + b, 12, 2); ctx.fillRect(x - 6, y + 5 + b, 12, 2);
      ctx.fillStyle = '#2f9a4a'; ctx.fillRect(x - 6, y + 1 + b, 12, 2);
      ctx.fillStyle = '#0a3d1c'; ctx.fillRect(x, y + b, 2, 3);
      if (i % 2 === 0) {
        ctx.fillStyle = '#ffb3d1'; ctx.fillRect(x - 3, y - 4 + b, 7, 3);
        ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 6 + b, 3, 2);
        ctx.fillStyle = '#ffd54f'; ctx.fillRect(x, y - 3 + b, 2, 1);
      }
    });
    // очерет по краях
    [12, 24, 37, 52, W - 14, W - 27, W - 40, W - 55].forEach((x, i) => {
      const base = H - 6, h = 46 + (i * 13) % 26, sw = Math.round(Math.sin(t * 1.5 + i) * 2);
      pxLine(ctx, x, base, x + sw, base - h, '#3f7d3a', 2);
      ctx.fillStyle = '#7a4b22'; ctx.fillRect(x + sw - 1, base - h - 8, 4, 10);
      ctx.fillStyle = '#a0673d'; ctx.fillRect(x + sw, base - h - 8, 1, 10);
    });
    // бабка
    const dx = (t * 34) % (W + 60) - 30, dy = 70 + Math.sin(t * 3) * 16;
    ctx.fillStyle = '#2fd0c0'; ctx.fillRect(Math.round(dx), Math.round(dy), 6, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const f = Math.floor(t * 20) % 2;
    ctx.fillRect(Math.round(dx) + 1, Math.round(dy) - 2 + f, 2, 1); ctx.fillRect(Math.round(dx) + 1, Math.round(dy) + 2 - f, 2, 1);
  } else if (id === 'sea') {
    // піна хвиль
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let r = 0; r < 6; r++) {
      const y = 22 + r * 44, off = (t * (30 + r * 6)) % 60;
      for (let x = -60; x < W; x += 60) { ctx.fillRect(Math.round(x + off), y, 14, 2); ctx.fillRect(Math.round(x + off) + 4, y - 2, 6, 2); }
    }
    // бульбашки
    for (let i = 0; i < 9; i++) {
      const x = (i * 47 + 23) % W + Math.sin(t * 2 + i) * 3;
      const y = H - ((t * 22 + i * 37) % H);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1);
    }
    // медузи
    [0, 1].forEach(i => {
      const x = Math.round(100 + i * 190 + Math.sin(t * 0.7 + i) * 22), y = Math.round(150 + i * 40 + Math.sin(t * 1.5 + i) * 8);
      const p = Math.floor(t * 3 + i) % 2;
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ff96dc'; ctx.fillRect(x - 6, y, 12, 4 + p); ctx.fillRect(x - 4, y - 2, 8, 2);
      ctx.fillStyle = '#ffc4ee';
      for (let k = -4; k <= 4; k += 4) ctx.fillRect(x + k + Math.round(Math.sin(t * 4 + k)), y + 5 + p, 1, 6);
      ctx.globalAlpha = 1;
    });
    // корали внизу по краях
    [[16, '#e8576b'], [34, '#f08a5d'], [W - 20, '#e8576b'], [W - 40, '#f0a35d']].forEach(([x, c], i) => {
      const y = H - 4, h = 14 + (i % 2) * 8;
      ctx.fillStyle = c; ctx.fillRect(x, y - h, 3, h); ctx.fillRect(x - 5, y - h + 5, 3, 7); ctx.fillRect(x - 5, y - h + 5, 8, 2);
      ctx.fillRect(x + 5, y - h + 2, 3, 9); ctx.fillRect(x, y - h + 2, 8, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y - h, 1, 3);
    });
    // буй
    const bx = 64, by = 92 + Math.round(Math.sin(t * 1.6) * 2);
    ctx.fillStyle = '#263238'; ctx.fillRect(bx, by - 16, 2, 8);
    ctx.fillStyle = '#ffd54f'; ctx.fillRect(bx + 2, by - 16, 6, 3);
    ctx.fillStyle = '#e53935'; ctx.fillRect(bx - 6, by - 8, 14, 5);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 6, by - 3, 14, 4);
    ctx.fillStyle = '#e53935'; ctx.fillRect(bx - 5, by + 1, 12, 3);
    // чайки
    for (let i = 0; i < 2; i++) {
      const gx = Math.round((t * (38 + i * 12) + i * 170) % (W + 80) - 40), gy = Math.round(26 + i * 26 + Math.sin(t * 2 + i) * 4);
      const up = Math.floor(t * 4 + i) % 2;
      ctx.fillStyle = '#fff';
      ctx.fillRect(gx - 5, gy + (up ? -2 : 0), 4, 1); ctx.fillRect(gx - 2, gy + (up ? -1 : 1), 3, 1);
      ctx.fillRect(gx + 1, gy + (up ? -1 : 1), 3, 1); ctx.fillRect(gx + 4, gy + (up ? -2 : 0), 4, 1);
    }
  }
}

class FloatText {
  constructor(x, y, text, color = '#fff') { this.x = x; this.y = y; this.text = text; this.color = color; this.life = 80; }
  update() { this.y -= 0.5; this.life--; return this.life > 0; }
  draw(ctx) {
    ctx.globalAlpha = Math.min(1, this.life / 25);
    pxText(ctx, this.text, Math.min(Math.max(this.x, 60), ctx.canvas.width - 60), this.y, this.color, 8);
    ctx.globalAlpha = 1;
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    const W = canvas.width, H = canvas.height;

    this.boat = { x: W / 2, y: H - 30 };
    this.rodTip = { x: this.boat.x + 42, y: this.boat.y - 46 };
    this.bobber = { ...this.rodTip };
    this.bobberTarget = { ...this.rodTip };
    this.startBobber = { ...this.rodTip };
    this.bobberPhase = 0;
    this.look = { rod: 0, line: 0, bait: 0, boat: 0, skill: 0 };
    this.mods = Stats.mods();

    this.castTimer = 0; this.waitTimer = 0; this.resultTimer = 0;
    this.fightFish = null; this.fightRemaining = 0; this.fightTotal = 0; this.fightNeed = 0;
    this.fightShown = 0;   // плавний (згладжений) прогрес підтягування 0..1
    this.kick = 0;         // «ривок» після тапу 1..0
    this.bend = 0;         // вигин вудки
    this.leap = null;      // стрибок спійманої риби в човен
    this.currentFishType = null;
    this.gameMinutes = CONFIG.startHour * 60;
    this._lastShownMinute = -1;
    this.saveTimer = 0;
    this.nightK = 0;

    this.ambientFish = []; this.particles = []; this.floatTexts = []; this.rings = [];
    this.state = STATE.IDLE; this.running = false; this.lastTime = 0; this._raf = 0;

    this.panel = document.getElementById('fightPanel');
    this.panelIcon = document.getElementById('fpIcon');
    this.panelName = document.getElementById('fpName');
    this.panelClicks = document.getElementById('fpClicks');
    this.panelNeed = document.getElementById('fpNeed');
    this.panelBarFill = document.getElementById('fpBarFill');
    this.panelTimeFill = document.getElementById('fpTimeFill');
    this.panelHint = document.getElementById('fpHint');
    this.panelRarity = document.getElementById('fpRarity');

    this.boundLoop = this.loop.bind(this);
    this.boundCanvasDown = this.onCanvasDown.bind(this);
    this.boundPanelDown = this.onPanelDown.bind(this);

    // підлаштування під екран, екран не гасне, тап по полях біля карти
    this._onResize = () => { if (this.running) this.fit(); };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', () => setTimeout(this._onResize, 150));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.running) this.wake(); });
    const wrap = canvas.parentElement;
    wrap.addEventListener('pointerdown', e => {
      if (e.target !== wrap) return;
      e.preventDefault();
      if (this.state === STATE.FIGHT && this.fightFish) this.tapFight();
    });
  }

  sea() { return seaById(Save.data.sea); }

  // ====== Розмір під екран ======
  fit() {
    const vw = window.innerWidth, vh = window.innerHeight, c = this.canvas, H = 300;
    let W = Math.round(H * vw / vh);
    W = Math.max(400, Math.min(560, W)); W -= W % 2;
    if (c.width !== W || c.height !== H) {
      const d = (W - c.width) / 2;
      c.width = W; c.height = H;
      this.ctx.imageSmoothingEnabled = false;
      this.boat.x = W / 2; this.boat.y = H - 30;
      if (Save.data) {
        const bx = this.bobber.x, by = this.bobber.y;
        this.applyLook();
        if (this.state !== STATE.IDLE) {
          this.bobber.x = bx + d; this.bobber.y = by;
          this.bobberTarget.x += d; this.startBobber.x += d;
        }
      }
    }
    const k = Math.min(vw / W, vh / H);
    c.style.width = Math.floor(W * k) + 'px';
    c.style.height = Math.floor(H * k) + 'px';
    // фон навколо полотна — кольори води поточного моря
    const w = this.sea().water, n = w.length;
    c.parentElement.style.background = 'linear-gradient(to bottom,' +
      w.map((col, i) => col + ' ' + (i * 100 / n) + '% ' + ((i + 1) * 100 / n) + '%').join(',') + ')';
  }

  async wake() {
    try {
      if (navigator.wakeLock && !this._wl) {
        this._wl = await navigator.wakeLock.request('screen');
        this._wl.addEventListener('release', () => { this._wl = null; });
      }
    } catch (e) {}
  }
  unwake() { try { if (this._wl) this._wl.release(); } catch (e) {} this._wl = null; }

  // Декор малюється в центральній рамці 400×300, по боках — край моря
  drawScene(ctx, now, W, H) {
    const dx = (W - 400) / 2, id = this.sea().id;
    if (dx > 0) this.drawSides(ctx, id, now / 1000, W, H, dx);
    ctx.save(); ctx.translate(dx, 0);
    drawDecor(ctx, id, now, 400, H);
    ctx.restore();
  }

  drawSides(ctx, id, t, W, H, dx) {
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 0 : W - dx;
      const ex = i => (side < 0 ? i : W - i);   // x на відстані i від краю екрана
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, dx, H); ctx.clip();
      if (id === 'bay') {
        ctx.fillStyle = 'rgba(16,50,40,0.4)'; ctx.fillRect(x0, H - 10, dx, 10);
        for (let i = 0; i < 6; i++) {
          const x = ex(8 + i * 12), h = 44 + (i * 13) % 26, sw = Math.round(Math.sin(t * 1.5 + i + side) * 2), b = H - 6;
          pxLine(ctx, x, b, x + sw, b - h, '#3f7d3a', 2);
          ctx.fillStyle = '#7a4b22'; ctx.fillRect(x + sw - 1, b - h - 8, 4, 10);
        }
      } else if (id === 'sea') {
        ctx.fillStyle = '#4a5663'; ctx.fillRect(x0, H - 14, dx, 14);
        ctx.fillStyle = '#6e7a86'; ctx.fillRect(x0, H - 14, dx, 2);
        for (let i = 0; i < 4; i++) {
          const x = ex(10 + i * 14);
          for (let y = 0; y < 26 + i * 6; y += 4) {
            ctx.fillStyle = (y / 4) % 2 ? '#2f8a4a' : '#256e3b';
            ctx.fillRect(x + Math.round(Math.sin(t * 1.6 + y * 0.1 + i) * 2), H - 14 - y, 3, 4);
          }
        }
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        for (let r = 0; r < 6; r++) {
          const y = 22 + r * 44, off = (t * (30 + r * 6)) % 60;
          for (let x = Math.floor(x0 / 60) * 60 - 60; x < x0 + dx + 60; x += 60) {
            ctx.fillRect(Math.round(x + off), y, 14, 2); ctx.fillRect(Math.round(x + off) + 4, y - 2, 6, 2);
          }
        }
      } else if (id === 'reef') {
        ctx.fillStyle = '#d9c48a'; ctx.fillRect(x0, H - 8, dx, 8);
        ctx.fillStyle = '#efdca0'; ctx.fillRect(x0, H - 8, dx, 2);
        const cols = ['#ff6b8a', '#ffb347', '#c77dff'], b = H - 8;
        for (let i = 0; i < 3; i++) {
          const x = ex(14 + i * 24), h = 16 + (i * 9) % 18, c = cols[(i + (side > 0 ? 1 : 0)) % 3];
          ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 3, b - h - 1, 8, h + 1);
          ctx.fillStyle = c; ctx.fillRect(x - 2, b - h, 6, h);
          ctx.fillRect(x - 7, Math.round(b - h * 0.6), 5, 3); ctx.fillRect(x + 4, Math.round(b - h * 0.8), 5, 3);
        }
        for (let i = 0; i < 2; i++) {
          const x = ex(80 + i * 14);
          for (let y = 0; y < 34 + i * 8; y += 4) {
            ctx.fillStyle = (y / 4) % 2 ? '#2f9a4a' : '#3fbf5f';
            ctx.fillRect(x + Math.round(Math.sin(t * 1.6 + y * 0.12 + i) * 3), b - y, 3, 4);
          }
        }
      } else if (id === 'arctic') {
        for (let x = x0; x < x0 + dx; x += 4) {
          ctx.globalAlpha = 0.10 + 0.05 * Math.sin(t + x * 0.05);
          ctx.fillStyle = x % 24 < 12 ? '#5fe0a0' : '#b36bff';
          ctx.fillRect(x, 0, 4, Math.round(30 + Math.sin(x * 0.04 + t * 0.6) * 14));
        }
        ctx.globalAlpha = 1;
        const cx = ex(30);
        for (let i = 0; i < 5; i++) {
          const w = 18 + i * 9, l = Math.round(cx - w / 2), y = 52 + i * 4;
          ctx.fillStyle = '#0b1626'; ctx.fillRect(l - 1, y - 1, w + 2, 6);
          ctx.fillStyle = '#f4fcff'; ctx.fillRect(l, y, w, 4);
          ctx.fillStyle = '#c3e4f7'; ctx.fillRect(Math.round(cx + w * 0.1), y, Math.round(w * 0.4), 4);
        }
        for (let i = 0; i < 2; i++) {
          const x = Math.round(x0 + ((t * 5 + i * 40 + (side > 0 ? 20 : 0)) % (dx + 30)) - 15), y = 140 + i * 55;
          ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 1, y - 1, 24, 7);
          ctx.fillStyle = '#e9f6ff'; ctx.fillRect(x, y, 22, 3);
          ctx.fillStyle = '#9fcbe6'; ctx.fillRect(x + 2, y + 3, 18, 2);
        }
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        for (let i = 0; i < 8; i++) ctx.fillRect(Math.round(x0 + ((i * 29 + 11) % dx) + Math.sin(t + i) * 4), Math.round((t * 18 + i * 23) % H), 2, 2);
      } else if (id === 'abyss') {
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x0, 0, dx, H);
        ctx.fillStyle = '#0a1222'; ctx.fillRect(x0, H - 110, dx, 110);
        for (let i = 0; i < 8; i++) {
          if (Math.floor(t * 2 + i) % 3 === 0) continue;
          ctx.fillStyle = i % 3 === 1 ? 'rgba(255,120,220,0.8)' : 'rgba(90,255,230,0.8)';
          ctx.fillRect(Math.round(x0 + (i * 37 + 7) % dx), Math.round((i * 53 + 13) % (H - 120) + Math.sin(t * 0.9 + i) * 6), 2, 2);
        }
      }
      ctx.restore();
    }
  }

  start() {
    if (this.running || !Save.data) return;
    this.fit();
    this.reset();
    this.running = true;
    this.lastTime = performance.now();
    this.canvas.addEventListener('pointerdown', this.boundCanvasDown);
    this.panel.addEventListener('pointerdown', this.boundPanelDown);
    this._raf = requestAnimationFrame(this.boundLoop);
    this.wake();
  }

  persist() {
    if (!Save.data) return;
    Save.data.minutes = this.gameMinutes;
    Save.save();
  }

  stop() {
    if (this.running) this.persist();
    this.running = false;
    this.unwake();
    cancelAnimationFrame(this._raf);
    this.canvas.removeEventListener('pointerdown', this.boundCanvasDown);
    this.panel.removeEventListener('pointerdown', this.boundPanelDown);
    this.panel.classList.add('hidden');
    this.state = STATE.IDLE;
  }

  applyLook() {
    this.look = Look.get();
    this.mods = Stats.mods();
    const tip = rodTipOf(this.look, this.boat.x, this.boat.y);
    this.rodTip.x = tip.x; this.rodTip.y = tip.y;
    this.bobber.x = tip.x; this.bobber.y = tip.y;
  }

  reset() {
    this.state = STATE.IDLE;
    this.gameMinutes = Save.data.minutes;
    this._lastShownMinute = -1;
    this.saveTimer = 0;
    this.kick = 0; this.bend = 0; this.fightShown = 0; this.leap = null;
    this.applyLook();
    this.particles = []; this.floatTexts = []; this.rings = [];
    this.currentFishType = null; this.fightFish = null;
    this.panel.classList.add('hidden');
    this.panel.classList.remove('win', 'fail', 'danger', 'tap');
    this.spawnAmbient();
    this.updateHUD();
    this.updateClockHUD(true);
  }

  hour() { return Math.floor(this.gameMinutes / 60) % 24; }

  // ====== Ввід ======
  onCanvasDown(e) {
    e.preventDefault();
    
    // ЯКЩО БІЙ — ТАПАЄМО БУДЬ-ДЕ ПО ВОДІ (по всьому полотну)
    if (this.state === STATE.FIGHT) {
      this.tapFight();
      return;
    }
    
    // Якщо не IDLE — ігноруємо клік
    if (this.state !== STATE.IDLE) return;

    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
    if (y > this.boat.y - 20) return;
    if (Math.hypot(x - this.rodTip.x, y - this.rodTip.y) < 30) return;
    this.castTo(x, y);
  }

  onPanelDown(e) {
    e.preventDefault();
    if (this.state === STATE.FIGHT && this.fightFish) this.tapFight();
  }

  // ====== Логіка ======
  castTo(x, y) {
    this.bobberTarget.x = x; this.bobberTarget.y = y;
    this.startBobber.x = this.bobber.x; this.startBobber.y = this.bobber.y;
    this.state = STATE.CASTING;
    this.castTimer = CONFIG.castDuration;
    this.currentFishType = this.pickFishType();
  }

  // риба береться зі списку поточного моря
  pickFishType() {
    const h = this.hour(), m = this.mods, sea = this.sea();
    const isNight = h >= 21 || h < 5, isDay = h >= 9 && h < 17;
    const pool = [];
    for (const id in sea.fish) {
      const f = fishById(id);
      if (!f) continue;
      if (f.when && (f.when === 'night' ? !isNight : !isDay)) continue;
      let k = sea.fish[id];
      if (k <= 14) k *= 1 + m.rare + sea.rare;
      if (f.when === 'night') k *= 1 + m.nightFish;
      pool.push([f, k]);
    }
    let r = Math.random() * pool.reduce((a, p) => a + p[1], 0);
    for (const p of pool) { r -= p[1]; if (r <= 0) return p[0]; }
    return pool[0][0];
  }

  enterWaiting() { this.state = STATE.WAITING; this.waitTimer = Stats.wait(this.mods); }

  enterBite() {
    this.state = STATE.FIGHT;
    this.fightFish = { progress: 0 };
    this.fightShown = 0; this.kick = 0; this.autoAcc = 0;
    this.fightNeed = Stats.clicks(this.currentFishType, this.mods);
    this.fightTotal = Stats.time(this.currentFishType, this.mods);
    this.fightRemaining = this.fightTotal;
    this.showFightPanel();
    // риба клюнула: коло на воді й бризки
    this.rings.push(new Ring(this.bobber.x, this.bobber.y), new Ring(this.bobber.x, this.bobber.y, 8));
    this.spawnSplash(this.bobber.x, this.bobber.y, 8, '#fff');
  }

  // auto = true — тап від автотапу (м'якша анімація)
  tapFight(auto = false) {
    if (!this.fightFish) return;
    const double = Math.random() < this.mods.doubleTap;
    this.fightFish.progress = Math.min(this.fightNeed, this.fightFish.progress + (double ? 2 : 1));
    this.panelClicks.textContent = this.fightFish.progress;
    this.panelBarFill.style.width = (this.fightFish.progress / this.fightNeed * 100) + '%';

    // ривок: вудка згинається, волосінь натягується, екран трусить, риба смикається
    this.kick = auto ? Math.max(this.kick, 0.55) : 1;
    const pos = this.getFightFishPos();
    this.rings.push(new Ring(pos.x, pos.y));
    if (double) this.rings.push(new Ring(pos.x, pos.y, 8));
    this.spawnSplash(pos.x, pos.y, double ? 8 : (auto ? 2 : 4), double ? '#ffd54f' : (auto ? '#ffe14a' : this.currentFishType.color));
    if (!auto) {
      this.spawnSplash(pos.x, pos.y, 3, '#fff');
      this.panel.classList.remove('tap'); void this.panel.offsetWidth; this.panel.classList.add('tap');
    }

    if (this.fightFish.progress >= this.fightNeed) this.winFight();
  }

  winFight() {
    const type = this.currentFishType, pos = this.getFightFishPos(), sea = this.sea();
    const first = !Save.data.index[type.id];
    const rec = Save.data.index[type.id] || (Save.data.index[type.id] = { count: 0 });
    rec.count++;
    const dbl = Math.random() < Math.min(0.75, this.mods.doubleCatch);
    const reward = Math.round(type.points * (1 + this.mods.coins) * sea.coinMul) * (dbl ? 2 : 1);
    const bonus = Math.random() < this.mods.treasure ? reward : 0;
    const xp = Math.round(type.xp * (1 + this.mods.xp) * sea.xpMul);
    Save.data.coins += reward + bonus;
    Save.data.total++;
    const ups = Level.add(xp);
    Save.data.minutes = this.gameMinutes;
    Save.save();

    // риба вистрибує з води й летить у човен
    this.leap = { type, x0: pos.x, y0: pos.y, x1: this.boat.x, y1: this.boat.y - 12, t: 0, dur: 520 };
    this.spawnSplash(pos.x, pos.y, 16, type.color);
    this.spawnSplash(pos.x, pos.y, 8, '#fff');
    this.rings.push(new Ring(pos.x, pos.y), new Ring(pos.x, pos.y, 9));

    const texts = [['+' + reward, '#ffe082'], ['+' + xp + ' XP', '#8fd3ff']];
    if (dbl) texts.push([t('doubleReward'), '#ffa7ff']);
    if (bonus) texts.push([t('treasure') + ' +' + bonus, '#ffd54f']);
    if (first) texts.push([t('newFish'), '#8ef07a']);
    if (ups) texts.push([t('levelUp') + ' ' + Save.data.level, '#ff9ef0']);
    const base = Math.max(pos.y - 14, 14 + (texts.length - 1) * 13);
    texts.forEach((tx, i) => this.floatTexts.push(new FloatText(pos.x, base - i * 13, tx[0], tx[1])));
    if (ups) {
      this.spawnSplash(this.boat.x, this.boat.y - 20, 24, '#ffd54f');
      const chip = document.getElementById('lvlChip');
      chip.classList.add('flash'); setTimeout(() => chip.classList.remove('flash'), 900);
    }
    this.updateHUD();

    this.hideFightPanel('win');
    this.fightFish = null;
    this.state = STATE.RESULT;
    this.resultTimer = CONFIG.resultDuration;
  }

  failFight() {
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 10, '#ff5252');
    this.rings.push(new Ring(pos.x, pos.y), new Ring(pos.x, pos.y, 8));
    this.floatTexts.push(new FloatText(pos.x, pos.y - 14, t('lose'), '#ff8a80'));
    this.hideFightPanel('fail');
    this.fightFish = null;
    this.state = STATE.RESULT;
    this.resultTimer = CONFIG.resultDuration;
  }

  enterIdle() {
    this.state = STATE.IDLE;
    this.bobber.x = this.rodTip.x; this.bobber.y = this.rodTip.y;
    this.currentFishType = null;
  }

  // позиція риби: рухається до човна + б'ється з хвилюванням, яке росте, коли час спливає
  getFightFishPos() {
    if (!this.fightFish) return { x: this.bobber.x, y: this.bobber.y };
    const ratio = Math.min(1, this.fightShown);
    const tx = this.boat.x, ty = this.boat.y - 5;
    let x = this.bobber.x + (tx - this.bobber.x) * ratio;
    let y = this.bobber.y + (ty - this.bobber.y) * ratio;
    const panic = this.fightTotal ? 1 - this.fightRemaining / this.fightTotal : 0;
    const amp = (2 + 5 * panic + this.kick * 3) * (1 - ratio * 0.5);
    x += Math.sin(this.bobberPhase * 6.3) * amp;
    y += Math.sin(this.bobberPhase * 8.1 + 1) * amp * 0.5;
    return { x, y };
  }

  showFightPanel() {
    const type = this.currentFishType;
    const ic = this.panelIcon.getContext('2d');
    ic.clearRect(0, 0, this.panelIcon.width, this.panelIcon.height);
    drawSprite(ic, type.sprite, this.panelIcon.width / 2, this.panelIcon.height / 2, 3, type.color);
    this.panelName.textContent = fishName(type);
    const col = RARITY[type.rarity].color;
    this.panelRarity.textContent = t('r_' + type.rarity);
    this.panelRarity.style.color = col;
    this.panel.style.setProperty('--rarity', col);
    this.panelClicks.textContent = '0';
    this.panelNeed.textContent = this.fightNeed;
    this.panelBarFill.style.width = '0%';
    this.panelTimeFill.style.width = '100%';
    this.panelHint.textContent = t('tap');
    this.panel.classList.remove('hidden', 'win', 'fail', 'danger', 'tap');
  }

  hideFightPanel(result) {
    this.panel.classList.remove('danger', 'tap');
    this.panel.classList.add(result);
    this.panelHint.textContent = result === 'win' ? t('win') : t('lose');
    if (result === 'win') this.panelBarFill.style.width = '100%';
    setTimeout(() => { this.panel.classList.add('hidden'); this.panel.classList.remove('win', 'fail'); }, 500);
  }

  // ====== HUD ======
  updateHUD() {
    const d = Save.data;
    document.getElementById('coins').textContent = d.coins;
    document.getElementById('caught').textContent = d.total;
    document.getElementById('lvl').textContent = d.level;
    document.getElementById('xpFill').style.width = Level.pct(d) + '%';
    document.getElementById('seaName').textContent = tr(this.sea().name);
  }

  updateClockHUD(force = false) {
    const totalMin = Math.floor(this.gameMinutes);
    if (!force && totalMin === this._lastShownMinute) return;
    this._lastShownMinute = totalMin;
    const day = Math.floor(totalMin / 1440) + 1;
    const hour = Math.floor((totalMin % 1440) / 60), min = totalMin % 60;
    document.getElementById('clock').textContent =
      `${t('day')} ${day}  ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    const icon = hour >= 6 && hour < 20 ? 'sun' : 'moon';
    if (force || icon !== this._clockIcon) {
      this._clockIcon = icon;
      const c = document.getElementById('clockIcon'), x = c.getContext('2d');
      x.clearRect(0, 0, c.width, c.height);
      x.drawImage(iconCanvas(icon, icon === 'sun' ? '#ffd54f' : '#cfe3ff', 3), 0, 0);
    }
  }

  spawnAmbient() {
    this.ambientFish = [];
    const types = Object.keys(this.sea().fish).map(fishById).filter(Boolean);
    for (let i = 0; i < 6; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      this.ambientFish.push(new AmbientFish(this.canvas, type));
    }
  }

  spawnSplash(x, y, count, color) { for (let i = 0; i < count; i++) this.particles.push(new Particle(x, y, color)); }

  // ====== Loop ======
  loop(now) {
    if (!this.running) return;
    const dtMs = Math.min(now - this.lastTime, 60);
    this.lastTime = now;
    this.update(dtMs / 16.67, dtMs);
    this.render();
    this._raf = requestAnimationFrame(this.boundLoop);
  }

  update(dt, dtMs) {
    this.gameMinutes += dtMs * CONFIG.gameMinutesPerRealSecond / 1000;
    this.updateClockHUD();
    this.bobberPhase += 0.05 * dt;
    this.saveTimer += dtMs;
    if (this.saveTimer > 10000) { this.saveTimer = 0; this.persist(); }
    for (const a of this.ambientFish) a.update(dt);

    // згладжування анімації бою: ривок, вигин вудки, підтягування риби
    const fighting = this.state === STATE.FIGHT && this.fightFish;
    this.kick = Math.max(0, this.kick - 0.07 * dt);
    const ratio = fighting ? this.fightFish.progress / this.fightNeed : 0;
    const bendTarget = fighting ? 4 + 4 * (1 - ratio) + this.kick * 6 : 0;
    this.bend += (bendTarget - this.bend) * Math.min(1, 0.25 * dt);
    if (this.bend < 0.05 && !fighting) this.bend = 0;
    if (fighting) this.fightShown += (ratio - this.fightShown) * Math.min(1, 0.22 * dt);
    const tip = rodTipOf(this.look, this.boat.x, this.boat.y, this.bend);
    this.rodTip.x = tip.x; this.rodTip.y = tip.y;
    if (this.state === STATE.IDLE) { this.bobber.x = tip.x; this.bobber.y = tip.y; }

    if (this.leap) {
      this.leap.t += dtMs;
      if (this.leap.t >= this.leap.dur) {
        this.spawnSplash(this.leap.x1, this.leap.y1 + 8, 12, this.leap.type.color);
        this.spawnSplash(this.leap.x1, this.leap.y1 + 8, 6, '#fff');
        this.leap = null;
      }
    }

    switch (this.state) {
      case STATE.CASTING: {
        this.castTimer -= dtMs;
        const k = 1 - Math.max(0, this.castTimer) / CONFIG.castDuration;
        this.bobber.x = this.startBobber.x + (this.bobberTarget.x - this.startBobber.x) * k;
        this.bobber.y = this.startBobber.y + (this.bobberTarget.y - this.startBobber.y) * k - Math.sin(Math.PI * k) * 24;
        if (this.castTimer <= 0) { this.enterWaiting(); this.rings.push(new Ring(this.bobber.x, this.bobber.y)); }
        break;
      }
      case STATE.WAITING:
        this.waitTimer -= dtMs;
        if (this.waitTimer <= 0) this.enterBite();
        break;
      case STATE.FIGHT: {
        this.fightRemaining = Math.max(0, this.fightRemaining - dtMs);
        const left = this.fightRemaining / this.fightTotal;
        this.panelTimeFill.style.width = (left * 100) + '%';
        this.panel.classList.toggle('danger', left < 0.3);
        // автотап: підтягує рибу сам
        if (this.mods.autoTap > 0) {
          this.autoAcc += this.mods.autoTap * dtMs / 1000;
          while (this.autoAcc >= 1 && this.state === STATE.FIGHT && this.fightFish) { this.autoAcc -= 1; this.tapFight(true); }
        }
        if (this.state === STATE.FIGHT && this.fightRemaining <= 0) this.failFight();
        break;
      }
      case STATE.RESULT:
        this.resultTimer -= dtMs;
        if (this.resultTimer <= 0) this.enterIdle();
        break;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) if (!this.particles[i].update()) this.particles.splice(i, 1);
    for (let i = this.floatTexts.length - 1; i >= 0; i--) if (!this.floatTexts[i].update()) this.floatTexts.splice(i, 1);
    for (let i = this.rings.length - 1; i >= 0; i--) if (!this.rings[i].update()) this.rings.splice(i, 1);
  }

  // ====== Render ======
  render() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    const now = performance.now();

    const h = (this.gameMinutes / 60) % 24;
    let n = 0;
    if (h >= 21 || h < 4) n = 1;
    else if (h >= 18) n = (h - 18) / 3;
    else if (h < 6) n = (6 - h) / 2;
    this.nightK = n;

    ctx.save();
    // тряска під час бою — сильніша одразу після тапу
    if (this.state === STATE.FIGHT && this.kick > 0.05) {
      ctx.translate(Math.round((Math.random() - 0.5) * this.kick * 4), Math.round((Math.random() - 0.5) * this.kick * 3));
    }

    // вода поточного моря: смуги з дизерингом на стиках
    const bands = this.sea().water;
    const bh = H / bands.length;
    bands.forEach((c, i) => {
      const y = Math.floor(i * bh);
      ctx.fillStyle = c; ctx.fillRect(-6, y, W + 12, Math.ceil(bh));
      if (i > 0) {
        ctx.fillStyle = bands[i - 1];
        for (let x = 0; x < W; x += 8) { ctx.fillRect(x, y, 4, 2); ctx.fillRect(x + 4, y + 2, 4, 2); }
      }
    });
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let row = 0, y = 30; y < H - 60; y += 30, row++) {
      const off = (now * 0.02 * (this.sea().wave || 1) + row * 11) % 32;
      for (let x = -32; x < W; x += 32) ctx.fillRect(Math.round(x + off), y, 10, 2);
    }
    const tw = Math.floor(now / 350);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let k = 0; k < 24; k++) if ((tw + k) % 6 === 0) ctx.fillRect((k * 53) % W, (k * 37) % (H - 50), 2, 1);

    this.drawScene(ctx, now, W, H);
    for (const a of this.ambientFish) a.draw(ctx);
    for (const r of this.rings) r.draw(ctx);
    this.drawLine(ctx);
    this.drawBobber(ctx);
    if (this.state === STATE.FIGHT && this.fightFish) this.drawFightFish(ctx);
    drawRig(ctx, this.boat.x, this.boat.y, this.look, now, n, this.bend);
    this.drawLeap(ctx);
    for (const p of this.particles) p.draw(ctx);
    for (const f of this.floatTexts) f.draw(ctx);
    ctx.restore();

    const a = n * 0.45 * (1 - this.mods.night);
    if (a > 0) { ctx.fillStyle = `rgba(5,10,40,${a})`; ctx.fillRect(0, 0, W, H); }

    if (this.state === STATE.IDLE) pxText(ctx, t('hintCast'), W / 2, 22, 'rgba(255,255,255,0.9)');
    else if (this.state === STATE.WAITING) pxText(ctx, t('hintWait'), W / 2, 22, 'rgba(255,255,255,0.8)');
  }

  rigActive() { return this.state === STATE.CASTING || this.state === STATE.WAITING || this.state === STATE.FIGHT; }

  drawLine(ctx) {
    if (!this.rigActive()) return;
    const col = LINE_COLORS[this.look.line];
    let ex = this.bobber.x, ey = this.bobber.y - 3;
    if (this.state === STATE.FIGHT && this.fightFish) {
      const p = this.getFightFishPos();
      ex = p.x; ey = p.y - 13;
      // після тапу волосінь натягується, потім знову провисає
      const slack = 0.2 + (1 - this.kick) * 0.8;
      const sag = 12 * slack * (1 - Math.min(1, this.fightShown) * 0.6);
      const mx = (this.rodTip.x + ex) / 2, my = (this.rodTip.y + ey) / 2 + sag;
      const danger = this.fightRemaining / this.fightTotal < 0.3 && Math.floor(performance.now() / 120) % 2;
      pxCurve(ctx, this.rodTip.x, this.rodTip.y, mx, my, ex, ey, danger ? '#ff5252' : col, 1, 16);
      return;
    }
    pxLine(ctx, this.rodTip.x, this.rodTip.y, ex, ey, col);
  }

  drawBobber(ctx) {
    if (!this.rigActive()) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(this.rodTip.x) - 1, Math.round(this.rodTip.y) - 1, 3, 3);
      return;
    }
    // під час бою поплавок іде разом із рибою
    let bx = Math.round(this.bobber.x), by = this.bobber.y;
    const fighting = this.state === STATE.FIGHT && this.fightFish;
    if (fighting) {
      const p = this.getFightFishPos();
      bx = Math.round(p.x); by = p.y - 10;
      pxLine(ctx, bx, Math.round(by) + 3, bx, Math.round(p.y), 'rgba(255,255,255,0.5)');
    }
    const y = Math.round(by + Math.sin(this.bobberPhase * (fighting ? 5 : 2)) * 2);
    const rr = (Math.sin(this.bobberPhase * 1.2) + 1) / 2;
    const w = Math.round(10 + rr * 12);
    ctx.fillStyle = `rgba(255,255,255,${0.5 - rr * 0.35})`;
    ctx.fillRect(bx - w / 2, y + 3, w, 1); ctx.fillRect(bx - w / 4, y + 5, w / 2, 1);
    const col = BOBBER_COLORS[this.look.bait];
    if (this.look.bait >= 3) { ctx.globalAlpha = 0.25; ctx.fillStyle = col; ctx.fillRect(bx - 6, y - 7, 13, 12); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#111'; ctx.fillRect(bx - 3, y - 5, 7, 8);
    ctx.fillStyle = '#222'; ctx.fillRect(bx, y - 9, 1, 4);
    ctx.fillStyle = col; ctx.fillRect(bx - 2, y - 4, 5, 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 2, y - 1, 5, 3);
  }

  drawFightFish(ctx) {
    const pos = this.getFightFishPos(), type = this.currentFishType;
    // риба пручається: голова від човна, час від часу різко розвертається
    const away = pos.x < this.boat.x ? -1 : 1;
    const flip = Math.sin(this.bobberPhase * 3.3) > 0.85 ? -1 : 1;
    drawSprite(ctx, type.sprite, pos.x, pos.y, 2, type.color, away * flip);
  }

  // спіймана риба вистрибує з води дугою й падає в човен
  drawLeap(ctx) {
    const l = this.leap;
    if (!l) return;
    const k = Math.min(1, l.t / l.dur);
    const x = l.x0 + (l.x1 - l.x0) * k;
    const y = l.y0 + (l.y1 - l.y0) * k - Math.sin(Math.PI * k) * 48;
    const dir = (Math.floor(l.t / 90) % 2 ? 1 : -1) * (l.x1 >= l.x0 ? 1 : -1);
    drawSprite(ctx, l.type.sprite, x, y, 2, l.type.color, dir);
  }
}
