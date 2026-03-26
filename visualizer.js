// ==================== RTS BATTLE VISUALIZER ====================
// Pure Canvas 2D drawing — no external image loading (avoids file:// CORS issues)

// ── Pixel-art unit painters (32×32 canvas units) ──────────────────────────────
// Each painter(ctx, px, py, side) draws one unit sprite centered at (px,py).

const UNIT_PAINTERS = {

  // 🌾 民兵 — brown farmer with pitchfork
  farmland(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Body
    ctx.fillStyle = '#8b5e3c'; ctx.fillRect(x-6, y-8, 12, 14);
    // Head
    ctx.fillStyle = '#f5c98a'; ctx.fillRect(x-5, y-18, 10, 10);
    // Hat
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x-6, y-20, 12, 3);
    // Pitchfork
    ctx.fillStyle = '#b08040';
    ctx.fillRect(x + s*5, y-16, 2, 20);
    ctx.fillRect(x + s*3, y-18, 2, 4);
    ctx.fillRect(x + s*7, y-18, 2, 4);
    // Legs
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(x-5, y+6, 4, 8); ctx.fillRect(x+1, y+6, 4, 8);
  },

  // 🌲 猎人 — green archer with bow
  forest(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Cloak
    ctx.fillStyle = '#2d6a3f'; ctx.fillRect(x-7, y-8, 14, 18);
    // Head
    ctx.fillStyle = '#e8c97a'; ctx.fillRect(x-4, y-18, 8, 9);
    // Hood
    ctx.fillStyle = '#1b4d2e'; ctx.fillRect(x-5, y-20, 10, 7);
    // Bow
    ctx.strokeStyle = '#8b6914'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + s*10, y-5, 10, -Math.PI*0.6, Math.PI*0.6, s < 0);
    ctx.stroke();
    // Arrow
    ctx.strokeStyle = '#c8a040'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + s*2, y-4); ctx.lineTo(x + s*16, y-4); ctx.stroke();
    // Legs
    ctx.fillStyle = '#1b4d2e';
    ctx.fillRect(x-4, y+10, 3, 6); ctx.fillRect(x+1, y+10, 3, 6);
  },

  // ⛏️ 铁甲兵 — grey armored dwarf
  mine(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Armor body
    ctx.fillStyle = '#6a6a80'; ctx.fillRect(x-7, y-8, 14, 16);
    // Chest plate highlight
    ctx.fillStyle = '#9090b0'; ctx.fillRect(x-5, y-6, 10, 6);
    // Helmet
    ctx.fillStyle = '#5a5a70'; ctx.fillRect(x-6, y-20, 12, 12);
    ctx.fillStyle = '#3a3a50'; ctx.fillRect(x-5, y-12, 10, 4);
    // Pickaxe
    ctx.fillStyle = '#4a4a4a'; ctx.fillRect(x + s*5, y-14, 2, 18);
    ctx.fillStyle = '#aaaaaa'; ctx.fillRect(x + s*5, y-16, 8*s, 4);
    // Legs
    ctx.fillStyle = '#4a4a60';
    ctx.fillRect(x-5, y+8, 4, 7); ctx.fillRect(x+1, y+8, 4, 7);
  },

  // 🏯 骑士 — blue-armored knight with sword
  barracks(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Blue plate armor
    ctx.fillStyle = '#3060a0'; ctx.fillRect(x-8, y-10, 16, 20);
    ctx.fillStyle = '#2040a0'; ctx.fillRect(x-7, y-8, 14, 6);
    // Knight helm
    ctx.fillStyle = '#2040a0'; ctx.fillRect(x-6, y-22, 12, 13);
    ctx.fillStyle = '#102060'; ctx.fillRect(x-4, y-16, 8, 3);
    // Sword
    ctx.fillStyle = '#c0c0e0'; ctx.fillRect(x + s*8, y-20, 3, 22);
    ctx.fillStyle = '#8060a0'; ctx.fillRect(x + s*4, y-10, 10, 3);
    // Legs
    ctx.fillStyle = '#2040a0';
    ctx.fillRect(x-6, y+10, 5, 8); ctx.fillRect(x+1, y+10, 5, 8);
  },

  // 🌊 水手 — teal sailor with trident
  lake(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Body
    ctx.fillStyle = '#1a6a8a'; ctx.fillRect(x-6, y-8, 12, 16);
    // Stripes
    ctx.fillStyle = '#2299bb'; ctx.fillRect(x-6, y-4, 12, 3);
    ctx.fillRect(x-6, y+2, 12, 3);
    // Head
    ctx.fillStyle = '#f0d080'; ctx.fillRect(x-4, y-18, 8, 10);
    // Sailor hat
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x-5, y-20, 10, 3);
    ctx.fillStyle = '#1a6a8a'; ctx.fillRect(x-3, y-23, 6, 4);
    // Trident
    ctx.fillStyle = '#40aadd';
    ctx.fillRect(x + s*5, y-18, 2, 24);
    ctx.fillRect(x + s*3, y-20, 2, 4);
    ctx.fillRect(x + s*5, y-20, 2, 4);
    ctx.fillRect(x + s*7, y-20, 2, 4);
    // Legs
    ctx.fillStyle = '#0a4a6a';
    ctx.fillRect(x-4, y+8, 3, 7); ctx.fillRect(x+1, y+8, 3, 7);
  },

  // 🔥 火元素 — orange flaming creature
  volcano(ctx, px, py, side) {
    const x = px, y = py;
    // Base flame body (magma core)
    ctx.fillStyle = '#cc3300'; ctx.fillRect(x-7, y-4, 14, 16);
    ctx.fillStyle = '#ff6600'; ctx.fillRect(x-5, y-10, 10, 14);
    ctx.fillStyle = '#ff9900'; ctx.fillRect(x-3, y-16, 6, 10);
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x-1, y-20, 2, 6);
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x-4, y-6, 3, 3); ctx.fillRect(x+1, y-6, 3, 3);
    // Flame tips
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(x-8, y-8, 3, 6); ctx.fillRect(x+5, y-8, 3, 6);
    ctx.fillRect(x-6, y-14, 3, 4);
  },

  // 💀 骷髅 — purple undead skeleton
  graveyard(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Tattered robe
    ctx.fillStyle = '#2e0a48'; ctx.fillRect(x-6, y-8, 12, 18);
    ctx.fillStyle = '#3e1a58'; ctx.fillRect(x-4, y-4, 8, 12);
    // Skull
    ctx.fillStyle = '#d8d8e8'; ctx.fillRect(x-5, y-22, 10, 13);
    ctx.fillStyle = '#2e0a48';
    ctx.fillRect(x-3, y-14, 3, 3); // Eye sockets
    ctx.fillRect(x+0, y-14, 3, 3);
    ctx.fillRect(x-2, y-10, 6, 2); // Mouth
    ctx.fillRect(x-1, y-10, 1, 3); ctx.fillRect(x+1, y-10, 1, 3); ctx.fillRect(x+3, y-10, 1, 3);
    // Bone scythe
    ctx.fillStyle = '#c8c8d8'; ctx.fillRect(x + s*6, y-22, 2, 26);
    ctx.fillStyle = '#a0a0b8'; ctx.fillRect(x + s*2, y-22, 6, 3);
    // Bony legs
    ctx.fillStyle = '#d8d8e8';
    ctx.fillRect(x-4, y+10, 2, 8); ctx.fillRect(x+2, y+10, 2, 8);
  },

  // ⛪ 圣骑士 — golden paladin
  temple(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Golden armor
    ctx.fillStyle = '#c8a000'; ctx.fillRect(x-8, y-10, 16, 22);
    ctx.fillStyle = '#e8c840'; ctx.fillRect(x-6, y-8, 12, 8);
    // Cross on chest
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x-1, y-7, 2, 8); ctx.fillRect(x-4, y-5, 8, 2);
    // Helm with halo
    ctx.fillStyle = '#b08000'; ctx.fillRect(x-6, y-24, 12, 14);
    ctx.fillStyle = '#ffee00'; ctx.fillRect(x-7, y-24, 14, 2);
    ctx.fillStyle = '#ffe040'; ctx.fillRect(x-2, y-25, 4, 1);
    // Shield
    ctx.fillStyle = '#c8a000'; ctx.fillRect(x - s*9, y-8, 6, 14);
    ctx.fillStyle = '#e8c840'; ctx.fillRect(x - s*8, y-6, 4, 10);
    // Cross on shield
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - s*7, y-5, 2, 8); ctx.fillRect(x - s*9, y-3, 6, 2);
    // Sword
    ctx.fillStyle = '#e0e0ff'; ctx.fillRect(x + s*8, y-22, 3, 24);
    ctx.fillStyle = '#c8a000'; ctx.fillRect(x + s*4, y-8, 10, 3);
    // Legs
    ctx.fillStyle = '#b08000';
    ctx.fillRect(x-6, y+12, 5, 8); ctx.fillRect(x+1, y+12, 5, 8);
  },

  // 🐉 幼龙 — red-orange dragon
  dragonlair(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Body
    ctx.fillStyle = '#8a1a00'; ctx.fillRect(x-8, y-8, 16, 18);
    // Scales
    ctx.fillStyle = '#aa2a00';
    for (let i = 0; i < 4; i++) ctx.fillRect(x-6+i*4, y-6+i*2, 4, 3);
    // Head
    ctx.fillStyle = '#8a1a00'; ctx.fillRect(x-6, y-22, 12, 14);
    // Snout
    ctx.fillStyle = '#aa2a00'; ctx.fillRect(x-4, y-18, 8, 6);
    // Eyes
    ctx.fillStyle = '#ffee00';
    ctx.fillRect(x-4, y-21, 3, 3); ctx.fillRect(x+1, y-21, 3, 3);
    // Pupils
    ctx.fillStyle = '#000';
    ctx.fillRect(x-3, y-20, 1, 2); ctx.fillRect(x+2, y-20, 1, 2);
    // Wings
    ctx.fillStyle = '#cc4400';
    ctx.fillRect(x + s*8, y-15, 8, 12); ctx.fillRect(x + s*12, y-18, 5, 8);
    ctx.fillRect(x - s*8, y-12, 6, 8);
    // Flame breath
    ctx.fillStyle = '#ff6600'; ctx.fillRect(x + s*6, y-16, 6, 3);
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x + s*10, y-16, 4, 2);
    // Legs
    ctx.fillStyle = '#6a1200';
    ctx.fillRect(x-7, y+10, 5, 6); ctx.fillRect(x+2, y+10, 5, 6);
    // Tail
    ctx.fillStyle = '#8a1a00';
    ctx.fillRect(x - s*8, y+2, 6, 4); ctx.fillRect(x - s*12, y+5, 4, 3); ctx.fillRect(x - s*15, y+8, 3, 2);
  },

};

