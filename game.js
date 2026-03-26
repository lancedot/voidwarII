// ==================== GAME STATE ====================
const GS = {
  phase: 'prepare',
  round: 0,
  gold: 0,
  score: 0,
  totalAttempts: 0,
  playerCells: Array(9).fill(null),
  marketTiles: [],
  selectedMarket: null,
  lastBattleResult: null,
};

// ==================== INIT ====================
function initGame() {
  Object.assign(GS, {
    phase:'prepare', round:0, gold:0,
    score:0, totalAttempts:0,
    playerCells: Array(9).fill(null),
    selectedMarket:null, lastBattleResult:null,
  });
  ENEMIES = pickEnemies(); // Fresh enemy set for new game
  awardRoundIncome();
  refreshMarketTiles();
  renderAll();
}

// Gold income scales with round (base 3 + round bonus)
function awardRoundIncome() {
  const income = 3 + GS.round;
  GS.gold += income;
  showToast(`+${income}🪙 回合收入`, 1200);
}

// ==================== MARKET ====================
function refreshMarketTiles(free=true) {
  if (!free) {
    if (GS.gold < 1) { showToast('金币不足！'); return; }
    GS.gold -= 1;
  }
  const allTiles = Object.keys(TILE_DATA);
  const commons = allTiles.filter(t => TILE_RARITY[t] === 'common');
  const rares   = allTiles.filter(t => TILE_RARITY[t] === 'rare');
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];

  // Round 0: guarantee at least 1 common (2🪙, affordable with 3🪙)
  // Round 1: at least 1 common + variety
  // Round 2+: open pool
  let picks;
  if (GS.round === 0) {
    // 2 commons + 2 wild — player can always buy at least 1
    picks = [rand(commons), rand(commons), rand(allTiles), rand(allTiles)];
  } else if (GS.round === 1) {
    // 1 common + 3 wild
    picks = [rand(commons), rand(allTiles), rand(allTiles), rand(allTiles)];
  } else {
    // Rounds 2+: open pool
    picks = Array.from({length:4}, () => rand(allTiles));
  }
  GS.marketTiles = picks;
  renderAll();
}

function selectMarket(tileId, idx) {
  if (GS.phase !== 'prepare') return;
  GS.selectedMarket = (GS.selectedMarket === tileId+'_'+idx) ? null : tileId+'_'+idx;
  renderMarket();
  renderGrid();
  document.getElementById('hint-text').textContent =
    GS.selectedMarket ? `已选: ${TILE_DATA[tileId].emoji}${TILE_DATA[tileId].name} — 点击岛屿空格放置` : '从市场选一块地，放置到你的岛屿上';
}

// ==================== GRID PLACEMENT ====================
function clickCell(idx) {
  if (GS.phase !== 'prepare') return;

  if (GS.selectedMarket) {
    if (GS.playerCells[idx]) { showToast('该格已有地块，请先摧毁再放置'); return; }
    if (GS.playerCells.filter(c=>c).length >= 9) { showToast('岛屿已满（最多9块地）'); return; }
    const tileId = GS.selectedMarket.split('_')[0];
    const cost = TILE_COSTS[TILE_RARITY[tileId]];
    if (GS.gold < cost) { showToast(`金币不足！需要 ${cost}🪙`); return; }
    GS.gold -= cost;
    const mIdx = parseInt(GS.selectedMarket.split('_')[1]);
    GS.marketTiles.splice(mIdx, 1);
    GS.playerCells[idx] = buildCell(tileId);
    GS.selectedMarket = null;
    applyMutationsAndStars();
    renderAll();
    document.getElementById('hint-text').textContent = `已放置！剩余 ${GS.gold}🪙，可继续购买或点击"出征"`;
  }
}

function destroyCell(idx) {
  if (GS.phase !== 'prepare') return;
  if (!GS.playerCells[idx]) return;
  GS.playerCells[idx] = null;
  applyMutationsAndStars();
  renderAll();
}

function buildCell(tileId) {
  const td = TILE_DATA[tileId];
  return { tileId, unit:{ ...td.unit }, stars:1, isMutant:false };
}

