// ================== v13: Міні-гра "Підсічка" (з авто-CSS) ==================
(function () {
  // 1. Автоматично додаємо стилі, щоб не чіпати style.css
  const css = document.createElement('style');
  css.textContent = `
    .mg-wrap {
      width: 100%;
      height: 16px;
      background: #000;
      border: 3px solid #2a5f86;
      position: relative;
      margin-bottom: 10px;
      box-sizing: border-box;
      overflow: hidden;
      grid-column: 1 / -1; /* Щоб смуга розтягнулась на всю ширину панелі */
    }
    .mg-zone {
      position: absolute;
      top: 0;
      bottom: 0;
      background: repeating-linear-gradient(90deg, #4aa23a 0 6px, #2a6a22 6px 8px);
      border-left: 2px solid #7bd16a;
      border-right: 2px solid #7bd16a;
      box-shadow: 0 0 6px rgba(122, 209, 106, 0.5);
    }
    .mg-needle {
      position: absolute;
      top: -2px;
      bottom: -2px;
      width: 4px;
      background: #fff;
      box-shadow: 0 0 4px #fff, 0 0 8px #ffd54f;
      transform: translateX(-50%);
      z-index: 2;
    }
    .mg-wrap.hidden { display: none !important; }
  `;
  document.head.appendChild(css);

  let mgNeedle = 0;       // Позиція стрілки (0 - 100)
  let mgDir = 1;          // Напрямок руху (1 або -1)
  let mgZoneStart = 0;    // Початок зеленої зони
  let mgZoneWidth = 20;   // Ширина зеленої зони
  let mgActive = false;   // Чи активна міні-гра

  // 2. Коли риба клює — запускаємо міні-гру
  const _enterBite13 = Game.prototype.enterBite;
  Game.prototype.enterBite = function () {
    _enterBite13.call(this);
    
    mgActive = true;
    mgNeedle = 0;
    mgDir = 1;
    
    // Чим складніша риба (більше кліків), тим вужча зона
    mgZoneWidth = Math.max(12, 30 - (this.currentFishType.clicks / 6));
    mgZoneStart = Math.random() * (100 - mgZoneWidth);
    
    const wrap = document.getElementById('mgWrap');
    const zone = document.getElementById('mgZone');
    
    if (wrap && zone) {
      wrap.classList.remove('hidden');
      zone.style.left = mgZoneStart + '%';
      zone.style.width = mgZoneWidth + '%';
    }
  };

  // 3. Ховаємо міні-гру, коли бій закінчується
  const _hideFightPanel13 = Game.prototype.hideFightPanel;
  Game.prototype.hideFightPanel = function (result) {
    mgActive = false;
    const wrap = document.getElementById('mgWrap');
    if (wrap) wrap.classList.add('hidden');
    _hideFightPanel13.call(this, result);
  };

  // 4. Рухаємо стрілку в ігровому циклі
  const _update13 = Game.prototype.update;
  Game.prototype.update = function (dt, dtMs) {
    _update13.call(this, dt, dtMs);
    
    if (mgActive && this.state === STATE.FIGHT) {
      // ЗБІЛЬШЕНО ШВИДКІСТЬ (тепер стрілка бігає швидше)
      mgNeedle += 0.6 * dt * mgDir;
      
      if (mgNeedle >= 100) { mgNeedle = 100; mgDir = -1; }
      if (mgNeedle <= 0) { mgNeedle = 0; mgDir = 1; }
      
      const needleEl = document.getElementById('mgNeedle');
      if (needleEl) needleEl.style.left = mgNeedle + '%';
    }
  };

  // 5. Перехоплюємо тап
  const _tapFight13 = Game.prototype.tapFight;
  Game.prototype.tapFight = function (auto = false) {
    // Автотап працює як звичайно, не бере участі в міні-грі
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
        mgZoneWidth = Math.max(12, 30 - (this.currentFishType.clicks / 6));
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
})();
