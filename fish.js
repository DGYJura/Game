// Піксельні спрайти (дивляться вправо): b — тіло, d — плавці/хвіст, w — черево, e — око
const SPRITES = {
  round: [
    '....dd......',
    '...bbbbb....',
    'd.bbbbbbbb..',
    'ddbbbbbbbeb.',
    'ddbbbbbbbbbb',
    'd.wwwwwwww..',
    '...wwwww....',
  ],
  long: [
    '..........dd....',
    'd......bbbb.....',
    'dd.bbbbbbbbbbbb.',
    'dddbbbbbbbbbbebb',
    'dd.wwwwwwwwwwww.',
    'd......wwww.....',
  ],
  fat: [
    '.....dd.....',
    '....bbbbb...',
    '..bbbbbbbbb.',
    'd.bbbbbbbbbb',
    'ddbbbbbbbebb',
    'ddbbbbbbbbbb',
    'd.wwwwwwwww.',
    '..wwwwwwww..',
    '....wwww....',
  ],
  // камбала — плоска
  flat: [
    '....dddd....',
    '..bbbbbbbb..',
    'dbbbbbbbbbeb',
    'dbbbbbbbbbbb',
    '..wwwwwwww..',
    '....wwww....',
  ],
  // акула — зі спинним плавцем
  shark: [
    '.......d........',
    '......dd........',
    'd....bbbbbbb....',
    'dd.bbbbbbbbbbbb.',
    'ddbbbbbbbbbbbbeb',
    'dd.bbbbbbbbbbbbb',
    'd..wwwwwwwwwww..',
    '.....wwwww..d...',
  ],
};
const OUTLINE = '#0b1626';

const _shade = {};
function shade(hex, k) {
  const key = hex + k;
  if (_shade[key]) return _shade[key];
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (k < 1) { r *= k; g *= k; b *= k; }
  else { const m = k - 1; r += (255 - r) * m; g += (255 - g) * m; b += (255 - b) * m; }
  return (_shade[key] = 'rgb(' + [r, g, b].map(Math.round).join(',') + ')');
}

function drawSprite(ctx, name, cx, cy, px, color, dir = 1, silhouette = false, outline = true) {
  const rows = SPRITES[name];
  const w = rows[0].length, h = rows.length;
  const ox = Math.round(cx - (w * px) / 2), oy = Math.round(cy - (h * px) / 2);
  const get = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : rows[y][dir > 0 ? x : w - 1 - x];
  if (outline && !silhouette) {
    ctx.fillStyle = OUTLINE;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (get(x, y) !== '.') continue;
      if (get(x - 1, y) !== '.' || get(x + 1, y) !== '.' || get(x, y - 1) !== '.' || get(x, y + 1) !== '.') ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = get(x, y);
      if (c === '.') continue;
      ctx.fillStyle = silhouette ? '#16243a'
        : c === 'b' ? color : c === 'd' ? shade(color, 0.6) : c === 'w' ? shade(color, 1.45) : '#111';
      ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }
  }
}

function spriteCanvas(type, px, silhouette) {
  const rows = SPRITES[type.sprite];
  const c = document.createElement('canvas');
  c.width = (rows[0].length + 2) * px;
  c.height = (rows.length + 2) * px;
  drawSprite(c.getContext('2d'), type.sprite, c.width / 2, c.height / 2, px, type.color, 1, silhouette);
  return c;
}

// Піктограми 8x8 для дерева прокачки (x — колір, k — темніший)
const ICONS = {
  book:  ['.xxxxxx.','xkkkkkkx','xkxxxxkx','xkkkkkkx','xkxxxxkx','xkkkkkkx','xxxxxxxx','........'],
  coin:  ['..xxxx..','.xkxxkx.','xkxkkxkx','xkkxxkkx','xkxxkkkx','xkxkkxkx','.xkxxkx.','..xxxx..'],
  eye:   ['........','..xxxx..','.xkkkkx.','xkkxxkkx','xkkxxkkx','.xkkkkx.','..xxxx..','........'],
  sun:   ['x..xx..x','.x.xx.x.','..xxxx..','xxxxxxxx','xxxxxxxx','..xxxx..','.x.xx.x.','x..xx..x'],
  moon:  ['..xxx...','.xxx....','xxx.....','xxx.....','xxx.....','.xxx....','..xxxxx.','...xxx..'],
  rod:   ['.......x','......xk','.....xk.','....xk..','...xk...','..xk....','.xk.....','xk......'],
  spool: ['..xxxx..','.xkkkkx.','xkkxxkkx','xkxkkxkx','xkxkkxkx','xkkxxkkx','.xkkkkx.','..xxxx..'],
  hook:  ['...xx...','...x....','...x....','...x....','...x.x..','x..x.x..','.x.xx...','..xx....'],
  boat:  ['...x....','...xx...','...xxx..','...x....','xxxxxxxx','.xxxxxx.','..xxxx..','........'],
  star:  ['...xx...','...xx...','xxxxxxxx','.xxxxxx.','..xxxx..','..xxxx..','.xx..xx.','.x....x.'],
  bolt:  ['....xx..','...xx...','..xx....','.xxxxxx.','...xx...','..xx....','.xx.....','.x......'],
  gem:   ['..xxxx..','.xkxxkx.','xxxxxxxx','xkxxxxkx','.xkxxkx.','..xkkx..','...xx...','........'],
  clock: ['..xxxx..','.xkkkkx.','xkkxkkkx','xkkxkkkx','xkkxxxkx','xkkkkkkx','.xkkkkx.','..xxxx..'],
  net:   ['xxxxxxxx','x.x..x.x','xxxxxxxx','x.x..x.x','xxxxxxxx','x.x..x.x','xxxxxxxx','.x.xx.x.'],
};
function iconCanvas(name, color, px) {
  const rows = ICONS[name];
  const c = document.createElement('canvas');
  c.width = 8 * px; c.height = 8 * px;
  const ctx = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    ctx.fillStyle = ch === 'k' ? shade(color, 0.6) : color;
    ctx.fillRect(x * px, y * px, px, px);
  }));
  return c;
}

// Фонові риби для атмосфери (беруться з риб поточного моря)
class AmbientFish {
  constructor(canvas, type) {
    this.canvas = canvas;
    this.type = type;
    this.respawn();
  }
  respawn() {
    const fromLeft = Math.random() < 0.5;
    this.x = fromLeft ? -30 : this.canvas.width + 30;
    this.y = 50 + Math.random() * (this.canvas.height - 150);
    this.dir = fromLeft ? 1 : -1;
    this.speed = 0.2 + Math.random() * 0.3;
    this.px = Math.random() < 0.5 ? 1 : 2;
    this.wobble = Math.random() * Math.PI * 2;
  }
  update(dt) {
    this.x += this.dir * this.speed * dt;
    this.wobble += 0.04 * dt;
    this.y += Math.sin(this.wobble) * 0.1 * dt;
    if (this.dir > 0 && this.x > this.canvas.width + 40) this.respawn();
    if (this.dir < 0 && this.x < -40) this.respawn();
  }
  draw(ctx) {
    ctx.globalAlpha = 0.5;
    drawSprite(ctx, this.type.sprite, this.x, this.y, this.px, this.type.color, this.dir, false, false);
    ctx.globalAlpha = 1;
  }
}
