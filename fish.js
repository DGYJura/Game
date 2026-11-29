// Фонові риби, які просто плавають для атмосфери
class AmbientFish {
  constructor(canvas, type) {
    this.canvas = canvas;
    this.type = type;
    this.respawn();
  }

  respawn() {
    const fromLeft = Math.random() < 0.5;
    this.x = fromLeft ? -30 : this.canvas.width + 30;
    this.y = 80 + Math.random() * (this.canvas.height - 200);
    this.dir = fromLeft ? 1 : -1;
    this.speed = 0.3 + Math.random() * 0.5;
    this.size = 10 + Math.random() * 6;
    this.color = this.type.color;
    this.wobble = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.x += this.dir * this.speed * dt;
    this.wobble += 0.04 * dt;
    this.y += Math.sin(this.wobble) * 0.2 * dt;

    if (this.dir > 0 && this.x > this.canvas.width + 40) this.respawn();
    if (this.dir < 0 && this.x < -40) this.respawn();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.dir, 1);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.size, this.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-this.size, 0);
    ctx.lineTo(-this.size * 1.6, -this.size * 0.5);
    ctx.lineTo(-this.size * 1.6, this.size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