// ==================== MUTATIONS & STARS ====================
function applyMutationsAndStars() {
  // Reset all to their base tile unit first
  GS.playerCells = GS.playerCells.map(c=>c ? { ...buildCell(c.tileId), stars:c.stars } : null);

  const discovered = [];
  MUTATIONS.forEach(recipe=>{
    const [tA, tB] = recipe.tiles;
    for (let i=0;i<9;i++) {
      if (!GS.playerCells[i] || GS.playerCells[i].tileId!==tA || GS.playerCells[i].isMutant) continue;
      const nb = getNeighbors(i);
      for (const ni of nb) {
        if (!GS.playerCells[ni] || GS.playerCells[ni].tileId!==tB) continue;
        GS.playerCells[i] = { tileId:tA, unit:{...recipe.result}, stars:1, isMutant:true, mutantName:recipe.result.name };
        discovered.push(recipe.result.name);
        break;
      }
    }
  });

  // Star upgrades (same tileId, non-mutant)
  for (let i=0;i<9;i++) {
    if (!GS.playerCells[i] || GS.playerCells[i].isMutant) continue;
    const tid = GS.playerCells[i].tileId;
    const sameNbs = getNeighbors(i).filter(ni=>GS.playerCells[ni]&&GS.playerCells[ni].tileId===tid&&!GS.playerCells[ni].isMutant);
    GS.playerCells[i].stars = sameNbs.length>=2 ? 3 : sameNbs.length>=1 ? 2 : 1;
    // Apply star multiplier to unit stats
    const mult = GS.playerCells[i].stars===3 ? 2.25 : GS.playerCells[i].stars===2 ? 1.5 : 1;
    if (mult>1) {
      const u = GS.playerCells[i].unit;
      const defMult = 1 + (mult - 1) * 0.5; // DEF grows at half rate to prevent 1-dmg stalls
      GS.playerCells[i].unit = { ...u,
        hp:  Math.round(u.hp  * mult),
        atk: Math.round(u.atk * mult),
        def: Math.round(u.def * defMult),
      };
    }
  }

  discovered.forEach(name=>showToast(`✨ 发现变异！${name}`, 2500));
}

// ==================== BUILD ENEMY CELLS ====================
function buildEnemyCells(enemyData) {
  const cells = Array(9).fill(null);
  enemyData.tiles.forEach((tid,i)=>{
    cells[enemyData.positions[i]] = buildCell(tid);
  });
  // Apply mutations to enemy too
  MUTATIONS.forEach(recipe=>{
    const [tA,tB]=recipe.tiles;
    for (let i=0;i<9;i++) {
      if (!cells[i]||cells[i].tileId!==tA||cells[i].isMutant) continue;
      const nb=getNeighbors(i);
      for (const ni of nb) {
        if (!cells[ni]||cells[ni].tileId!==tB) continue;
        cells[i]={tileId:tA,unit:{...recipe.result},stars:1,isMutant:true};
        break;
      }
    }
  });
  return cells;
}

// ==================== BATTLE ====================
let _lastPlayerCells = null;
let _lastEnemyCells  = null;
let _activeVisualizer = null;

function startBattle() {
  if (GS.phase !== 'prepare') return;
  if (GS.playerCells.every(c=>!c)) { showToast('岛屿上没有地块！'); return; }
  GS.phase = 'battle';
  GS.totalAttempts++;
  const enemy = ENEMIES[GS.round];
  _lastEnemyCells  = buildEnemyCells(enemy);
  _lastPlayerCells = GS.playerCells.map(c => c ? { ...c, unit: { ...c.unit } } : null);
  const result = runBattle(_lastPlayerCells, _lastEnemyCells);
  GS.lastBattleResult = result;
  showBattleResult(result, enemy);
}

function showBattleResult(result, enemy) {
  // Hide controls, show battle canvas
  document.getElementById('action-panel').classList.add('hidden');
  document.getElementById('market-footer').classList.add('hidden');
  document.getElementById('phase-display').textContent = '⚔️ 战斗中…';

  const canvas = document.getElementById('battle-canvas');
  canvas.classList.remove('hidden');

  if (_activeVisualizer) _activeVisualizer.stop();
  _activeVisualizer = new BattleVisualizer(
    canvas, _lastPlayerCells, _lastEnemyCells, result,
    () => showResultPanel(result, enemy)
  );
  _activeVisualizer.start();
}

