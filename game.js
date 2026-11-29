// ==== Частки для бризок ====
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 7;
    this.vy = (Math.random() - 0.5) * 7 - 2;
    this.life = 30;
    this.maxLife = 30;
    this.color = color;
    this.size = 3 + Math.random() * 3;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.2;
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

// ==== Спливаючий текст "+10" ====
class FloatText {
  constructor(x, y, text, color = '#fff') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 60;
    this.maxLife = 60;
  }
  update() {
    this.y -= 1.2;
    this.life--;
    return this.life > 0;
  }
  draw(ctx) {
    ctx.globalAlpha = this.life / this.maxLife;
    ctx.fillStyle = this.color;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.globalAlpha = 1;
  }
}

// ==== Основний клас гри ====
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fish = [];
    this.particles = [];
    this.floatTexts = [];
    this.score = 0;
    this.caught = 0;
    this.spawnTimer = 0;
    this.time = 0;
    this.running = false;

    this.boundClick = this.handleClick.bind(this);
    this.boundLoop = this.loop.bind(this);
  }

  start() {
    this.reset();
    this.running = true;
    this.lastTime = performance.now();
    this.canvas.addEventListener('pointerdown', this.boundClick);
    requestAnimationFrame(this.boundLoop);
  }

  stop() {
    this.running = false;
    this.canvas.removeEventListener('pointerdown', this.boundClick);
  }

  reset() {
    this.fish = [];
    this.particles = [];
    this.floatTexts = [];
    this.score = 0;
    this.caught = 0;
    this.spawnTimer = 0;
    this.time = 0;
    this.updateHUD();
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 16.67, 3); // нормалізація під 60 FPS
    this.lastTime = now;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.boundLoop);
  }

  update(dt) {
    this.time += dt;

    // Спавн нових риб
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      if (this.fish.length < CONFIG.maxFish) this.spawnFish();
      const [a, b] = CONFIG.spawnInterval;
      this.spawnTimer = a + Math.random() * (b - a);
    }

    // Оновлення риб
    for (let i = this.fish.length - 1; i >= 0; i--) {
      const f = this.fish[i];
      f.update(dt);
      if (f.isOffScreen()) this.fish.splice(i, 1);
    }

    // Оновлення часток
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (!this.particles[i].update()) this.particles.splice(i, 1);
    }

    // Оновлення текстів
    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      if (!this.floatTexts[i].update()) this.floatTexts.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx;
    const { width, height } = this.canvas;

    // Вода
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#2c7fb8');
    grad.addColorStop(1, '#164a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Хвильки
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let y = 30; y < height; y += 45) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x < width; x += 40) {
        ctx.lineTo(x, y + Math.sin((x + this.time * 2) * 0.02) * 6);
      }
      ctx.stroke();
    }

    // Риби
    for (const f of this.fish) f.draw(ctx);

    // Частки
    for (const p of this.particles) p.draw(ctx);

    // Спливаючі тексти
    for (const t of this.floatTexts) t.draw(ctx);
  }

  spawnFish() {
    const type = CONFIG.fishTypes[Math.floor(Math.random() * CONFIG.fishTypes.length)];
    this.fish.push(new Fish(type, this.canvas));
  }

  handleClick(e) {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    // Переводимо координати екрана у координати канваса (він масштабується через CSS)
    const x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (this.canvas.height / rect.height);

    // Клікаємо зверху вниз (остання риба перевіряється першою)
    for (let i = this.fish.length - 1; i >= 0; i--) {
      const f = this.fish[i];
      if (f.containsPoint(x, y)) {
        this.spawnSplash(x, y, 6, f.type.color);
        const caught = f.click();
        if (caught) {
          this.spawnSplash(f.x, f.y, 20, f.type.color);
          this.floatTexts.push(new FloatText(f.x, f.y - 30, '+' + f.type.points, '#ffe082'));
          this.score += f.type.points;
          this.caught++;
          this.fish.splice(i, 1);
          this.updateHUD();
        }
        return;
      }
    }
  }

  spawnSplash(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  updateHUD() {
    document.getElementById('score').textContent = this.score;
    document.getElementById('caught').textContent = this.caught;
  }
}
