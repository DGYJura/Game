const STATE = { IDLE: 'idle', CASTING: 'casting', WAITING: 'waiting', FIGHT: 'fight', RESULT: 'result' };

function pxLine(ctx, x0, y0, x1, y1, color, size = 1) {
  ctx.fillStyle = color;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), size, size);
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

class FloatText {
  constructor(x, y, text, color = '#fff') { this.x = x; this.y = y; this.text = text; this.color = color; this.life = 80; }
  update() { this.y -= 0.5; this.life--; return this.life > 0; }
  draw(ctx) {
    ctx.globalAlpha = Math.min(1, this.life / 25);
    pxText(ctx, this.text, Math.min(Math.max(this.x, 60), 340), this.y, this.color, 8);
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
    this.currentFishType = null;
    this.gameMinutes = CONFIG.startHour * 60;
    this._lastShownMinute = -1;
    this.saveTimer = 0;
    this.nightK = 0;

    this.ambientFish = []; this.particles = []; this.floatTexts = [];
    this.state = STATE.IDLE; this.running = false; this.lastTime = 0; this._raf = 0;

    this.panel = document.getElementById('fightPanel');
    this.panelIcon = document.getElementById('fpIcon');
    this.panelName = document.getElementById('fpName');
    this.panelClicks = document.getElementById('fpClicks');
    this.panelNeed = document.getElementById('fpNeed');
    this.panelBarFill = document.getElementById('fpBarFill');
    this.panelTimeFill = document.getElementById('fpTimeFill');
    this.panelHint = document.getElementById('fpHint');

    this.boundLoop = this.loop.bind(this);
    this.boundCanvasDown = this.onCanvasDown.bind(this);
    this.boundPanelDown = this.onPanelDown.bind(this);
  }

  start() {
    if (this.running || !Save.data) return;
    this.reset();
    this.running = true;
    this.lastTime = performance.now();
    this.canvas.addEventListener('pointerdown', this.boundCanvasDown);
    this.panel.addEventListener('pointerdown', this.boundPanelDown);
    this._raf = requestAnimationFrame(this.boundLoop);
  }

  persist() {
    if (!Save.data) return;
    Save.data.minutes = this.gameMinutes;
    Save.save();
  }

  stop() {
    if (this.running) this.persist();
    this.running = false;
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
    this.applyLook();
    this.particles = []; this.floatTexts = [];
    this.currentFishType = null; this.fightFish = null;
    this.panel.classList.add('hidden');
    this.panel.classList.remove('win', 'fail');
    this.spawnAmbient();
    this.updateHUD();
    this.updateClockHUD(true);
  }

  hour() { return Math.floor(this.gameMinutes / 60) % 24; }

  // ====== Ввід ======
  onCanvasDown(e) {
    e.preventDefault();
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
    if (this.state !== STATE.FIGHT || !this.fightFish) return;
    this.tapFight();
  }

  // ====== Логіка ======
  castTo(x, y) {
    this.bobberTarget.x = x; this.bobberTarget.y = y;
    this.startBobber.x = this.bobber.x; this.startBobber.y = this.bobber.y;
    this.state = STATE.CASTING;
    this.castTimer = CONFIG.castDuration;
    this.currentFishType = this.pickFishType();
  }

  pickFishType() {
    const h = this.hour(), m = this.mods;
    const isNight = h >= 21 || h < 5, isDay = h >= 9 && h < 17;
    const pool = CONFIG.fishTypes.filter(f => !f.when || (f.when === 'night' ? isNight : isDay));
    const w = pool.map(f => {
      let k = f.weight;
      if (f.weight <= 14) k *= 1 + m.rare;
      if (f.when === 'night') k *= 1 + m.nightFish;
      return k;
    });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[0];
  }

  enterWaiting() { this.state = STATE.WAITING; this.waitTimer = Stats.wait(this.mods); }

  enterBite() {
    this.state = STATE.FIGHT;
    this.fightFish = { progress: 0 };
    this.fightNeed = Stats.clicks(this.currentFishType, this.mods);
    this.fightTotal = Stats.time(this.currentFishType, this.mods);
    this.fightRemaining = this.fightTotal;
    this.showFightPanel();
  }

