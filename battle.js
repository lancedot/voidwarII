// ==================== BATTLE ENGINE ====================

// Apply synergy bonuses to a unit (mutates a copy)
function applyBonuses(unit, bonuses) {
  const u = { ...unit, currentHp: unit.hp };
  if (bonuses.hpMult)    u.currentHp = u.hp = Math.round(u.hp * (1 + bonuses.hpMult));
  if (bonuses.atkMult)   u.atk = Math.round(u.atk * (1 + bonuses.atkMult));
  if (bonuses.defFlat)   u.def += bonuses.defFlat;
  if (bonuses.spdFlat)   u.spd += bonuses.spdFlat;
  if (bonuses.dodge)     u.dodge = (u.dodge||0) + bonuses.dodge;
  if (bonuses.crit)      u.crit = (u.crit||0) + bonuses.crit;
  if (bonuses.lifesteal) u.lifesteal = (u.lifesteal||0) + bonuses.lifesteal;
  if (bonuses.burn)      u.burn = (u.burn||0) + bonuses.burn;
  if (bonuses.regen)     u.regen = (u.regen||0) + bonuses.regen;
  if (bonuses.revive)    u.revive = true;
  if (bonuses.physReduce)u.physReduce = (u.physReduce||0) + bonuses.physReduce;
  if (bonuses.cleanBurn) u.cleanBurn = true;
  if (bonuses.splash)    u.splash = true;
  u.currentHp = u.hp;
  u.shieldUsed = false;
  u.reviveUsed = false;
  u.usedFirstStrike = false;
  return u;
}

// Compute active synergy bonuses from a list of cells
function computeSynergyBonuses(cells) {
  const units = cells.filter(c=>c).map(c=>c.unit);
  const raceCounts={}, elCounts={};
  units.forEach(u=>{ raceCounts[u.race]=(raceCounts[u.race]||0)+1; elCounts[u.element]=(elCounts[u.element]||0)+1; });

  const bonuses = {};
  const activeDescs = [];

  function merge(src) { Object.assign(bonuses, src); }

  for (const [race,count] of Object.entries(raceCounts)) {
    const syns = RACE_SYNERGIES[race]||[];
    const active = syns.filter(s=>count>=s.count);
    if (active.length) { const s=active[active.length-1]; activeDescs.push(s.desc); merge(s); }
  }
  for (const [el,count] of Object.entries(elCounts)) {
    const syns = ELEMENT_SYNERGIES[el]||[];
    const active = syns.filter(s=>count>=s.count);
    if (active.length) { const s=active[active.length-1]; activeDescs.push(s.desc); merge(s); }
  }
  return { bonuses, activeDescs };
}

// Compute shape synergy descs (for display only, not battle bonuses in this demo)
function detectShapes(cells) {
  const results = [];
  const tileTypes = [...new Set(cells.filter(c=>c&&!c.isMutant).map(c=>c.tileId))];
  tileTypes.forEach(tid=>{
    const pos = cells.map((c,i)=>c&&c.tileId===tid&&!c.isMutant?i:-1).filter(i=>i>=0);
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]];
    const blocks = [[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8]];
    lines.forEach(l=>{ if(l.every(i=>pos.includes(i))) results.push(`${TILE_DATA[tid].emoji}冲锋阵: ATK+25%`); });
    blocks.forEach(b=>{ if(b.every(i=>pos.includes(i))) results.push(`${TILE_DATA[tid].emoji}堡垒核心: DEF+30%`); });
    if([1,3,4,5,7].every(i=>pos.includes(i))) results.push(`${TILE_DATA[tid].emoji}神圣领域: 每回合回复HP`);
  });
  return [...new Set(results)];
}

