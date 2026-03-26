// ==================== TILE & UNIT DATA ====================
const TILE_DATA = {
  farmland:  { id:'farmland',  name:'麦田', emoji:'🌾', bg:'#3a6b3e', unit:{ name:'民兵',    hp:60,  atk:12, def:5,  spd:3, race:'human',    element:'nature', skill:'朴素之力' } },
  forest:    { id:'forest',    name:'密林', emoji:'🌲', bg:'#1b4d2e', unit:{ name:'猎人',    hp:50,  atk:16, def:3,  spd:5, race:'elf',      element:'nature', skill:'远程射击' } },
  mine:      { id:'mine',      name:'铁矿', emoji:'⛏️', bg:'#4a4a60', unit:{ name:'铁甲兵',  hp:80,  atk:10, def:14, spd:2, race:'dwarf',    element:'steel',  skill:'铁壁'   } },
  barracks:  { id:'barracks',  name:'兵营', emoji:'🏯', bg:'#6b3a1e', unit:{ name:'骑士',    hp:90,  atk:18, def:8,  spd:3, race:'human',    element:'steel',  skill:'冲锋'   } },
  lake:      { id:'lake',      name:'湖泊', emoji:'🌊', bg:'#1a3f7a', unit:{ name:'水手',    hp:55,  atk:14, def:4,  spd:5, race:'human',    element:'water',  skill:'急流'   } },
  volcano:   { id:'volcano',   name:'火山', emoji:'🔥', bg:'#7a1a0a', unit:{ name:'火元素',  hp:60,  atk:22, def:2,  spd:4, race:'elemental',element:'fire',   skill:'灼烧'   } },
  graveyard: { id:'graveyard', name:'墓地', emoji:'💀', bg:'#2e1248', unit:{ name:'骷髅',    hp:45,  atk:15, def:3,  spd:4, race:'undead',   element:'dark',   skill:'亡灵不灭'} },
  temple:    { id:'temple',    name:'圣殿', emoji:'⛪', bg:'#6b5a10', unit:{ name:'圣骑士',  hp:100, atk:14, def:12, spd:2, race:'human',    element:'light',  skill:'神圣护盾'} },
  dragonlair:{ id:'dragonlair',name:'龙穴', emoji:'🐉', bg:'#7a2e08', unit:{ name:'幼龙',    hp:75,  atk:24, def:6,  spd:3, race:'dragon',   element:'fire',   skill:'龙焰'   } },
};

// ==================== MUTATIONS (adjacent different tiles) ====================
const MUTATIONS = [
  { tiles:['forest','lake'],      result:{ name:'河流守望者', emoji:'🏹', hp:72, atk:20, def:5,  spd:7, race:'elf',   element:'water', skill:'穿透箭', bg:'#0a5a6a' } },
  { tiles:['volcano','graveyard'],result:{ name:'熔岩亡灵',   emoji:'💀', hp:80, atk:28, def:4,  spd:3, race:'undead',element:'fire',  skill:'爆炎之魂',bg:'#6a1a0a'} },
  { tiles:['barracks','dragonlair'],result:{name:'龙骑士',   emoji:'⚔️', hp:120,atk:30, def:10, spd:4, race:'human', element:'fire',  skill:'龙骑冲锋',bg:'#8a1a00'} },
  { tiles:['temple','forest'],    result:{ name:'圣林守护者', emoji:'✨', hp:90, atk:16, def:10, spd:3, race:'human', element:'nature',skill:'圣光愈合',bg:'#2a5a1a'} },
  { tiles:['mine','barracks'],    result:{ name:'铸造战士',   emoji:'⚒️', hp:110,atk:18, def:18, spd:2, race:'dwarf', element:'steel', skill:'全甲防御',bg:'#3a3a52'} },
  { tiles:['graveyard','lake'],   result:{ name:'幽灵水鬼',   emoji:'👻', hp:55, atk:25, def:2,  spd:8, race:'undead',element:'water', skill:'幽浮突袭',bg:'#2a0a4a'} },
  { tiles:['farmland','temple'],  result:{ name:'圣光农夫',   emoji:'🌾', hp:72, atk:14, def:8,  spd:3, race:'human', element:'light', skill:'丰收祈祷',bg:'#5a4a0a'} },
];

// ==================== RACE SYNERGIES ====================
const RACE_SYNERGIES = {
  human:    [{ count:2, desc:'人类×2: ATK+10%',    atkMult:0.10 }, { count:4, desc:'人类×4: ATK+20%', atkMult:0.20 }],
  elf:      [{ count:2, desc:'精灵×2: 回避+15%',   dodge:0.15   }, { count:4, desc:'精灵×4: 回避+25%',dodge:0.25   }],
  undead:   [{ count:2, desc:'亡灵×2: 死后复活',   revive:true  }],
  dwarf:    [{ count:2, desc:'矮人×2: DEF+3',       defFlat:3    }, { count:4, desc:'矮人×4: DEF+6',   defFlat:6    }],
  dragon:   [{ count:2, desc:'龙族×2: ATK+20%',    atkMult:0.20 }],
  elemental:[{ count:2, desc:'元素×2: ATK+15%',    atkMult:0.15 }],
};

