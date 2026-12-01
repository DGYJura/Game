// ================== v12: Firebase (Лідерборд) ==================
let playerId = localStorage.getItem('fishing_player_id');
if (!playerId) {
  playerId = 'player_' + Math.random().toString(36).slice(2, 10);
  localStorage.setItem('fishing_player_id', playerId);
}

let playerName = localStorage.getItem('fishing_player_name') || 'Безіменний';
const nameInput = document.getElementById('playerNameInput');
if (nameInput) {
  nameInput.value = playerName === 'Безіменний' ? '' : playerName;
  
  // Тепер при зміні імені ми не тільки відправляємо, а й оновлюємо екран
  nameInput.addEventListener('change', async (e) => {
    playerName = e.target.value.trim() || 'Безіменний';
    localStorage.setItem('fishing_player_name', playerName);
    await pushScore();
    await renderLeaderboard();
  });
}

async function pushScore() {
  // Якщо гравець ще не вибрав слот, Save.data може бути відсутнім
  if (!window.db || !Save.data) {
    console.warn('⚠️ Не можу відправити оцінку: немає бази або даних гравця');
    return;
  }
  try {
    const { ref, set } = await import("https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js");
    let maxW = 0;
    for (const id in Save.data.index) {
      if (Save.data.index[id].best > maxW) maxW = Save.data.index[id].best;
    }
    await set(ref(window.db, 'leaderboard/' + playerId), {
      name: playerName, 
      score: Save.data.total || 0, 
      level: Save.data.level || 1, 
      bestFish: maxW, 
      updated: Date.now()
    });
    console.log('✅ Score pushed to Firebase', playerName, Save.data.total);
  } catch (e) { 
    console.warn('❌ Firebase write error:', e); 
  }
}

setInterval(pushScore, 30000);
window.addEventListener('pagehide', pushScore);

async function getLeaderboard() {
  if (!window.db) return [];
  try {
    const { ref, get, query, orderByChild, limitToLast } = await import("https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js");
    const snapshot = await get(query(ref(window.db, 'leaderboard'), orderByChild('score'), limitToLast(50)));
    const list = [];
    snapshot.forEach(child => list.push({ id: child.key, ...child.val() }));
    return list.reverse();
  } catch (e) { 
    console.warn('❌ Firebase read error:', e); 
    return []; 
  }
}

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
    
    // Захист від HTML-ін'єкцій (якщо хтось введе дивний нікнейм)
    const safeName = p.name ? p.name.replace(/</g, "&lt;").replace(/>/g, "&gt;") : 'Безіменний';
    
    row.innerHTML = `
      <div class="lb-medal">${medal}</div>
      <div class="lb-name">${safeName}${isMe ? ' (ти)' : ''}</div>
      <div class="lb-score">${p.score || 0} 🐟</div>
      <div class="lb-lvl">LV${p.level || 1}</div>
    `;
    box.appendChild(row);
  });
}

// Перехоплюємо перехід на екран лідерборду
const _showScreenV12 = showScreen;
showScreen = function (name) {
  _showScreenV12(name);
  if (name === 'leaderboard') { 
    pushScore(); // відправляємо свій результат
    renderLeaderboard(); // і одразу тягнемо свіжий список
  }
};
applyLang();