// ── Mutant unit painters ───────────────────────────────────────────────────────
const MUTANT_PAINTERS = {

  // 🏹 河流守望者 — teal elf-archer hybrid
  '河流守望者'(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    ctx.fillStyle = '#006a6a'; ctx.fillRect(x-7, y-8, 14, 18);
    ctx.fillStyle = '#00aaaa'; ctx.fillRect(x-4, y-4, 8, 8);
    ctx.fillStyle = '#00dddd'; ctx.fillRect(x-4, y-20, 8, 12);
    // Wave pattern body
    ctx.fillStyle = '#00ffee'; ctx.fillRect(x-6, y-2, 12, 2);
    ctx.fillRect(x-6, y+3, 12, 2);
    // Longbow
    ctx.strokeStyle = '#00aaaa'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + s*10, y-4, 12, -Math.PI*0.55, Math.PI*0.55, s < 0); ctx.stroke();
    ctx.strokeStyle = '#00ffee'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + s*3, y-4); ctx.lineTo(x + s*18, y-4); ctx.stroke();
    // Glow aura
    ctx.fillStyle = 'rgba(0,255,238,0.1)'; ctx.fillRect(x-10, y-24, 20, 38);
    ctx.fillStyle = '#00f0d0'; ctx.fillRect(x-3, y-24, 6, 3);
    // Legs
    ctx.fillStyle = '#004a4a'; ctx.fillRect(x-4, y+10, 3, 7); ctx.fillRect(x+1, y+10, 3, 7);
  },

  // 💀🔥 熔岩亡灵 — lava undead
  '熔岩亡灵'(ctx, px, py, side) {
    const x = px, y = py;
    ctx.fillStyle = '#440011'; ctx.fillRect(x-7, y-8, 14, 18);
    ctx.fillStyle = '#880022'; ctx.fillRect(x-5, y-6, 10, 14);
    // Lava cracks
    ctx.fillStyle = '#ff4400'; ctx.fillRect(x-4, y-4, 2, 10); ctx.fillRect(x+2, y-2, 2, 8);
    ctx.fillStyle = '#ffaa00'; ctx.fillRect(x-3, y-3, 1, 8); ctx.fillRect(x+3, y-1, 1, 6);
    // Skull
    ctx.fillStyle = '#cc4400'; ctx.fillRect(x-5, y-22, 10, 14);
    ctx.fillStyle = '#440011'; ctx.fillRect(x-3, y-16, 3, 3); ctx.fillRect(x, y-16, 3, 3);
    ctx.fillStyle = '#ff4400'; ctx.fillRect(x-2, y-12, 6, 2);
    // Flaming scythe
    ctx.fillStyle = '#cc4400'; ctx.fillRect(x+5, y-22, 2, 26);
    ctx.fillStyle = '#ff6600'; ctx.fillRect(x+3, y-24, 6, 4);
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x+5, y-24, 3, 2);
    // Embers
    ctx.fillStyle = '#ff4400'; ctx.fillRect(x-8, y-10, 2, 2); ctx.fillRect(x+6, y-14, 2, 2);
    ctx.fillStyle = '#cc2200'; ctx.fillRect(x-4, y+10, 2, 7); ctx.fillRect(x+2, y+10, 2, 7);
  },

  // ⚔️🐉 龙骑士 — mounted dragon knight
  '龙骑士'(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Dragon mount (lower)
    ctx.fillStyle = '#6a1200'; ctx.fillRect(x-9, y+2, 18, 14);
    ctx.fillStyle = '#8a2000'; ctx.fillRect(x-7, y+0, 14, 6);
    ctx.fillStyle = '#aa2a00'; ctx.fillRect(x - s*9, y+4, 5, 6); // neck
    ctx.fillRect(x + s*4, y+8, 5, 5); // tail
    // Dragon head
    ctx.fillStyle = '#8a1200'; ctx.fillRect(x - s*12, y-2, 8, 8);
    ctx.fillStyle = '#ffee00'; ctx.fillRect(x - s*12, y-1, 2, 2); // eye
    // Flame from mouth
    ctx.fillStyle = '#ff6600'; ctx.fillRect(x - s*17, y+0, 5, 3);
    ctx.fillStyle = '#ffcc00'; ctx.fillRect(x - s*20, y+1, 4, 1);
    // Knight rider
    ctx.fillStyle = '#200060'; ctx.fillRect(x-6, y-16, 12, 18);
    ctx.fillStyle = '#400080'; ctx.fillRect(x-4, y-14, 8, 10);
    // Dragon-knight helmet
    ctx.fillStyle = '#300070'; ctx.fillRect(x-5, y-26, 10, 12);
    ctx.fillStyle = '#8a1200'; ctx.fillRect(x-3, y-28, 6, 3); // dragon horns
    ctx.fillRect(x-5, y-26, 2, 4); ctx.fillRect(x+3, y-26, 2, 4);
    // Lance
    ctx.fillStyle = '#c0c0e0'; ctx.fillRect(x + s*7, y-28, 3, 32);
    ctx.fillStyle = '#ff4400'; ctx.fillRect(x + s*7, y-32, 5, 5);
    // Wings
    ctx.fillStyle = '#cc4400'; ctx.fillRect(x - s*6, y-10, 6, 14); ctx.fillRect(x - s*10, y-6, 5, 8);
  },

  // ✨ 圣林守护者 — nature paladin
  '圣林守护者'(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Green-gold armor
    ctx.fillStyle = '#2a6a1a'; ctx.fillRect(x-7, y-10, 14, 22);
    ctx.fillStyle = '#c0a000'; ctx.fillRect(x-5, y-8, 10, 8);
    // Leaf cross on chest
    ctx.fillStyle = '#88ff44';
    ctx.fillRect(x-1, y-8, 2, 8); ctx.fillRect(x-4, y-5, 8, 2);
    // Helm with leaves
    ctx.fillStyle = '#2a6a1a'; ctx.fillRect(x-6, y-24, 12, 14);
    ctx.fillStyle = '#44cc22'; ctx.fillRect(x-5, y-27, 4, 4); ctx.fillRect(x+1, y-27, 4, 4);
    // Holy staff
    ctx.fillStyle = '#c0a000'; ctx.fillRect(x + s*8, y-26, 2, 32);
    ctx.fillStyle = '#88ff44'; ctx.fillRect(x + s*6, y-30, 6, 6);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + s*8, y-32, 2, 4);
    // Legs
    ctx.fillStyle = '#2a6a1a'; ctx.fillRect(x-5, y+12, 4, 8); ctx.fillRect(x+1, y+12, 4, 8);
    // Glow aura
    ctx.fillStyle = 'rgba(136,255,68,0.08)'; ctx.fillRect(x-10, y-28, 20, 46);
  },

  // ⚒️ 铸造战士 — dwarf forge warrior
  '铸造战士'(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Heavy plate
    ctx.fillStyle = '#3a3a52'; ctx.fillRect(x-9, y-12, 18, 26);
    ctx.fillStyle = '#5a5a7a'; ctx.fillRect(x-7, y-10, 14, 10);
    // Rune engravings
    ctx.fillStyle = '#9090c0'; ctx.fillRect(x-6, y-8, 12, 1); ctx.fillRect(x-5, y-4, 10, 1);
    // Dwarf helm — iconic
    ctx.fillStyle = '#4a4a62'; ctx.fillRect(x-7, y-26, 14, 14);
    ctx.fillStyle = '#6a6a8a'; ctx.fillRect(x-5, y-24, 10, 4);
    ctx.fillStyle = '#3a3a52'; ctx.fillRect(x-8, y-14, 16, 4); // brim
    // Warhammer
    ctx.fillStyle = '#9090b0'; ctx.fillRect(x + s*6, y-26, 4, 30);
    ctx.fillStyle = '#aaaacc'; ctx.fillRect(x + s*3, y-26, 10, 10);
    ctx.fillStyle = '#7070a0'; ctx.fillRect(x + s*4, y-28, 8, 4);
    // Legs
    ctx.fillStyle = '#3a3a52'; ctx.fillRect(x-7, y+14, 5, 8); ctx.fillRect(x+2, y+14, 5, 8);
  },

  // 👻 幽灵水鬼 — ghost water spirit
  '幽灵水鬼'(ctx, px, py, side) {
    const x = px, y = py;
    // Semi-transparent ghost form
    ctx.fillStyle = 'rgba(40,10,70,0.7)'; ctx.fillRect(x-7, y-6, 14, 20);
    ctx.fillStyle = 'rgba(60,20,100,0.8)'; ctx.fillRect(x-5, y-12, 10, 8);
    // Fluid wispy body
    ctx.fillStyle = 'rgba(100,50,180,0.6)'; ctx.fillRect(x-8, y+4, 16, 8);
    ctx.fillStyle = 'rgba(120,70,200,0.4)'; ctx.fillRect(x-6, y+10, 12, 6); ctx.fillRect(x-4, y+14, 8, 4);
    // Skull-ghost head
    ctx.fillStyle = '#c0aae8'; ctx.fillRect(x-5, y-24, 10, 14);
    ctx.fillStyle = 'rgba(40,10,70,0.9)';
    ctx.fillRect(x-3, y-19, 3, 3); ctx.fillRect(x, y-19, 3, 3);
    ctx.fillRect(x-2, y-15, 6, 2); ctx.fillRect(x-1, y-15, 1, 3); ctx.fillRect(x+2, y-15, 1, 3);
    // Water orb weapon
    ctx.fillStyle = '#0088cc'; ctx.fillRect(x+6, y-10, 8, 8);
    ctx.fillStyle = '#00ccff'; ctx.fillRect(x+7, y-9, 6, 6);
    ctx.fillStyle = '#aaeeff'; ctx.fillRect(x+8, y-8, 2, 2);
    // Glow
    ctx.fillStyle = 'rgba(100,50,180,0.1)'; ctx.fillRect(x-10, y-26, 20, 40);
  },

  // 🌾 圣光农夫 — holy farmer
  '圣光农夫'(ctx, px, py, side) {
    const s = side === 'player' ? 1 : -1;
    const x = px, y = py;
    // Holy robes
    ctx.fillStyle = '#8a6000'; ctx.fillRect(x-6, y-8, 12, 18);
    ctx.fillStyle = '#ffee80'; ctx.fillRect(x-4, y-6, 8, 14);
    ctx.fillStyle = '#8a6000'; ctx.fillRect(x-2, y-6, 4, 14); // Belt
    // Holy halo
    ctx.fillStyle = '#ffee00'; ctx.fillRect(x-5, y-28, 10, 2);
    ctx.fillStyle = 'rgba(255,238,0,0.3)'; ctx.fillRect(x-6, y-29, 12, 4);
    // Face
    ctx.fillStyle = '#f5c980'; ctx.fillRect(x-4, y-20, 8, 10);
    ctx.fillStyle = '#8a6000'; ctx.fillRect(x-5, y-22, 10, 4);
    // Holy pitchfork with glow
    ctx.fillStyle = '#c8a040'; ctx.fillRect(x + s*5, y-22, 2, 28);
    ctx.fillStyle = '#ffee60'; ctx.fillRect(x + s*3, y-24, 2, 5);  ctx.fillRect(x + s*7, y-24, 2, 5);
    ctx.fillRect(x + s*5, y-24, 2, 5);
    ctx.fillStyle = 'rgba(255,238,0,0.15)'; ctx.fillRect(x-8, y-28, 16, 46);
    // Legs
    ctx.fillStyle = '#8a6000'; ctx.fillRect(x-4, y+10, 3, 8); ctx.fillRect(x+1, y+10, 3, 8);
  },
};