// ==================== ELEMENT SYNERGIES ====================
const ELEMENT_SYNERGIES = {
  nature: [{ count:2, desc:'自然×2: HP+15%',         hpMult:0.15 }, { count:4, desc:'自然×4: 回复HP', hpMult:0.15, regen:0.10 }],
  fire:   [{ count:2, desc:'火×2: 灼烧3/回合',        burn:3      }, { count:4, desc:'火×4: 灼烧溅射', burn:6, splash:true }],
  dark:   [{ count:2, desc:'暗×2: 暴击+20%',          crit:0.20   }, { count:4, desc:'暗×4: 吸血暴击', crit:0.30, lifesteal:0.30 }],
  steel:  [{ count:2, desc:'钢铁×2: DEF+2',           defFlat:2   }, { count:4, desc:'钢铁×4: 减免30%',defFlat:2, physReduce:0.30 }],
  water:  [{ count:2, desc:'水×2: SPD+1',             spdFlat:1   }, { count:4, desc:'水×4: 免疫灼烧', spdFlat:2, cleanBurn:true }],
  light:  [{ count:2, desc:'光×2: HP+10%,DEF+2',      hpMult:0.10, defFlat:2 }, { count:4, desc:'光×4: 治疗友军', hpMult:0.15, healAllies:0.05 }],
};

// ==================== PVE ENEMY POOLS ====================
// Each level is an array of variants; one is picked randomly each run.
const ENEMY_POOLS = [
  // Round 1 — Weak solo / duo
  [
    { id:'e1a', name:'草原哨兵',  emoji:'🌿', desc:'刚刚觉醒的守卫，只有一名民兵。别小看他——这只是开始。',      tiles:['farmland'],               positions:[4] },
    { id:'e1b', name:'林间猎手',  emoji:'🌲', desc:'独自在密林狩猎的猎人，动作迅捷，要小心。',                  tiles:['forest'],                 positions:[4] },
    { id:'e1c', name:'初学矿工',  emoji:'⛏️', desc:'两名铁甲矿工结伴而行，防御厚实。',                          tiles:['mine','mine'],            positions:[3,5] },
  ],
  // Round 2 — Medium, 2-3 units
  [
    { id:'e2a', name:'矿山守卫',  emoji:'⛰️', desc:'两名铁甲兵驻守矿山，防御坚固。',                             tiles:['mine','mine'],            positions:[1,4] },
    { id:'e2b', name:'湖畔斥候',  emoji:'🌊', desc:'两名水手与一名猎人组队快速突袭，速度极快。',                tiles:['lake','forest','lake'],   positions:[1,4,7] },
    { id:'e2c', name:'篝火小队',  emoji:'🔥', desc:'一名火元素与两名民兵结阵，攻势凌厉。',                      tiles:['volcano','farmland','farmland'], positions:[0,4,8] },
  ],
  // Round 3 — Hard, 4+ units with synergies
  [
    { id:'e3a', name:'亡灵前哨',  emoji:'💀', desc:'两名骷髅与两名火元素组成暗火阵，小心变异熔岩亡灵！',        tiles:['graveyard','graveyard','volcano','volcano'],  positions:[0,2,6,8] },
    { id:'e3b', name:'铁盾军团',  emoji:'🏯', desc:'骑士与铁甲兵四人联阵，钢铁羁绊防御如铁桶。',                tiles:['barracks','mine','mine','barracks'],          positions:[1,3,5,7] },
    { id:'e3c', name:'自然结界',  emoji:'🌿', desc:'两名猎人、两名水手和一名民兵，自然水系羁绊全开。',          tiles:['forest','lake','forest','lake','farmland'],   positions:[0,2,4,6,8] },
  ],
  // Round 4 — BOSS, full board
  [
    { id:'e4a', name:'位面意志',  emoji:'👁️', desc:'★ BOSS ★ 掌控整个位面的古老意志，集所有地块之力。',        tiles:['farmland','forest','mine','barracks','lake','volcano','graveyard','temple','dragonlair'], positions:[0,1,2,3,4,5,6,7,8], isBoss:true },
    { id:'e4b', name:'深渊领主',  emoji:'🌑', desc:'★ BOSS ★ 来自深渊的毁灭领主，以亡灵与火焰为剑。',          tiles:['graveyard','volcano','graveyard','volcano','dragonlair','graveyard','volcano','barracks','temple'], positions:[0,1,2,3,4,5,6,7,8], isBoss:true },
    { id:'e4c', name:'钢铁巨龙',  emoji:'🐉', desc:'★ BOSS ★ 铸就于钢铁与龙焰的终极守卫，万物皆可毁。',       tiles:['dragonlair','mine','barracks','dragonlair','temple','mine','barracks','dragonlair','lake'], positions:[0,1,2,3,4,5,6,7,8], isBoss:true },
  ],
];

// Pick one variant per level (called once at battle start; refreshed each attempt)
function pickEnemies() {
  return ENEMY_POOLS.map(pool => pool[Math.floor(Math.random() * pool.length)]);
}

// ENEMIES is populated at game start
let ENEMIES = pickEnemies();

// Helper: grid neighbors (3×3, horizontal+vertical only)
function getNeighbors(idx) {
  const r = Math.floor(idx/3), c = idx%3, nb = [];
  if (r>0) nb.push(idx-3);
  if (r<2) nb.push(idx+3);
  if (c>0) nb.push(idx-1);
  if (c<2) nb.push(idx+1);
  return nb;
}

// Tile cost by rarity
const TILE_COSTS = { common:2, rare:4, epic:8 };
const TILE_RARITY = {
  farmland:'common', forest:'common', mine:'common',
  barracks:'rare',   lake:'common',   volcano:'rare',
  graveyard:'rare',  temple:'epic',   dragonlair:'epic',
};
