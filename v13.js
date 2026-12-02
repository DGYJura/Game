// ================== v13: Міні-гра "Підсічка" ==================

let mgNeedle = 0;       // Позиція стрілки (0 - 100)
let mgDir = 1;          // Напрямок руху (1 або -1)
let mgZoneStart = 0;    // Початок зеленої зони
let mgZoneWidth = 20;   // Ширина зеленої зони
let mgActive = false;   // Чи активна міні-гра

// 1. Коли риба клює — запускаємо міні-гру
const _enterBite13 = Game.prototype.enterBite;
Game.prototype.enterBite = function () {
  _enterBite13.call(this);
  
  mgActive = true;
  mgNeedle = 0;
  mgDir = 1;
  
  // Чим складніша риба (більше кліків), тим вужча зона
  mgZoneWidth = Math.max(8, 25 - (this.currentFishType.clicks / 8));
  mgZoneStart = Math.random() * (100 - mgZoneWidth);
  
  const wrap = document.getElementById('mgWrap');
  const zone = document.getElementById('mgZone');
  
  if (wrap && zone) {
    wrap.classList.remove('hidden');
    zone.style.left = mgZoneStart + '%';
    zone.style.width = mgZoneWidth + '%';
  }
};

// 2. Ховаємо міні-гру, коли бій закінчується
const _hideFightPanel13 = Game.prototype.hideFightPanel;
Game.prototype.hideFightPanel = function (result) {
  mgActive = false;
  const wrap = document.getElementById('mgWrap');
  if (wrap) wrap.classList.add('hidden');
  _hideFightPanel13.call(this, result);
};

// 3. Рухаємо стрілку в ігровому циклі
const _update13 = Game.prototype.update;
Game.prototype.update = function (dt, dtMs) {
  _update13.call(this, dt, dtMs);
  
  if (mgActive && this.state === STATE.FIGHT) {
    // Швидкість руху стрілки (чим більше, тим швидше)
    mgNeedle += 0.18 * dt * mgDir;
    
    if (mgNeedle >= 100) { mgNeedle = 100; mgDir = -1; }
    if (mgNeedle <= 0) { mgNeedle = 0; mgDir = 1; }
    
    const needleEl = document.getElementById('mgNeedle');
    if (needleEl) needleEl.style.left = mgNeedle + '%';
  }
};

// 4. Перехоплюємо тап
const _tapFight13 = Game.prototype.tapFight;
Game.prototype.tapFight = function (auto = false) {
  // Якщо це автотап (з прокачки) — він не бере участі в міні-грі, просто дає 1 тап
  if (auto || !mgActive) {
    return _tapFight13.call(this, auto);
  }

  if (!this.fightFish) return;

  // Перевіряємо, чи попала стрілка в зелену зону
  const hit = mgNeedle >= mgZoneStart && mgNeedle <= (mgZoneStart + mgZoneWidth);

  if (hit) {
    // ІДЕАЛЬНЕ ПОПАДАННЯ!
    this.fightFish.progress += Math.ceil(this.fightNeed / 2); // +50% прогресу
    this.panelClicks.textContent = this.fightFish.progress;
    this.panelBarFill.style.width = (this.fightFish.progress / this.fightNeed * 100) + '%';
    
    this.kick = 1;
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 15, '#8ef07a');
    this.floatTexts.push(new FloatText(pos.x, pos.y - 20, 'ІДЕАЛЬНО!', '#8ef07a'));

    if (this.fightFish.progress >= this.fightNeed) {
      this.winFight();
    } else {
      // Якщо риба ще жива — перекидаємо зону в інше місце
      mgZoneWidth = Math.max(8, 25 - (this.currentFishType.clicks / 8));
      mgZoneStart = Math.random() * (100 - mgZoneWidth);
      document.getElementById('mgZone').style.left = mgZoneStart + '%';
      document.getElementById('mgZone').style.width = mgZoneWidth + '%';
    }
  } else {
    // ПРОМАХ
    this.fightRemaining = Math.max(0, this.fightRemaining - 600); // Забираємо 0.6 секунди
    this.kick = 1;
    const pos = this.getFightFishPos();
    this.spawnSplash(pos.x, pos.y, 8, '#ff5252');
    this.floatTexts.push(new FloatText(pos.x, pos.y - 20, 'ПРОМАХ!', '#ff5252'));
  }
};

applyLang();
