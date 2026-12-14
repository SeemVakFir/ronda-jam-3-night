// Board renderer for Ronda Jam 3: kampung houses with roofs and lit windows,
// laundry lines, puddles, lamps, the pos ronda and gapura gates — plus the
// move / capture / ability overlays that must never hide the board.
import { COLS, ROWS, TILE, BOARD_X, BOARD_Y, tileCenter, NIGHTS, NIGHT_PALETTES } from './config.js';
import { thiefIntent, intentRoute } from './thiefAi.js';
import { drawUnit, roundRect } from './unitArt.js';
import { lampTiles, postTiles } from './state.js';

// Palette of the current gang (config NIGHT_PALETTES): set per drawBoard.
let PAL = NIGHT_PALETTES[0];
const HOUSE_LABELS = ['RT 05', 'KOS', 'SHOP', 'KOS', 'RT 05', 'SHOP', 'KOS', 'RT 05'];

function hash(x, y) { return (x * 31 + y * 17 + x * y * 7) % 997; }

function drawHouse(ctx, state, x, y, t) {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  const h = hash(x, y);
  const target = state.targets.find((tg) => tg.x === x && tg.y === y);
  ctx.fillStyle = PAL.walls[h % PAL.walls.length];
  roundRect(ctx, px + 3, py + 12, TILE - 6, TILE - 15, 4); ctx.fill();
  // roof
  ctx.fillStyle = PAL.roofs[h % PAL.roofs.length];
  ctx.beginPath();
  ctx.moveTo(px + 1, py + 15); ctx.lineTo(px + TILE / 2, py + 2); ctx.lineTo(px + TILE - 1, py + 15);
  ctx.closePath(); ctx.fill();
  // lit window + door
  const flicker = 0.85 + Math.sin(t * 2 + h) * 0.15;
  ctx.fillStyle = 'rgba(253,224,71,' + flicker + ')';
  ctx.fillRect(px + 8, py + 21, 9, 9);
  ctx.strokeStyle = 'rgba(120,53,15,0.8)'; ctx.lineWidth = 1.4;
  ctx.strokeRect(px + 8, py + 21, 9, 9);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(px + TILE - 17, py + 22, 9, TILE - 25);
  // label
  if (!target) {
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#451a03';
    ctx.fillText(HOUSE_LABELS[h % HOUSE_LABELS.length], px + TILE / 2, py + TILE - 6);
  }
  if (!target) { // non-target houses sit back so units and routes own the eye
    ctx.fillStyle = 'rgba(2,6,23,0.42)';
    ctx.fillRect(px, py, TILE, TILE);
  }
  if (target) {
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    roundRect(ctx, px + 1.5, py + 1.5, TILE - 3, TILE - 3, 6); ctx.stroke();
    ctx.setLineDash([]);
    // pill drawn in drawBoard's second pass
  }
}