// Run a full battle; returns { playerWon, log }
function runBattle(playerCells, enemyCells) {
  const log = [];
  const { bonuses:pBon } = computeSynergyBonuses(playerCells);
  const { bonuses:eBon } = computeSynergyBonuses(enemyCells);

  // Build unit lists
  let pUnits = playerCells.filter(c=>c).map(c=>applyBonuses(c.unit, pBon));
  let eUnits = enemyCells.filter(c=>c).map(c=>applyBonuses(c.unit, eBon));

  // Sort by SPD desc for turn order
  const allUnits = ()=>[...pUnits.filter(u=>u.currentHp>0), ...eUnits.filter(u=>u.currentHp>0)].sort((a,b)=>b.spd-a.spd);

  function getDmg(attacker, defender) {
    let atk = attacker.atk;
    if (attacker.skill==='冲锋' && !attacker.usedFirstStrike) { atk=Math.round(atk*1.5); attacker.usedFirstStrike=true; }
    const defPen = attacker.skill==='远程射击' ? 0.8 : 1.0;
    // Min damage = 30% of ATK so high-DEF units don't stall forever
    let dmg = Math.max(Math.ceil(atk * 0.3), atk - Math.round(defender.def * defPen));
    if (defender.physReduce) dmg = Math.round(dmg*(1-defender.physReduce));
    if (defender.skill==='铁壁') dmg = Math.max(Math.ceil(atk*0.3), dmg-5);
    if (attacker.crit && Math.random()<attacker.crit) { dmg=Math.round(dmg*2); log.push(`💥 暴击！`); }
    return Math.max(1, dmg);
  }

  const TEAM_P='[我方]', TEAM_E='[敌方]';
  const isPlayer = u=>pUnits.includes(u);

  for (let tick=0;tick<20;tick++) {
    const order = allUnits();
    if (!order.length) break;
    const pAlive = pUnits.filter(u=>u.currentHp>0);
    const eAlive = eUnits.filter(u=>u.currentHp>0);
    if (!pAlive.length || !eAlive.length) break;

    // Regen
    [...pAlive,...eAlive].forEach(u=>{ if(u.regen){ const h=Math.round(u.hp*u.regen); u.currentHp=Math.min(u.hp,u.currentHp+h); }});
    // Burn
    [...pAlive,...eAlive].forEach(u=>{ if(u.burn && !u.cleanBurn){ u.currentHp-=u.burn; }});

    for (const attacker of order) {
      if (attacker.currentHp<=0) continue;
      const enemies = isPlayer(attacker) ? eUnits.filter(u=>u.currentHp>0) : pUnits.filter(u=>u.currentHp>0);
      if (!enemies.length) break;
      // Target: lowest HP (frontline feel)
      const target = enemies.reduce((a,b)=>a.currentHp<b.currentHp?a:b);
      const team = isPlayer(attacker) ? TEAM_P : TEAM_E;
      const oteam = isPlayer(attacker) ? TEAM_E : TEAM_P;
      let dmg = getDmg(attacker, target);
      // dodge
      if (target.dodge && Math.random()<target.dodge) { log.push(`${oteam} ${target.name} 闪避了攻击！`); continue; }
      // shield (temple/paladin)
      if (target.skill==='神圣护盾' && !target.shieldUsed && target.currentHp-dmg<=0) { target.shieldUsed=true; log.push(`⛪ ${target.name} 神圣护盾抵挡了一击！`); continue; }
      target.currentHp -= dmg;
      log.push(`${team}${attacker.name} → ${oteam}${target.name} 造成 ${dmg} 伤害 (剩余HP:${Math.max(0,target.currentHp)})`);
      // lifesteal
      if (attacker.lifesteal) attacker.currentHp=Math.min(attacker.hp,attacker.currentHp+Math.round(dmg*attacker.lifesteal));
      // burn splash
      if (attacker.splash && eUnits.includes(target)) eUnits.filter(u=>u!==target&&u.currentHp>0).forEach(u=>{u.currentHp-=3; log.push(`🔥 灼烧溅射 → ${u.name} -3HP`);});
      // death & revive
      if (target.currentHp<=0) {
        if (target.skill==='亡灵不灭' && !target.reviveUsed) {
          target.currentHp=Math.round(target.hp*0.3); target.reviveUsed=true;
          log.push(`💀 ${target.name} 亡灵不灭，以${target.currentHp}HP复活！`);
        } else if (target.revive && !target.reviveUsed) {
          target.currentHp=Math.round(target.hp*0.3); target.reviveUsed=true;
          log.push(`✨ ${target.name} 羁绊复活！`);
        } else {
          log.push(`☠️ ${target.name} 被击败！`);
          // death explosion for lava undead
          if (target.skill==='爆炎之魂') {
            const opp = isPlayer(attacker)?pUnits:eUnits;
            opp.filter(u=>u.currentHp>0).forEach(u=>{u.currentHp-=15; log.push(`💥 爆炎之魂！${u.name} 受到15点爆炸伤害`);});
          }
        }
      }
    }
  }

  const pAlive = pUnits.filter(u=>u.currentHp>0).length;
  const eAlive = eUnits.filter(u=>u.currentHp>0).length;
  const playerWon = pAlive > 0 && eAlive === 0;
  log.push(playerWon ? '🏆 我方全胜！' : (pAlive===0 ? '💔 全军覆没...' : '⚔️ 势均力敌，未能击溃敌方'));
  return { playerWon, log, pSurvived:pAlive, eSurvived:eAlive };
}