  tapFight() {
    const double = Math.random() < this.mods.doubleTap;
    this.fightFish.progress = Math.min(this.fightNeed, this.fightFish.progress + (double ? 2 : 1));
    this.panelClicks.textContent = this.fightFish.progress;
    this.panelBarFill.style.width = (this.fightFish.progress / this.fightNeed * 100) + '%';
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, double ? 6 : 3, double ? '#ffd54f' : this.currentFishType.color);
    if (this.fightFish.progress >= this.fightNeed) this.winFight();
  }

  winFight() {
    const type = this.currentFishType, pos = this.getFightFishPos();
    const first = !Save.data.index[type.id];
    const rec = Save.data.index[type.id] || (Save.data.index[type.id] = { count: 0 });
    rec.count++;
    const reward = Math.round(type.points * (1 + this.mods.coins));
    const bonus = Math.random() < this.mods.treasure ? reward : 0;
    Save.data.coins += reward + bonus;
    Save.data.total++;
    Save.data.minutes = this.gameMinutes;
    Save.save();

    this.spawnSplash(pos.x, pos.y, 14, type.color);
    let dy = 14;
    this.floatTexts.push(new FloatText(pos.x, pos.y - dy, '+' + reward, '#ffe082'));
    if (bonus) { dy += 14; this.floatTexts.push(new FloatText(pos.x, pos.y - dy, t('treasure') + ' +' + bonus, '#ffd54f')); }
    if (first) { dy += 14; this.floatTexts.push(new FloatText(pos.x, pos.y - dy, t('newFish'), '#8ef07a')); }
    this.updateHUD();

    this.hideFightPanel('win');
    this.fightFish = null;
    this.state = STATE.RESULT;
    this.resultTimer = CONFIG.resultDuration;
  }

  failFight() {
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 10, '#ff5252');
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

  getFightFishPos() {
    if (!this.fightFish) return { x: this.bobber.x, y: this.bobber.y };
    const ratio = Math.min(1, this.fightFish.progress / this.fightNeed);
    const tx = this.boat.x, ty = this.boat.y - 5;
    return { x: this.bobber.x + (tx - this.bobber.x) * ratio, y: this.bobber.y + (ty - this.bobber.y) * ratio };
  }

  showFightPanel() {
    const type = this.currentFishType;
    const ic = this.panelIcon.getContext('2d');
    ic.clearRect(0, 0, this.panelIcon.width, this.panelIcon.height);
    drawSprite(ic, type.sprite, this.panelIcon.width / 2, this.panelIcon.height / 2, 3, type.color);
    this.panelName.textContent = fishName(type);
    this.panelClicks.textContent = '0';
    this.panelNeed.textContent = this.fightNeed;
    this.panelBarFill.style.width = '0%';
    this.panelTimeFill.style.width = '100%';
    this.panelHint.textContent = t('tap');
    this.panel.classList.remove('hidden', 'win', 'fail');
  }

  hideFightPanel(result) {
    this.panel.classList.add(result);
    this.panelHint.textContent = result === 'win' ? t('win') : t('lose');
    if (result === 'win') this.panelBarFill.style.width = '100%';
    setTimeout(() => { this.panel.classList.add('hidden'); this.panel.classList.remove('win', 'fail'); }, 500);
  }

  // ====== HUD ======
  updateHUD() {
    document.getElementById('coins').textContent = Save.data.coins;
    document.getElementById('caught').textContent = Save.data.total;
  }

  updateClockHUD(force = false) {
    const totalMin = Math.floor(this.gameMinutes);
    if (!force && totalMin === this._lastShownMinute) return;
    this._lastShownMinute = totalMin;
    const day = Math.floor(totalMin / 1440) + 1;
    const hour = Math.floor((totalMin % 1440) / 60), min = totalMin % 60;
    document.getElementById('clock').textContent =
      `${t('day')} ${day} ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }

  spawnAmbient() {
    this.ambientFish = [];
    for (let i = 0; i < 6; i++) {
      const type = CONFIG.fishTypes[Math.floor(Math.random() * CONFIG.fishTypes.length)];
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

    switch (this.state) {
      case STATE.CASTING: {
        this.castTimer -= dtMs;
        const k = 1 - Math.max(0, this.castTimer) / CONFIG.castDuration;
        this.bobber.x = this.startBobber.x + (this.bobberTarget.x - this.startBobber.x) * k;
        this.bobber.y = this.startBobber.y + (this.bobberTarget.y - this.startBobber.y) * k - Math.sin(Math.PI * k) * 24;
        if (this.castTimer <= 0) this.enterWaiting();
        break;
      }
      case STATE.WAITING:
        this.waitTimer -= dtMs;
        if (this.waitTimer <= 0) this.enterBite();
        break;
      case STATE.FIGHT:
        this.fightRemaining = Math.max(0, this.fightRemaining - dtMs);
        this.panelTimeFill.style.width = (this.fightRemaining / this.fightTotal * 100) + '%';
        if (this.fightRemaining <= 0) this.failFight();
        break;
      case STATE.RESULT:
        this.resultTimer -= dtMs;
        if (this.resultTimer <= 0) this.enterIdle();
        break;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) if (!this.particles[i].update()) this.particles.splice(i, 1);
    for (let i = this.floatTexts.length - 1; i >= 0; i--) if (!this.floatTexts[i].update()) this.floatTexts.splice(i, 1);
  }

  // ====== Render ======
  render() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    const now = performance.now();

    // ніч: 0..1
    const h = (this.gameMinutes / 60) % 24;
    let n = 0;
    if (h >= 21 || h < 4) n = 1;
    else if (h >= 18) n = (h - 18) / 3;
    else if (h < 6) n = (6 - h) / 2;
    this.nightK = n;

    const bands = ['#2a80a8', '#237396', '#1d6688', '#185a7a', '#144e6c', '#10425e'];
    const bh = H / bands.length;
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh)); });

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let row = 0, y = 30; y < H - 60; y += 30, row++) {
      const off = (now * 0.02 + row * 11) % 32;
      for (let x = -32; x < W; x += 32) ctx.fillRect(Math.round(x + off), y, 10, 2);
    }

    for (const a of this.ambientFish) a.draw(ctx);
    this.drawLine(ctx);
    this.drawBobber(ctx);
    if (this.state === STATE.FIGHT && this.fightFish) this.drawFightFish(ctx);
    drawRig(ctx, this.boat.x, this.boat.y, this.look, now, n);
    for (const p of this.particles) p.draw(ctx);
    for (const f of this.floatTexts) f.draw(ctx);

    const a = n * 0.45 * (1 - this.mods.night);
    if (a > 0) { ctx.fillStyle = `rgba(5,10,40,${a})`; ctx.fillRect(0, 0, W, H); }

    if (this.state === STATE.IDLE) pxText(ctx, t('hintCast'), W / 2, 22, 'rgba(255,255,255,0.9)');
    else if (this.state === STATE.WAITING) pxText(ctx, t('hintWait'), W / 2, 22, 'rgba(255,255,255,0.8)');
  }

  drawLine(ctx) {
    if (this.state === STATE.IDLE) return;
    let ex = this.bobber.x, ey = this.bobber.y - 3;
    if (this.state === STATE.FIGHT && this.fightFish) { const p = this.getFightFishPos(); ex = p.x; ey = p.y; }
    pxLine(ctx, this.rodTip.x, this.rodTip.y, ex, ey, LINE_COLORS[this.look.line]);
  }

  drawBobber(ctx) {
    const bx = Math.round(this.bobber.x);
    if (this.state === STATE.IDLE) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(Math.round(this.rodTip.x) - 1, Math.round(this.rodTip.y) - 1, 3, 3);
      return;
    }
    const y = Math.round(this.bobber.y + Math.sin(this.bobberPhase * 2) * 2);
    const rr = (Math.sin(this.bobberPhase * 1.2) + 1) / 2;
    const w = Math.round(10 + rr * 12);
    ctx.fillStyle = `rgba(255,255,255,${0.5 - rr * 0.35})`;
    ctx.fillRect(bx - w / 2, y + 3, w, 1); ctx.fillRect(bx - w / 4, y + 5, w / 2, 1);
    const col = BOBBER_COLORS[this.look.bait];
    if (this.look.bait >= 3) { ctx.globalAlpha = 0.25; ctx.fillStyle = col; ctx.fillRect(bx - 6, y - 7, 13, 12); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#222'; ctx.fillRect(bx, y - 8, 1, 4);
    ctx.fillStyle = col; ctx.fillRect(bx - 2, y - 4, 5, 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 2, y - 1, 5, 3);
  }

  drawFightFish(ctx) {
    const pos = this.getFightFishPos(), type = this.currentFishType;
    const wob = Math.round(Math.sin(this.bobberPhase * 5) * 1.5);
    drawSprite(ctx, type.sprite, pos.x, pos.y + wob, 2, type.color, pos.x < this.boat.x ? 1 : -1);
  }
}