function drawTerrainTile(ctx, state, x, y, t) {
  const ch = state.map[y][x];
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  // alley stone
  ctx.fillStyle = (x + y) % 2 ? PAL.alleyA : PAL.alleyB;
  ctx.fillRect(px, py, TILE, TILE);
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
  // alley texture: paving speckle + the odd crack, deterministic per tile
  const th = hash(x * 3 + 1, y * 5 + 2);
  ctx.fillStyle = 'rgba(203,213,225,0.13)';
  for (let i = 0; i < 6; i++) {
    const sx = px + 4 + ((th >> (i * 3)) % 38), sy = py + 4 + ((th >> (i * 2 + 1)) % 38);
    ctx.fillRect(sx, sy, 2, 2);
  }
  if (th % 3 === 0) {
    ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px + 6 + (th % 10), py + TILE - 4);
    ctx.lineTo(px + 18 + (th % 8), py + TILE * 0.55);
    ctx.lineTo(px + 30 + (th % 9), py + TILE * 0.62);
    ctx.stroke();
  }

  if (ch === '#') { drawHouse(ctx, state, x, y, t); return; }
  if (ch === '.') {
    const h = hash(x, y);
    ctx.save();
    ctx.globalAlpha = 0.42; // decorative props whisper; tactical pieces shout
    if (h % 5 === 0) { // parked motorcycle
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px + 13, py + 33, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(px + 34, py + 33, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = ['#ef4444', '#3b82f6', '#10b981'][h % 3]; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px + 13, py + 33); ctx.lineTo(px + 21, py + 22); ctx.lineTo(px + 30, py + 24); ctx.lineTo(px + 34, py + 33); ctx.stroke();
      ctx.fillStyle = '#111827'; ctx.fillRect(px + 14, py + 17, 14, 4.5);
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px + 30, py + 24); ctx.lineTo(px + 35, py + 15); ctx.stroke();
    } else if (h % 5 === 2) { // potted tree
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.moveTo(px + 17, py + 30); ctx.lineTo(px + 30, py + 30); ctx.lineTo(px + 27, py + 42); ctx.lineTo(px + 20, py + 42); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.arc(px + 23, py + 20, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(px + 17, py + 15, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 30, py + 14, 6, 0, Math.PI * 2); ctx.fill();
    } else if (h % 7 === 3) { // gerobak food cart
      ctx.fillStyle = '#b45309';
      roundRect(ctx, px + 7, py + 18, 32, 16, 3); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.fillRect(px + 10, py + 21, 26, 8);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.moveTo(px + 4, py + 18); ctx.lineTo(px + 23, py + 7); ctx.lineTo(px + 42, py + 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(px + 14, py + 37, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 32, py + 37, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (ch === '~') { // puddle: move cost 2
    ctx.fillStyle = 'rgba(56,189,248,0.5)';
    ctx.beginPath(); ctx.ellipse(px + TILE / 2, py + TILE / 2 + 4, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(186,230,253,0.8)';
    ctx.beginPath(); ctx.ellipse(px + TILE / 2, py + TILE / 2 + 4, 10 + Math.sin(t * 2 + x) * 2, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 8px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('PUDDLE·2', px + TILE / 2, py + 10);
  } else if (ch === 'J') { // laundry lines: cover + hiding
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px + 3, py + 12); ctx.lineTo(px + TILE - 3, py + 12); ctx.stroke();
    const cols = ['#b76e79', '#5b8db8', '#bfa14a']; // muted laundry: cover terrain, not confetti
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      const sway = Math.sin(t * 2.4 + x + i) * 1.6;
      roundRect(ctx, px + 6 + i * 13 + sway, py + 12, 10, 15, 2); ctx.fill();
    });
    ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fbcfe8';
    ctx.fillText('LAUNDRY', px + TILE / 2, py + TILE - 7);
  } else if (ch === 'L') { // street lamp (dead on a blackout night)
    if (state.modifier === 'blackout') {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + TILE / 2, py + TILE - 4); ctx.lineTo(px + TILE / 2, py + 14); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.arc(px + TILE / 2, py + 12, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 8px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('LAMP OFF', px + TILE / 2, py + TILE - 6);
      return;
    }
    const grad = ctx.createRadialGradient(px + TILE / 2, py + 16, 2, px + TILE / 2, py + 16, TILE * 1.9);
    grad.addColorStop(0, 'rgba(253,224,71,0.34)');
    grad.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(px - TILE, py - TILE, TILE * 3, TILE * 3);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(px + TILE / 2, py + TILE - 4); ctx.lineTo(px + TILE / 2, py + 14); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(px + TILE / 2, py + 12, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('LAMP', px + TILE / 2, py + TILE - 6);
  } else if (ch === 'P') { // pos ronda hut
    ctx.fillStyle = '#166534';
    roundRect(ctx, px + 2, py + 14, TILE - 4, TILE - 17, 4); ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(px, py + 16); ctx.lineTo(px + TILE / 2, py + 3); ctx.lineTo(px + TILE, py + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PATROL', px + TILE / 2, py + 27);
    ctx.fillText('POST', px + TILE / 2, py + 39);
  } else if (ch === 'G') { // gapura escape gate
    ctx.fillStyle = 'rgba(239,68,68,0.22)';
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(px + 4, py + 10, 7, TILE - 12);
    ctx.fillRect(px + TILE - 11, py + 10, 7, TILE - 12);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(px + 1, py + 13); ctx.lineTo(px + TILE / 2, py + 2); ctx.lineTo(px + TILE - 1, py + 13);
    ctx.lineTo(px + TILE - 5, py + 13); ctx.lineTo(px + TILE / 2, py + 7); ctx.lineTo(px + 5, py + 13);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('GAPURA', px + TILE / 2, py + 27);
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText('EXIT ➜', px + TILE / 2, py + 39);
  }
}

function overlayTile(ctx, x, y, fill, stroke) {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  ctx.fillStyle = fill;
  roundRect(ctx, px + 2, py + 2, TILE - 4, TILE - 4, 7); ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = 2;
    roundRect(ctx, px + 2, py + 2, TILE - 4, TILE - 4, 7); ctx.stroke();
  }
}

// view: {moveTiles:Map, attackTargets:[units], abilityTiles:[], hover, cursor, selected}
export function drawBoard(ctx, game, view, t) {
  const state = game.state;
  PAL = NIGHT_PALETTES[state.def.paletteIndex ?? Math.max(0, NIGHTS.indexOf(state.def))] || NIGHT_PALETTES[0];
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  // board frame
  ctx.fillStyle = PAL.frame;
  roundRect(ctx, BOARD_X - 6, BOARD_Y - 6, COLS * TILE + 12, ROWS * TILE + 12, 12); ctx.fill();
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
  roundRect(ctx, BOARD_X - 6, BOARD_Y - 6, COLS * TILE + 12, ROWS * TILE + 12, 12); ctx.stroke();

  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTerrainTile(ctx, state, x, y, t);
  for (const tg of state.targets) {
    const px = BOARD_X + tg.x * TILE, py = BOARD_Y + tg.y * TILE;
    const pillY = tg.y === 0 ? py + TILE - 22 : py - 8;
    ctx.fillStyle = '#facc15';
    roundRect(ctx, px + TILE / 2 - 26, pillY, 52, 14, 7); ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('🎯 TARGET', px + TILE / 2, pillY + 7);
  }

  // lamp light pools sit above tiles, below overlays (none in a blackout)
  for (const l of state.modifier === 'blackout' ? [] : lampTiles(state)) {
    const c = tileCenter(l.x, l.y);
    const grad = ctx.createRadialGradient(c.px, c.py, 4, c.px, c.py, TILE * 2.1);
    grad.addColorStop(0, 'rgba(253,224,71,0.13)');
    grad.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(c.px - TILE * 2.1, c.py - TILE * 2.1, TILE * 4.2, TILE * 4.2);
  }

  // night-modifier atmosphere: rain streaks, blackout dark, moonlight, warga aura
  if (state.modifier === 'rain') {
    ctx.strokeStyle = 'rgba(147,197,253,0.55)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const rx = BOARD_X + ((i * 73 + Math.floor(t * 260)) % (COLS * TILE));
      const ry = BOARD_Y + ((i * 41 + Math.floor(t * 420)) % (ROWS * TILE));
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 11);
    }
    ctx.stroke();
  } else if (state.modifier === 'blackout') {
    ctx.fillStyle = 'rgba(2,6,23,0.34)';
    ctx.fillRect(BOARD_X, BOARD_Y, COLS * TILE, ROWS * TILE);
  } else if (state.modifier === 'fullMoon') {
    ctx.fillStyle = 'rgba(226,232,240,0.10)';
    ctx.fillRect(BOARD_X, BOARD_Y, COLS * TILE, ROWS * TILE);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(BOARD_X + COLS * TILE - 26, BOARD_Y + 24, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(254,249,195,0.25)';
    ctx.beginPath(); ctx.arc(BOARD_X + COLS * TILE - 26, BOARD_Y + 24, 24, 0, Math.PI * 2); ctx.fill();
  } else if (state.modifier === 'wargaAwake') {
    for (const p of postTiles(state)) {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (Math.abs(x - p.x) + Math.abs(y - p.y) <= 2 && state.map[y][x] !== '#') {
          overlayTile(ctx, x, y, 'rgba(250,204,21,0.20)', 'rgba(250,204,21,0.55)');
        }
      }
    }
  }

  // Bu Sari's resting flashlight cone
  const senter = state.units.find((u) => u.id === 'senter' && u.alive);
  if (senter && state.phase === 'player') {
    const c = tileCenter(senter.x, senter.y);
    const ang = Math.atan2(senter.face.y, senter.face.x);
    const coneR = TILE * 3.4;
    const coneGrad = ctx.createRadialGradient(c.px, c.py, 6, c.px, c.py, coneR);
    coneGrad.addColorStop(0, 'rgba(254,249,195,0.82)');
    coneGrad.addColorStop(0.45, 'rgba(253,224,71,0.48)');
    coneGrad.addColorStop(1, 'rgba(253,224,71,0.08)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(c.px, c.py);
    ctx.arc(c.px, c.py, coneR, ang - 0.42, ang + 0.42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(254,240,138,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.px, c.py);
    ctx.lineTo(c.px + Math.cos(ang - 0.42) * coneR, c.py + Math.sin(ang - 0.42) * coneR);
    ctx.moveTo(c.px, c.py);
    ctx.lineTo(c.px + Math.cos(ang + 0.42) * coneR, c.py + Math.sin(ang + 0.42) * coneR);
    ctx.stroke();
    const glow = ctx.createRadialGradient(c.px, c.py, 2, c.px, c.py, 30);
    glow.addColorStop(0, 'rgba(254,249,195,0.85)');
    glow.addColorStop(1, 'rgba(254,249,195,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(c.px, c.py, 30, 0, Math.PI * 2); ctx.fill();
  }

  // move range (blue) with cost dots, capture range (red), ability tiles (violet)
  if (view.moveTiles) {
    for (const node of view.moveTiles.values()) {
      overlayTile(ctx, node.x, node.y, 'rgba(56,189,248,0.34)', 'rgba(125,211,252,0.9)');
      ctx.fillStyle = '#e0f2fe';
      ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(node.cost), BOARD_X + node.x * TILE + TILE - 10, BOARD_Y + node.y * TILE + 13);
    }
  }
  if (view.abilityTiles) {
    for (const tile of view.abilityTiles) overlayTile(ctx, tile.x, tile.y, 'rgba(167,139,250,0.36)', 'rgba(196,181,253,0.95)');
  }
  if (view.attackTargets) {
    for (const target of view.attackTargets) {
      overlayTile(ctx, target.x, target.y, 'rgba(239,68,68,0.38)', '#ef4444');
      const c = tileCenter(target.x, target.y);
      ctx.strokeStyle = 'rgba(239,68,68,0.45)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(c.px, c.py, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(c.px, c.py, 21, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (view.hover) overlayTile(ctx, view.hover.x, view.hover.y, 'rgba(255,255,255,0.14)', '#f8fafc');
  if (view.cursor) {
    const px = BOARD_X + view.cursor.x * TILE, py = BOARD_Y + view.cursor.y * TILE;
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5]);
    roundRect(ctx, px + 1, py + 1, TILE - 2, TILE - 2, 7); ctx.stroke();
    ctx.setLineDash([]);
  }

  // effects: kentongan rings + flashlight sweep
  for (const fx of state.effects) {
    const c = tileCenter(fx.x, fx.y);
    const p = fx.t / 0.9;
    if (fx.type === 'alarm') {
      for (let i = 0; i < 3; i++) {
        const r = ((p + i / 3) % 1) * TILE * (fx.r + 0.4);
        ctx.strokeStyle = (fx.bell ? 'rgba(125,211,252,' : 'rgba(251,191,36,') + (0.55 * (1 - r / (TILE * (fx.r + 0.4)))) + ')';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(c.px, c.py, Math.max(4, r), 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = (fx.bell ? 'rgba(224,242,254,' : 'rgba(254,243,199,') + (1 - r / (TILE * (fx.r + 0.4))) + ')';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(c.px, c.py, Math.max(4, r), 0, Math.PI * 2); ctx.stroke();
      }
    } else if (fx.type === 'cone') {
      const ang = Math.atan2(fx.dir.y, fx.dir.x);
      ctx.fillStyle = 'rgba(253,224,71,' + 0.55 * (1 - p) + ')';
      ctx.beginPath();
      ctx.moveTo(c.px, c.py);
      ctx.arc(c.px, c.py, TILE * (fx.r + 0.4), ang - 0.5, ang + 0.5);
      ctx.closePath(); ctx.fill();
    }
  }

  // enemy intent routes: dashed path each revealed thief will walk next
  // turn (red = fleeing to the gapura, amber = sneaking to a target,
  // sky = baited by the bell), arrowhead on the last tile.
  for (const unit of state.units) {
    if (unit.side !== 'maling' || !unit.alive || !unit.revealed) continue;
    const route = intentRoute(state, unit);
    if (!route.length) continue;
    const intent = thiefIntent(state, unit);
    const pts = [tileCenter(unit.x, unit.y), ...route.map((r) => tileCenter(r.x, r.y))];
    ctx.strokeStyle = intent.color; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]);
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    pts.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.px, pt.py); else ctx.lineTo(pt.px, pt.py); });
    ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    const ang = Math.atan2(last.py - prev.py, last.px - prev.px);
    ctx.fillStyle = intent.color;
    ctx.beginPath();
    ctx.moveTo(last.px + Math.cos(ang) * 11, last.py + Math.sin(ang) * 11);
    ctx.lineTo(last.px + Math.cos(ang + 2.5) * 9, last.py + Math.sin(ang + 2.5) * 9);
    ctx.lineTo(last.px + Math.cos(ang - 2.5) * 9, last.py + Math.sin(ang - 2.5) * 9);
    ctx.closePath(); ctx.fill();
  }

  // units, back row first
  const sorted = [...state.units].filter((u) => u.alive).sort((a, b) => a.y - b.y);
  for (const unit of sorted) {
    const c = tileCenter(unit.x, unit.y);
    const px = unit.px || c.px, py = unit.py || c.py;
    drawUnit(ctx, unit, px, py, t, { selected: view.selected && unit.uid === view.selected.uid });
    if (view.selected && unit.uid === view.selected.uid && state.phase === 'player') {
      ctx.fillStyle = '#facc15';
      const bounce = Math.sin(t * 5) * 3;
      ctx.beginPath();
      ctx.moveTo(px - 8, py - TILE * 0.78 + bounce);
      ctx.lineTo(px + 8, py - TILE * 0.78 + bounce);
      ctx.lineTo(px, py - TILE * 0.6 + bounce);
      ctx.closePath(); ctx.fill();
    }
  }

  // intent label: a fleeing thief's route reads at a glance (panic at nerve 1)
  for (const unit of sorted) {
    if (unit.side !== 'maling' || !unit.revealed) continue;
    const c = tileCenter(unit.x, unit.y);
    const label = thiefIntent(state, unit).label;
    ctx.font = 'bold 11px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 16;
    const x = Math.max(10, Math.min(700 - w, c.px - w / 2)), y = c.py + 24;
    ctx.fillStyle = 'rgba(69,10,10,0.92)';
    roundRect(ctx, x, y, w, 18, 9); ctx.fill();
    ctx.strokeStyle = thiefIntent(state, unit).color; ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, 18, 9); ctx.stroke();
    ctx.fillStyle = '#fecaca';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 10);
  }

  // floating combat text
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const c = tileCenter(f.x, f.y);
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.5);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.strokeStyle = 'rgba(2,6,23,0.85)'; ctx.lineWidth = 4;
    const fy = c.py - 26 - f.t * 26;
    ctx.strokeText(f.text, c.px, fy);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, c.px, fy);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