function showResultPanel(result, enemy) {
  const panel = document.getElementById('result-panel');
  const title = document.getElementById('result-title');
  const desc = document.getElementById('result-desc');
  const btn = document.getElementById('btn-next');

  panel.classList.remove('hidden');
  if (result.playerWon) {
    title.textContent = `🏆 胜利！`;
    title.style.color = '#00ff9d';
    const goldGain = 2 + Math.floor(Math.random()*2);
    GS.gold += goldGain;
    GS.score += (GS.round+1)*100;
    desc.textContent = `击败了「${enemy.name}」！获得 ${goldGain}🪙 金币`;
    btn.textContent = GS.round>=ENEMIES.length-1 ? '🏆 征服位面！' : '下一关 →';
  } else {
    title.textContent = `💔 战败`;
    title.style.color = '#ff4d4d';
    desc.textContent = `你的军队被「${enemy.name}」击溃了…`;
    btn.textContent = '重新挑战';
  }
  GS.phase = 'result';
  renderHUD();
}

function nextRound() {
  if (_activeVisualizer) { _activeVisualizer.stop(); _activeVisualizer = null; }
  const canvas = document.getElementById('battle-canvas');
  canvas.classList.add('hidden');
  document.getElementById('phase-display').textContent = '准备阶段';
  const result = GS.lastBattleResult;
  if (!result.playerWon) {
    // Retry same round — give partial income + re-roll same level enemy variant
    ENEMIES[GS.round] = ENEMY_POOLS[GS.round][Math.floor(Math.random() * ENEMY_POOLS[GS.round].length)];
    GS.phase='prepare';
    document.getElementById('result-panel').classList.add('hidden');
    document.getElementById('action-panel').classList.remove('hidden');
    document.getElementById('market-footer').classList.remove('hidden');
    awardRoundIncome();
    refreshMarketTiles(true);
    renderAll(); return;
  }
  GS.round++;
  if (GS.round >= ENEMIES.length) {
    const attemptsText = GS.totalAttempts > ENEMIES.length
      ? `（含 ${GS.totalAttempts - ENEMIES.length} 次重试）`
      : '一次通关！';
    document.getElementById('final-score').textContent =
      `最终积分：${GS.score}　总回合：${GS.totalAttempts} ${attemptsText}`;
    document.getElementById('victory-overlay').classList.remove('hidden');
    return;
  }
  GS.phase='prepare';
  document.getElementById('result-panel').classList.add('hidden');
  document.getElementById('action-panel').classList.remove('hidden');
  document.getElementById('market-footer').classList.remove('hidden');
  awardRoundIncome();
  refreshMarketTiles(true);
  renderAll();
}

function restartGame() {
  document.getElementById('victory-overlay').classList.add('hidden');
  document.getElementById('defeat-overlay').classList.add('hidden');
  initGame();
}

// ==================== RENDER ====================
function renderAll() { renderHUD(); renderGrid(); renderEnemyPanel(); renderMarket(); renderSynergies(); }

function renderHUD() {
  document.getElementById('gold-display').textContent = GS.gold;
  document.getElementById('score-display').textContent = `积分: ${GS.score}`;
  const enemy = ENEMIES[Math.min(GS.round,ENEMIES.length-1)];
  document.getElementById('round-display').textContent = `第 ${GS.round+1} / ${ENEMIES.length} 关`;
  document.getElementById('enemy-name-display').textContent = enemy ? `vs ${enemy.emoji}${enemy.name}` : '';
}

