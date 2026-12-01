// ================== v12: Firebase (Лідерборд) ==================

// 1. Генеруємо унікальний ID для гравця
let playerId = localStorage.getItem('fishing_player_id');
if (!playerId) {
  playerId = 'player_' + Math.random().toString(36).slice(2, 10);
  localStorage.setItem('fishing_player_id', playerId);
}

// 2. Ім'я гравця
let playerName = localStorage.getItem('fishing_player_name') || 'Безіменний';
const nameInput = document.getElementById('playerNameInput');
if (nameInput) {
  nameInput.value = playerName === 'Безіменний' ? '' : playerName;
  nameInput.addEventListener('change', (e) => {
    playerName = e.target.value.trim() || 'Безіменний';
    localStorage.setItem('fishing_player_name', playerName);
    pushScore(); // Одразу оновлюємо в базі при зміні імені
  });
}

// 3. Відправка результату (Оптимізовано: раз на 30 сек)
async function pushScore() {
  if (!window.db || !Save.data) return;
  try {
    const { ref, set } = await import("https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js");
    
    // Знаходимо найбільшу рибу
    let maxW = 0;
    for (const id in Save.data.index) {
      if (Save.data.index[id].best > maxW) maxW = Save.data.index[id].best;
    }

    await set(ref(window.db, 'leaderboard/' + playerId), {
      name: playerName,
      score: Save.data.total,
      level: Save.data.level,
      bestFish: maxW,
      updated: Date.now()
    });
    console.log('✅ Score pushed to Firebase');
  } catch (e) {
    console.warn('Firebase write error:', e);
  }
}

// Відправляємо раз на 30 секунд, щоб не палити ліміти
setInterval(pushScore, 30000);

// Відправляємо при закритті гри
window.addEventListener('pagehide', pushScore);

// 4. Отримання лідерборду
async function getLeaderboard() {
  if (!window.db) return [];
  try {
    const { ref, get, query, orderByChild, limitToLast } = await import("https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js");
    
    // Беремо топ-50 за кількістю спійманих риб
    const snapshot = await get(query(ref(window.db, 'leaderboard'), orderByChild('score'), limitToLast(50)));
    const list = [];
    snapshot.forEach(child => list.push({ id: child.key, ...child.val() }));
    return list.reverse(); // Найбільший рахунок зверху
  } catch (e) {
    console.warn('Firebase read error:', e);
    return [];
  }
}

// 5. Відображення лідерборду
async function renderLeaderboard() {
  const box = document.getElementById('lbList');
  if (!box) return;
  box.innerHTML = '<p>Завантаження...</p>';
  
  const list = await getLeaderboard();
  
  if (!list.length) {
    box.innerHTML = '<p>Поки нікого немає. Стань першим!</p>';
    return;
  }
  
  box.innerHTML = '';
  list.forEach((p, i) => {
    const row = document.createElement('div');
    const isMe = p.id === playerId;
    row.className = 'lb-row' + (isMe ? ' me' : '');
    
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1);
    
    row.innerHTML = `
      <div class="lb-medal">${medal}</div>
      <div class="lb-name">${p.name}${isMe ? ' (ти)' : ''}</div>
      <div class="lb-score">${p.score} 🐟</div>
      <div class="lb-lvl">LV${p.level}</div>
    `;
    box.appendChild(row);
  });
}

// 6. Перехоплюємо перехід на екран лідерборду
const _showScreenV12 = showScreen;
showScreen = function (name) {
  _showScreenV12(name);
  if (name === 'leaderboard') {
    renderLeaderboard();
    pushScore(); // Відправляємо свій результат при вході
  }
};

applyLang();