// Fallback painter for unknown units
function paintFallback(ctx, px, py, side, color, emoji) {
  const x = px, y = py;
  // Colored square fighter
  const c = color || '#8888ff';
  ctx.fillStyle = c + 'dd'; ctx.fillRect(x-8, y-14, 16, 26);
  ctx.fillStyle = c; ctx.fillRect(x-6, y-12, 12, 8);
  ctx.fillStyle = '#ffffff44'; ctx.fillRect(x-5, y-11, 10, 4); // shine
  // Head
  ctx.fillStyle = '#f5c980'; ctx.fillRect(x-4, y-24, 8, 10);
  // Weapon silhouette
  const s = side === 'player' ? 1 : -1;
  ctx.fillStyle = '#ccccdd'; ctx.fillRect(x + s*7, y-20, 2, 20);
  ctx.fillRect(x + s*5, y-8, 6, 2);
  ctx.fillStyle = '#888'; ctx.fillRect(x-4, y+12, 3, 8); ctx.fillRect(x+1, y+12, 3, 8);
}

// ── Fallback colors ────────────────────────────────────────────────────────────
const RACE_COLORS = {
  human:'#5588ff', elf:'#44cc88', dwarf:'#8888aa',
  undead:'#aa44cc', dragon:'#ff7722', elemental:'#ff4422',
  default:'#aaaaff',
};

