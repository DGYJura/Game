class Fish {
  constructor(type, canvas) {
    this.type = type;
    this.canvas = canvas;
    this.size = type.size;

    const fromLeft = Math.random() < 0.5;
    this.x = fromLeft ? -this.size * 3 : canvas.width + this.size * 3;
    this.y = 60 + Math.random() * (canvas.height - 120);
    this.dir = fromLeft ? 1 : -1;
    this.speed = type.speed;

    this.progress = 0;        // скільки кліків зроблено
    this.progressTime = 0;    // скільки мс лишилось
    this.wobble = Math.random() * Math.PI * 2;
  }

  update(dt) {
    // Рух по горизонталі
    this.x += this.dir * this.speed * dt;

    // Хвилька по вертикалі
    this.wobble += 0.06 * dt;
    this.y += Math.sin(this.wobble) * 0.35 * dt;

    // Таймер натискання
    if (this.progress > 0) {
      this.progressTime -= dt * 16.67;
      if (this.progressTime <= 0) this.resetProgress();
    }
  }

  click() {
    // Таймер стартує лише з першого кліку
    if (this.progress === 0) this.progressTime = this.type.time;
    this.progress++;
    return this.progress >= this.type.clicks; // true = спіймано
  }

  resetProgress() {
    this.progress = 0;
    this.progressTime = 0;
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    const r = this.size * 1.4; // прощаємо трохи промахів
    return dx * dx + dy * dy < r * r;
  }

  isOffScreen() {
    return (
      this.x < -this.size * 3 ||
      this.x > this.canvas.width + this.size * 3
    );
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.dir, 1);

    // Тінь
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(0, this.size * 0.8, this.size, this.size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Тіло
    ctx.fillStyle = this.type.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Хвіст
    ctx.beginPath();
    ctx.moveTo(-this.size, 0);
    ctx.lineTo(-this.size * 1.6, -this.size * 0.5);
    ctx.lineTo(-this.size * 1.6, this.size * 0.5);
    ctx.closePath();
    ctx.fill();

    // Око
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(this.size * 0.4, -this.size * 0.15, this.size * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Прогрес + таймер над рибою
    if (this.progress > 0) {
      const w = this.size * 2.2;
      const h = 6;
      const bx = this.x - w / 2;
      const by = this.y - this.size - 18;

      // Фон
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);

      // Смуга прогресу (кліки)
      const ratio = this.progress / this.type.clicks;
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(bx, by, w * ratio, h);

      // Смуга часу (знизу, тонка)
      const tRatio = Math.max(0, this.progressTime / this.type.time);
      ctx.fillStyle = tRatio > 0.3 ? '#ffd54f' : '#ff5252';
      ctx.fillRect(bx, by + h + 3, w * tRatio, 3);
    }
  }
}
