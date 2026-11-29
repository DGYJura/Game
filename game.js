// Стани гри
const STATE = {
  IDLE: 'idle',       // чекаємо, поки гравець закине вудку
  CASTING: 'casting', // летить поплавок
  WAITING: 'waiting', // чекаємо на поклів (3с)
  FIGHT: 'fight',     // показ панелі, гравець тапає
  RESULT: 'result',   // показуємо успіх/провал
};

class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y;
    this.vx = (Math.random() - 0.5) * 7;
    this.vy = (Math.random() - 0.5) * 7 - 2;
    this.life = 30; this.maxLife = 30;
    this.color = color;
    this.size = 3 + Math.random() * 3;
  }
  update() {
    this.x += this.vx; this.y += this.vy; this.vy += 0.2;
    this.life--;
    return this.life > 0;
  }
  draw(ctx) {
    ctx.globalAlpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

class FloatText {
  constructor(x, y, text, color = '#fff') {
    this.x = x; this.y = y; this.text = text; this.color = color;
    this.life = 60; this.maxLife = 60;
  }
  update() { this.y -= 1.2; this.life--; return this.life > 0; }
  draw(ctx) {
    ctx.globalAlpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.globalAlpha = 1;
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Човен + вудка
    this.boat = { x: canvas.width / 2, y: canvas.height - 45 };
    this.rodTip = { x: this.boat.x + 55, y: this.boat.y - 70 };

    // Поплавок
    this.bobber = { x: this.rodTip.x, y: this.rodTip.y };
    this.bobberTarget = { x: this.rodTip.x, y: this.rodTip.y };
    this.startBobber = { x: this.rodTip.x, y: this.rodTip.y };
    this.bobberPhase = 0;

    // Таймери
    this.castTimer = 0;
    this.waitTimer = 0;
    this.resultTimer = 0;

    // Бій
    this.fightFish = null;
    this.fightRemaining = 0;
    this.fightTotal = 0;
    this.currentFishType = null;

    // Ігровий час
    this.gameMinutes = CONFIG.startHour * 60;
    this._lastShownMinute = -1;

    // Рахунок
    this.score = 0;
    this.caught = 0;

    // Атмосфера
    this.ambientFish = [];
    this.particles = [];
    this.floatTexts = [];

    // Стан
    this.state = STATE.IDLE;
    this.running = false;
    this.lastTime = 0;

    // DOM
    this.panel = document.getElementById('fightPanel');
    this.panelEmoji = document.getElementById('fpEmoji');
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
    this.reset();
    this.running = true;
    this.lastTime = performance.now();
    this.canvas.addEventListener('pointerdown', this.boundCanvasDown);
    this.panel.addEventListener('pointerdown', this.boundPanelDown);
    requestAnimationFrame(this.boundLoop);
  }

  stop() {
    this.running = false;
    this.canvas.removeEventListener('pointerdown', this.boundCanvasDown);
    this.panel.removeEventListener('pointerdown', this.boundPanelDown);
    this.panel.classList.add('hidden');
    this.state = STATE.IDLE;
  }

  reset() {
    this.state = STATE.IDLE;
    this.score = 0;
    this.caught = 0;
    this.gameMinutes = CONFIG.startHour * 60;
    this._lastShownMinute = -1;
    this.bobber.x = this.rodTip.x;
    this.bobber.y = this.rodTip.y;
    this.particles = [];
    this.floatTexts = [];
    this.currentFishType = null;
    this.fightFish = null;
    this.panel.classList.add('hidden');
    this.panel.classList.remove('win', 'fail');
    this.spawnAmbient();
    this.updateHUD();
    this.updateClockHUD(true);
  }

  // ====== Ввід ======

  onCanvasDown(e) {
    e.preventDefault();
    if (this.state !== STATE.IDLE) return;

    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);

    // не закидаємо на човен
    if (y > this.boat.y - 30) return;
    if (Math.hypot(x - this.rodTip.x, y - this.rodTip.y) < 60) return;

    this.castTo(x, y);
  }

  onPanelDown(e) {
    e.preventDefault();
    if (this.state !== STATE.FIGHT || !this.fightFish) return;
    this.tapFight();
  }

  // ====== Логіка ======

  castTo(x, y) {
    this.bobberTarget.x = x;
    this.bobberTarget.y = y;
    this.startBobber.x = this.bobber.x;
    this.startBobber.y = this.bobber.y;
    this.state = STATE.CASTING;
    this.castTimer = CONFIG.castDuration;
    this.currentFishType = this.pickFishType();
  }

  pickFishType() {
    const r = Math.random();
    if (r < 0.60) return CONFIG.fishTypes[0];
    if (r < 0.90) return CONFIG.fishTypes[1];
    return CONFIG.fishTypes[2];
  }

  enterWaiting() {
    this.state = STATE.WAITING;
    this.waitTimer = CONFIG.waitDuration;
  }

  enterBite() {
    this.state = STATE.FIGHT;
    this.fightFish = { progress: 0 };
    this.fightTotal = this.currentFishType.time;
    this.fightRemaining = this.fightTotal;
    this.showFightPanel();
  }

  tapFight() {
    if (!this.fightFish) return;
    this.fightFish.progress++;
    const need = this.currentFishType.clicks;
    const ratio = this.fightFish.progress / need;

    this.panelClicks.textContent = this.fightFish.progress;
    this.panelBarFill.style.width = (ratio * 100) + '%';

    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 3, this.currentFishType.color);

    if (this.fightFish.progress >= need) this.winFight();
  }

  winFight() {
    const type = this.currentFishType;
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 20, type.color);
    this.floatTexts.push(new FloatText(pos.x, pos.y - 20, '+' + type.points, '#ffe082'));
    this.score += type.points;
    this.caught++;
    this.updateHUD();

    this.hideFightPanel('win');
    this.fightFish = null;
    this.state = STATE.RESULT;
    this.resultTimer = CONFIG.resultDuration;
  }

  failFight() {
    const type = this.currentFishType;
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 12, '#ff5252');
    this.floatTexts.push(new FloatText(pos.x, pos.y - 20, 'Втекла!', '#ff8a80'));

    this.hideFightPanel('fail');
    this.fightFish = null;
    this.state = STATE.RESULT;
    this.resultTimer = CONFIG.resultDuration;
  }

  enterIdle() {
    this.state = STATE.IDLE;
    this.bobber.x = this.rodTip.x;
    this.bobber.y = this.rodTip.y;
    this.currentFishType = null;
  }

  getFightFishPos() {
    if (!this.fightFish || !this.currentFishType) {
      return { x: this.bobber.x, y: this.bobber.y };
    }
    const ratio = this.fightFish.progress / this.currentFishType.clicks;
    const tx = this.boat.x;
    const ty = this.boat.y - 10;
    return {
      x: this.bobber.x + (tx - this.bobber.x) * ratio,
      y: this.bobber.y + (ty - this.bobber.y) * ratio,
    };
  }

  showFightPanel() {
    const t = this.currentFishType;
    this.panelEmoji.textContent = t.emoji || '🐟';
    this.panelName.textContent = t.name;
    this.panelClicks.textContent = '0';
    this.panelNeed.textContent = t.clicks;
    this.panelBarFill.style.width = '0%';
    this.panelTimeFill.style.width = '100%';
    this.panelHint.textContent = 'ТАПАЙ!';
    this.panel.classList.remove('hidden', 'win', 'fail');
  }

  hideFightPanel(result) {
    this.panel.classList.add(result);
    this.panelHint.textContent = result === 'win' ? 'Спіймано!' : 'Втекла!';
    if (result === 'win') this.panelBarFill.style.width = '100%';
    setTimeout(() => {
      this.panel.classList.add('hidden');
      this.panel.classList.remove('win', 'fail');
    }, 500);
  }

  // ====== HUD ======

  updateHUD() {
    document.getElementById('score').textContent = this.score;
    document.getElementById('caught').textContent = this.caught;
  }

  updateClockHUD(force = false) {
    const totalMin = Math.floor(this.gameMinutes);
    if (!force && totalMin === this._lastShownMinute) return;
    this._lastShownMinute = totalMin;

    const day = Math.floor(totalMin / (24 * 60)) + 1;
    const hour = Math.floor((totalMin % (24 * 60)) / 60);
    const min = totalMin % 60;
    document.getElementById('clock').textContent =
      `День ${day} · ${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }

  spawnAmbient() {
    this.ambientFish = [];
    for (let i = 0; i < 5; i++) {
      const type = CONFIG.fishTypes[Math.floor(Math.random() * CONFIG.fishTypes.length)];
      this.ambientFish.push(new AmbientFish(this.canvas, type));
    }
  }

  spawnSplash(x, y, count, color) {
    for (let i = 0; i < count; i++) this.particles.push(new Particle(x, y, color));
  }

  // ====== Loop ======

  loop(now) {
    if (!this.running) return;
    const dtMs = Math.min(now - this.lastTime, 60);
    const dt = dtMs / 16.67;
    this.lastTime = now;
    this.update(dt, dtMs);
    this.render();
    requestAnimationFrame(this.boundLoop);
  }

  update(dt, dtMs) {
    // Ігровий час
    this.gameMinutes += dtMs * CONFIG.gameMinutesPerRealSecond / 1000;
    this.updateClockHUD();

    this.bobberPhase += 0.05 * dt;

    for (const a of this.ambientFish) a.update(dt);

    switch (this.state) {
      case STATE.CASTING: {
        this.castTimer -= dtMs;
        const t = 1 - Math.max(0, this.castTimer) / CONFIG.castDuration;
        this.bobber.x = this.startBobber.x + (this.bobberTarget.x - this.startBobber.x) * t;
        this.bobber.y = this.startBobber.y + (this.bobberTarget.y - this.startBobber.y) * t;
        if (this.castTimer <= 0) this.enterWaiting();
        break;
      }
      case STATE.WAITING: {
        this.waitTimer -= dtMs;
        if (this.waitTimer <= 0) this.enterBite();
        break;
      }
      case STATE.FIGHT: {
        this.fightRemaining -= dtMs;
        if (this.fightRemaining < 0) this.fightRemaining = 0;
        this.panelTimeFill.style.width =
          (this.fightRemaining / this.fightTotal * 100) + '%';
        if (this.fightRemaining <= 0) this.failFight();
        break;
      }
      case STATE.RESULT: {
        this.resultTimer -= dtMs;
        if (this.resultTimer <= 0) this.enterIdle();
        break;
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (!this.particles[i].update()) this.particles.splice(i, 1);
    }
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      if (!this.floatTexts[i].update()) this.floatTexts.splice(i, 1);
    }
  }

  // ====== Render ======

  render() {
    const ctx = this.ctx;
    const { width: W, height: H } = this.canvas;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2c7fb8');
    grad.addColorStop(1, '#164a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Хвилі
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let y = 40; y < H; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x < W; x += 40) {
        ctx.lineTo(x, y + Math.sin((x + performance.now() * 0.002) * 0.02) * 5);
      }
      ctx.stroke();
    }

    for (const a of this.ambientFish) a.draw(ctx);

    this.drawLine(ctx);
    this.drawBobber(ctx);

    if (this.state === STATE.FIGHT && this.fightFish) this.drawFightFish(ctx);

    this.drawBoat(ctx);

    for (const p of this.particles) p.draw(ctx);
    for (const t of this.floatTexts) t.draw(ctx);

    // Підказки
    ctx.textAlign = 'center';
    if (this.state === STATE.IDLE) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Клікни по воді, щоб закинути вудку', W / 2, 40);
    } else if (this.state === STATE.WAITING) {
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '18px sans-serif';
      ctx.fillText('Чекаємо на поклів...', W / 2, 40);
    }
  }

  drawLine(ctx) {
    if (this.state === STATE.IDLE) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.rodTip.x, this.rodTip.y);
    ctx.lineTo(this.bobber.x, this.bobber.y - 6);
    ctx.stroke();
  }

  drawBobber(ctx) {
    if (this.state === STATE.IDLE) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.rodTip.x, this.rodTip.y, 4, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const bob = Math.sin(this.bobberPhase * 2) * 3;
    const y = this.bobber.y + bob;

    const rRatio = (Math.sin(this.bobberPhase * 1.2) + 1) / 2;
    ctx.strokeStyle = `rgba(255,255,255,${0.5 - rRatio * 0.35})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(this.bobber.x, y + 4, 12 + rRatio * 10, 4 + rRatio * 3, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ff5252';
    ctx.beginPath();
    ctx.arc(this.bobber.x, y, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.bobber.x, y, 6, 0, Math.PI);
    ctx.fill();

    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.bobber.x, y - 6);
    ctx.lineTo(this.bobber.x, y - 14);
    ctx.stroke();
  }

  drawFightFish(ctx) {
    const pos = this.getFightFishPos();
    const type = this.currentFishType;
    const wob = Math.sin(this.bobberPhase * 5) * 2;

    ctx.save();
    ctx.translate(pos.x, pos.y + wob);
    const angle = Math.atan2(this.boat.y - pos.y, this.boat.x - pos.x);
    ctx.rotate(angle);

    ctx.fillStyle = type.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(-26, -8);
    ctx.lineTo(-26, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(6, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBoat(ctx) {
    const { x, y } = this.boat;

    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 22, 60, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7b4a2d';
    ctx.beginPath();
    ctx.moveTo(x - 55, y);
    ctx.lineTo(x + 55, y);
    ctx.lineTo(x + 38, y + 22);
    ctx.lineTo(x - 38, y + 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#a0673d';
    ctx.fillRect(x - 55, y - 6, 110, 8);

    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 6);
    ctx.quadraticCurveTo(x + 20, y - 50, this.rodTip.x, this.rodTip.y);
    ctx.stroke();

    ctx.fillStyle = '#ffcc80';
    ctx.beginPath();
    ctx.arc(x - 20, y - 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1976d2';
    ctx.fillRect(x - 26, y - 10, 12, 10);
  }
}