// ── BattleVisualizer class ─────────────────────────────────────────────────────
class BattleVisualizer {
  constructor(canvas, playerCells, enemyCells, battleResult, onDone) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.result = battleResult;
    this.onDone = onDone;
    this.raf = null;
    this.t0 = null;

    // Build visual unit lists from cells
    this.pVUnits = this._buildVUnits(playerCells, 'player');
    this.eVUnits = this._buildVUnits(enemyCells, 'enemy');

    // Timeline — MUST be set before _buildEvents (it uses these values)
    this.MARCH_MS  = 1200;
    this.FIGHT_MS  = 5000;
    this.FINISH_MS = 1200;
    this.TOTAL_MS  = this.MARCH_MS + this.FIGHT_MS + this.FINISH_MS;

    // Schedule fight events from battle result log
    this.events = this._buildEvents(battleResult.log);
    this.dmgTexts = []; // Floating damage numbers
  }

  _buildVUnits(cells, side) {
    const cw = this.cv.width, ch = this.cv.height;
    const units = cells.filter(c => c);
    const count = units.length;
    return units.map((cell, i) => {
      const startX = side === 'player' ? 30 : cw - 30;
      const targetX = side === 'player' ? cw * 0.32 : cw * 0.68;
      const y = 50 + (i / Math.max(count - 1, 1)) * (ch - 100);
      const color = RACE_COLORS[cell.unit.race] || RACE_COLORS.default;
      // Choose painter
      let painter = null;
      if (cell.isMutant && MUTANT_PAINTERS[cell.unit.name]) {
        painter = MUTANT_PAINTERS[cell.unit.name];
      } else if (UNIT_PAINTERS[cell.tileId]) {
        painter = UNIT_PAINTERS[cell.tileId];
      }
      return {
        name: cell.unit.name,
        tileId: cell.tileId,
        race: cell.unit.race,
        isMutant: cell.isMutant,
        side, color, painter,
        x: startX, y,
        startX, targetX,
        hpMax: cell.unit.hp,
        hpCur: cell.unit.hp,
        hpDisplay: cell.unit.hp,
        atkBump: 0,
        alpha: 1,
        flash: 0,
        shake: 0,
        alive: true,
      };
    });
  }

  _buildEvents(log) {
    console.log('Visualizer: Parsing log with', log.length, 'lines');
    const events = [];
    const FIGHT_MS = this.FIGHT_MS;

    log.forEach((line, idx) => {
      if (line.includes(' → ') && line.includes(' 造成 ')) {
        try {
          const mainParts = line.split(' → ');
          const attackerSide = mainParts[0].includes('我方') ? 'player' : 'enemy';
          const attackerName = mainParts[0].replace(/\[.*?\]/, '').trim();
          const targetParts = mainParts[1].split(' 造成 ');
          const targetSide = targetParts[0].includes('我方') ? 'player' : 'enemy';
          const targetName = targetParts[0].replace(/\[.*?\]/, '').trim();
          const dmgValue = parseInt(targetParts[1]);
          const hpPart = targetParts[1].match(/\(剩余HP:(-?\d+)\)/);
          const remainHp = hpPart ? parseInt(hpPart[1]) : 0;
          const t = this.MARCH_MS + (idx / log.length) * FIGHT_MS;
          events.push({ t, type: 'dmg', attackerSide, targetSide, attackerName, targetName, dmg: dmgValue, remainHp });
        } catch(e) { console.error('Parse error on line:', line, e); }
      } else if (line.includes('被击败')) {
        const name = line.replace('☠️', '').replace('被击败！', '').replace('被击败', '').trim();
        events.push({ t: this.MARCH_MS + FIGHT_MS * 0.98, type: 'death', name });
      }
    });

    console.log('Visualizer: Built', events.length, 'events');
    return events.sort((a, b) => a.t - b.t);
  }

  start() {
    this.t0 = performance.now();
    const frame = (now) => {
      const elapsed = now - this.t0;
      this._update(elapsed);
      this._draw(elapsed);
      if (elapsed < this.TOTAL_MS + 300) {
        this.raf = requestAnimationFrame(frame);
      } else {
        this.onDone();
      }
    };
    this.raf = requestAnimationFrame(frame);
  }

  stop() { if (this.raf) cancelAnimationFrame(this.raf); }

  _update(elapsed) {
    // March phase
    const marchT = Math.min(1, elapsed / this.MARCH_MS);
    const ease = t => t < 0.5 ? 2*t*t : -1 + (4 - 2*t)*t;
    const me = ease(marchT);
    [...this.pVUnits, ...this.eVUnits].forEach(u => {
      u.x = u.startX + (u.targetX - u.startX) * me;
    });

    // Process events
    while (this.events.length && this.events[0].t <= elapsed) {
      const ev = this.events.shift();
      if (ev.type === 'dmg') {
        const targets = ev.targetSide === 'player' ? this.pVUnits : this.eVUnits;
        const t = targets.find(u => u.name === ev.targetName && u.alive) || targets.find(u => u.alive);
        const attackers = ev.attackerSide === 'player' ? this.pVUnits : this.eVUnits;
        const a = attackers.find(u => u.name === ev.attackerName && u.alive) || attackers.find(u => u.alive);
        if (t) {
          t.hpCur = Math.max(0, ev.remainHp);
          t.flash = 7;
          t.shake = 8;
          this.dmgTexts.push({ x: t.x, y: t.y - 18, val: ev.dmg, alpha: 1, life: 40, crit: ev.dmg > 30 });
        }
        if (a) { a.atkBump = 14; }
      } else if (ev.type === 'death') {
        const all = [...this.pVUnits, ...this.eVUnits];
        const dead = all.find(u => u.name === ev.name && u.alive) || all.find(u => u.name.includes(ev.name) && u.alive);
        if (dead) dead.alive = false;
      }
    }

    // Animate
    [...this.pVUnits, ...this.eVUnits].forEach(u => {
      if (u.flash > 0) u.flash--;
      if (u.shake > 0) u.shake--;
      if (u.atkBump > 0) u.atkBump--;
      if (u.hpDisplay > u.hpCur) {
        u.hpDisplay -= (u.hpDisplay - u.hpCur) * 0.12;
        if (u.hpDisplay - u.hpCur < 0.5) u.hpDisplay = u.hpCur;
      }
      if (!u.alive && u.alpha > 0) u.alpha = Math.max(0, u.alpha - 0.035);
    });

    // Damage texts
    this.dmgTexts.forEach(d => { d.y -= 0.9; d.life--; d.alpha = d.life / 40; });
    this.dmgTexts = this.dmgTexts.filter(d => d.life > 0);
  }

  _draw(elapsed) {
    const ctx = this.ctx, cw = this.cv.width, ch = this.cv.height;
    ctx.clearRect(0, 0, cw, ch);

    // Background
    ctx.fillStyle = '#070b18';
    ctx.fillRect(0, 0, cw, ch);

    // Ground texture lines
    ctx.strokeStyle = 'rgba(155,107,245,0.06)';
    for (let i = 0; i < ch; i += 22) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(cw, i); ctx.stroke();
    }

    // Center divider
    const grd = ctx.createLinearGradient(cw/2 - 1, 0, cw/2 + 1, ch);
    grd.addColorStop(0, 'rgba(155,107,245,0)');
    grd.addColorStop(0.5, 'rgba(155,107,245,0.5)');
    grd.addColorStop(1, 'rgba(155,107,245,0)');
    ctx.fillStyle = grd; ctx.fillRect(cw/2 - 1, 0, 2, ch);

    // Team labels
    ctx.font = 'bold 11px "Exo 2", sans-serif';
    ctx.fillStyle = 'rgba(100,200,255,0.7)';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('⚔ 我方', 8, 6);
    ctx.fillStyle = 'rgba(255,100,80,0.7)';
    ctx.textAlign = 'right';
    ctx.fillText('敌方 ⚔', cw - 8, 6);

    // Draw units
    [...this.pVUnits, ...this.eVUnits].forEach(u => this._drawUnit(u));

    // Damage texts
    this.dmgTexts.forEach(d => {
      ctx.globalAlpha = d.alpha;
      ctx.font = d.crit ? 'bold 16px "Exo 2", sans-serif' : 'bold 13px "Exo 2", sans-serif';
      ctx.fillStyle = d.crit ? '#ffcc00' : '#ff6666';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3;
      ctx.strokeText(`-${d.val}`, d.x, d.y);
      ctx.fillText(`-${d.val}`, d.x, d.y);
      ctx.globalAlpha = 1;
    });

    // Phase text
    if (elapsed < this.MARCH_MS) {
      this._drawCenterText('⚔ 出征！', 'rgba(232,184,77,0.9)', elapsed / this.MARCH_MS);
    } else if (elapsed - this.MARCH_MS > this.FIGHT_MS) {
      const txt = this.result.playerWon ? '🏆 我方胜利！' : '💔 全军覆没';
      this._drawCenterText(txt, this.result.playerWon ? 'rgba(0,255,157,0.95)' : 'rgba(255,77,77,0.95)', 1);
    }
  }

  _drawUnit(u) {
    if (u.alpha <= 0) return;
    const ctx = this.ctx;
    const sw = 36, sh = 36;
    const bumpOffset = u.atkBump > 0 ? (u.side === 'player' ? 1 : -1) * (u.atkBump * 2) : 0;
    const shakeX = u.shake > 0 ? (Math.random() - 0.5) * 7 : 0;
    const shakeY = u.shake > 0 ? (Math.random() - 0.5) * 3 : 0;
    const px = Math.round(u.x + bumpOffset + shakeX);
    const py = Math.round(u.y + shakeY);

    ctx.save();
    ctx.globalAlpha = u.alpha;

    // Flash white on hit
    if (u.flash > 0 && u.flash % 2 === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - sw/2, py - sh/2, sw, sh);
    } else {
      // Draw pixel-art sprite
      if (u.painter) {
        u.painter(ctx, px, py, u.side);
      } else {
        paintFallback(ctx, px, py, u.side, u.color, u.isMutant ? '✨' : null);
      }
    }

    // Death overlay — grey-out
    if (!u.alive) {
      ctx.globalAlpha = u.alpha * 0.6;
      ctx.fillStyle = 'rgba(30,20,40,0.7)';
      ctx.fillRect(px - sw/2 - 4, py - sh - 6, sw + 8, sh + 10);
    }

    // HP bar
    const bw = sw + 10, bh = 5;
    const bx = px - bw/2, by = py - sh/2 - 12;
    ctx.globalAlpha = u.alpha;
    ctx.fillStyle = '#111'; ctx.fillRect(bx, by, bw, bh);
    const displayRatio = Math.max(0, u.hpDisplay / u.hpMax);
    ctx.fillStyle = '#cc2222'; ctx.fillRect(bx, by, Math.round(bw * displayRatio), bh);
    const actualRatio = Math.max(0, u.hpCur / u.hpMax);
    ctx.fillStyle = actualRatio > 0.5 ? '#00ff9d' : actualRatio > 0.25 ? '#ffaa00' : '#ff4444';
    ctx.fillRect(bx, by, Math.round(bw * actualRatio), bh);

    // Border around hp bar
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 0.5;
    ctx.strokeRect(bx, by, bw, bh);

    // Unit name
    ctx.font = '8px "Exo 2", sans-serif';
    ctx.fillStyle = u.isMutant ? '#ff88ff' : 'rgba(220,220,255,0.8)';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2;
    ctx.strokeText(u.name, px, py + sh/2 + 2);
    ctx.fillText(u.name, px, py + sh/2 + 2);

    ctx.restore();
  }

  _drawCenterText(text, color, alpha) {
    const ctx = this.ctx;
    const a = Math.min(1, alpha * 2);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = 'bold 22px "Cinzel", serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 4;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeText(text, this.cv.width/2, this.cv.height/2);
    ctx.fillStyle = color;
    ctx.fillText(text, this.cv.width/2, this.cv.height/2);
    ctx.restore();
  }
}