function renderGrid() {
  const grid = document.getElementById('player-grid');
  grid.innerHTML = '';
  GS.playerCells.forEach((cell,idx)=>{
    const div = document.createElement('div');
    div.className = 'grid-cell';
    div.id = `cell-${idx}`;
    // Highlight if selected market tile can be placed here
    if (!cell && GS.selectedMarket) div.classList.add('cell-highlight');
    if (cell) {
      const td = TILE_DATA[cell.tileId];
      div.classList.add('tile-sprite', `tile-${cell.tileId}`);
      const tooltipInfo = `${cell.unit.name} (${cell.unit.race}/${cell.unit.element})\n❤️HP:${cell.unit.hp} ⚔️ATK:${cell.unit.atk}\n技能: ${cell.unit.skill||'无'}`;
      div.innerHTML = `
        <div class="cell-tooltip">${tooltipInfo}</div>
        <div class="cell-emoji">${cell.isMutant ? (cell.unit.emoji||td.emoji) : td.emoji}</div>
        <div class="cell-name">${cell.unit.name}</div>
        <div class="cell-stars">${'★'.repeat(cell.stars)}</div>
        <div class="cell-stats">❤️${cell.unit.hp} ⚔️${cell.unit.atk}</div>
        ${cell.isMutant ? '<div class="mutant-badge">变异!</div>' : ''}
        <button class="destroy-btn" onclick="event.stopPropagation();destroyCell(${idx})" title="摧毁">✕</button>`;
    } else {
      div.innerHTML = `<span class="cell-empty">+</span>`;
    }
    div.addEventListener('click', ()=>clickCell(idx));
    grid.appendChild(div);
  });
}

function renderEnemyPanel() {
  const enemy = ENEMIES[Math.min(GS.round,ENEMIES.length-1)];
  document.getElementById('enemy-section-title').textContent = `${enemy.emoji} ${enemy.name}`;
  document.getElementById('enemy-desc').textContent = enemy.desc;
  const grid = document.getElementById('enemy-grid');
  grid.innerHTML = '';
  const cells = buildEnemyCells(enemy);
  cells.forEach((cell,idx)=>{
    const div = document.createElement('div');
    div.className = 'grid-cell enemy-cell';
    if (cell) {
      const td = TILE_DATA[cell.tileId];
      div.classList.add('tile-sprite', `tile-${cell.tileId}`);
      const tooltipInfo = `${cell.unit.name}\n❤️HP:${cell.unit.hp} ⚔️ATK:${cell.unit.atk}`;
      div.innerHTML = `
        <div class="cell-tooltip">${tooltipInfo}</div>
        <div class="cell-emoji">${cell.isMutant?(cell.unit.emoji||td.emoji):td.emoji}</div>
        <div class="cell-name">${cell.unit.name}</div>
        <div class="cell-stats">❤️${cell.unit.hp} ⚔️${cell.unit.atk}</div>`;
    }
    grid.appendChild(div);
  });
}

function renderMarket() {
  const container = document.getElementById('market-tiles');
  container.innerHTML = '';
  GS.marketTiles.forEach((tid,idx)=>{
    const td = TILE_DATA[tid];
    const cost = TILE_COSTS[TILE_RARITY[tid]];
    const isSelected = GS.selectedMarket === tid+'_'+idx;
    const canAfford = GS.gold >= cost;
    const div = document.createElement('div');
    div.className = `market-tile${isSelected?' selected':''}${!canAfford?' cant-afford':''}`;
    div.classList.add('tile-sprite', `tile-${tid}`);
    div.innerHTML = `
      <div class="market-emoji">${td.emoji}</div>
      <div class="market-name">${td.name}</div>
      <div class="market-unit">${td.unit.name}</div>
      <div class="market-tags"><span class="tag race">${td.unit.race}</span><span class="tag element">${td.unit.element}</span></div>
      <div class="market-cost">${cost}🪙 <span class="rarity ${TILE_RARITY[tid]}">${TILE_RARITY[tid]==='common'?'普通':TILE_RARITY[tid]==='rare'?'稀有':'史诗'}</span></div>`;
    div.addEventListener('click',()=>selectMarket(tid,idx));
    container.appendChild(div);
  });
}

function renderSynergies() {
  const { activeDescs } = computeSynergyBonuses(GS.playerCells);
  const shapes = detectShapes(GS.playerCells);
  const all = [...activeDescs, ...shapes];
  const el = document.getElementById('player-synergies');
  el.innerHTML = all.length
    ? all.map(d=>`<span class="synergy-tag">${d}</span>`).join('')
    : '<span class="synergy-empty">放置地块以激活羁绊</span>';
}

// ==================== TOAST ====================
function showToast(msg, duration=1800) {
  const t = document.getElementById('mutation-toast');
  document.getElementById('mutation-toast-text').textContent = msg;
  t.classList.remove('hidden');
  setTimeout(()=>t.classList.add('hidden'), duration);
}

// ==================== BOOT ====================
window.addEventListener('DOMContentLoaded', initGame);
