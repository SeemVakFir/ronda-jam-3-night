// Unit silhouettes drawn in code: each ronda class reads at a glance —
// kentongan drum, flashlight, bicycle, sarung net — and hooded thieves
// carry their loot. Name pills and nerve pips ride along.
import { TILE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

export function drawToolIcon(ctx, icon, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14);
  ctx.lineCap = 'round';
  if (icon === 'drum') { // kentongan: hanging bamboo drum + stick
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, -s * 0.55); ctx.stroke();
    roundRect(ctx, -s * 0.42, -s * 0.55, s * 0.84, s * 1.25, s * 0.3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.2, s * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff7ed';
    ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.7); ctx.lineTo(s * 0.2, -s * 0.1); ctx.stroke();
  } else if (icon === 'torch') { // flashlight with beam
    ctx.rotate(-0.5);
    roundRect(ctx, -s * 0.85, -s * 0.28, s * 0.85, s * 0.56, s * 0.14); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.42); ctx.lineTo(s * 0.35, -s * 0.42); ctx.lineTo(s * 0.35, s * 0.42); ctx.lineTo(0, s * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(253,224,71,0.85)';
    ctx.beginPath();
    ctx.moveTo(s * 0.38, -s * 0.3); ctx.lineTo(s * 1.15, -s * 0.72); ctx.lineTo(s * 1.15, s * 0.72); ctx.lineTo(s * 0.38, s * 0.3);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'bike') { // bicycle, two wheels and a frame
    ctx.beginPath(); ctx.arc(-s * 0.62, s * 0.42, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.62, s * 0.42, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, s * 0.42); ctx.lineTo(-s * 0.15, -s * 0.35); ctx.lineTo(s * 0.45, -s * 0.3);
    ctx.lineTo(s * 0.62, s * 0.42); ctx.moveTo(-s * 0.15, -s * 0.35); ctx.lineTo(s * 0.05, s * 0.42);
    ctx.lineTo(s * 0.45, -s * 0.3);
    ctx.moveTo(-s * 0.35, -s * 0.5); ctx.lineTo(0, -s * 0.5);
    ctx.moveTo(s * 0.45, -s * 0.3); ctx.lineTo(s * 0.62, -s * 0.62);
    ctx.stroke();
  } else if (icon === 'net') { // sarung net: mint cloth, dark-green plaid, dark rim
    ctx.fillStyle = '#bbf7d0';
    roundRect(ctx, -s * 0.78, -s * 0.78, s * 1.56, s * 1.56, s * 0.16); ctx.fill();
    ctx.save();
    roundRect(ctx, -s * 0.78, -s * 0.78, s * 1.56, s * 1.56, s * 0.16); ctx.clip();
    ctx.fillStyle = 'rgba(21,128,61,0.55)';
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(i * s * 0.52 - s * 0.13, -s * 0.78, s * 0.26, s * 1.56);
      ctx.fillRect(-s * 0.78, i * s * 0.52 - s * 0.13, s * 1.56, s * 0.26);
    }
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = Math.max(1.6, s * 0.1);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.52, -s * 0.78); ctx.lineTo(i * s * 0.52, s * 0.78); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.78, i * s * 0.52); ctx.lineTo(s * 0.78, i * s * 0.52); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = Math.max(2, s * 0.13);
    roundRect(ctx, -s * 0.78, -s * 0.78, s * 1.56, s * 1.56, s * 0.16); ctx.stroke();
  } else if (icon === 'thief') { // hood + sack
    ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.62, Math.PI, 0); ctx.lineTo(s * 0.62, s * 0.75); ctx.lineTo(-s * 0.62, s * 0.75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.2, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.22, -s * 0.2, s * 0.11, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawLoot(ctx, lootIcon, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  if (lootIcon === 'gas') { // blue LPG canister
    ctx.fillStyle = '#2563eb';
    roundRect(ctx, -s * 0.5, -s * 0.35, s, s * 1.05, s * 0.32); ctx.fill();
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(-s * 0.16, -s * 0.62, s * 0.32, s * 0.3);
  } else if (lootIcon === 'chicken') {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(0, s * 0.15, s * 0.62, s * 0.48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.5, -s * 0.35, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(s * 0.5, -s * 0.66, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(s * 0.78, -s * 0.35); ctx.lineTo(s * 1.05, -s * 0.22); ctx.lineTo(s * 0.78, -s * 0.12); ctx.closePath(); ctx.fill();
  } else if (lootIcon === 'shirt') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-s * 0.35, -s * 0.6); ctx.lineTo(-s * 0.85, -s * 0.1); ctx.lineTo(-s * 0.45, s * 0.15);
    ctx.lineTo(-s * 0.45, s * 0.7); ctx.lineTo(s * 0.45, s * 0.7); ctx.lineTo(s * 0.45, s * 0.15);
    ctx.lineTo(s * 0.85, -s * 0.1); ctx.lineTo(s * 0.35, -s * 0.6); ctx.closePath(); ctx.fill();
  } else if (lootIcon === 'battery') {
    ctx.fillStyle = '#1f2937';
    roundRect(ctx, -s * 0.7, -s * 0.45, s * 1.4, s * 0.95, 3); ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold ' + Math.round(s * 1.1) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚡', 0, s * 0.05);
  } else if (lootIcon === 'cash') {
    ctx.fillStyle = '#16a34a';
    roundRect(ctx, -s * 0.8, -s * 0.45, s * 1.6, s * 0.9, 3); ctx.fill();
    ctx.fillStyle = '#bbf7d0';
    ctx.font = 'bold ' + Math.round(s) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Rp', 0, 0);
  } else if (lootIcon === 'fridge') { // a whole fridge, carried off
    ctx.fillStyle = '#e2e8f0';
    roundRect(ctx, -s * 0.55, -s * 0.85, s * 1.1, s * 1.7, 3); ctx.fill();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.25); ctx.lineTo(s * 0.55, -s * 0.25); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.fillRect(s * 0.32, -s * 0.7, s * 0.12, s * 0.34);
    ctx.fillRect(s * 0.32, -s * 0.1, s * 0.12, s * 0.4);
  } else if (lootIcon === 'shadow') { // crescent moon mask
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.72, Math.PI * 0.35, Math.PI * 1.65); ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.12, s * 0.58, 0, Math.PI * 2); ctx.fill();
  } else if (lootIcon === 'goat') { // goat head + horns
    ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = Math.max(2, s * 0.22); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.42, -s * 0.42, s * 0.34, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.42, -s * 0.42, s * 0.34, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
    ctx.fillStyle = '#f5f5f4';
    ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.46, s * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.05, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.05, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8a29e';
    ctx.beginPath(); ctx.moveTo(-s * 0.16, s * 0.62); ctx.lineTo(s * 0.16, s * 0.62); ctx.lineTo(0, s * 0.95); ctx.closePath(); ctx.fill();
  } else if (lootIcon === 'phone') { // glowing phone, earbuds in
    ctx.fillStyle = '#111827';
    roundRect(ctx, -s * 0.42, -s * 0.8, s * 0.84, s * 1.6, s * 0.16); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -s * 0.32, -s * 0.62, s * 0.64, s * 1.14, 2); ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath(); ctx.arc(0, s * 0.66, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else { // sandal
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.78, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c2d12';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(-s * 0.3, s * 0.1); ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.3, s * 0.1); ctx.stroke();
  }
  ctx.restore();
}

// One unit on the board at pixel centre (px, py). `t` is seconds for bobbing.
export function drawUnit(ctx, unit, px, py, t, opts = {}) {
  const bob = Math.sin(t * 3 + unit.uid * 1.7) * 1.6;
  const done = unit.side === 'ronda' && unit.moved && unit.acted;
  ctx.save();
  if (done) ctx.globalAlpha = 0.55;
  // shadow + team ring
  ctx.fillStyle = 'rgba(2,6,23,0.45)';
  ctx.beginPath(); ctx.ellipse(px, py + TILE * 0.36, TILE * 0.34, TILE * 0.13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = opts.selected ? 4 : 3;
  ctx.strokeStyle = unit.side === 'ronda' ? '#4ade80' : '#ef4444';
  ctx.beginPath(); ctx.ellipse(px, py + TILE * 0.34, TILE * 0.36, TILE * 0.15, 0, 0, Math.PI * 2); ctx.stroke();

  if (unit.side === 'maling' && !unit.revealed) {
    // hidden in the laundry: footprints and a question mark only
    ctx.fillStyle = 'rgba(226,232,240,0.9)';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', px, py - 6 + bob);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('👣', px, py + 14);
    ctx.restore();
    return;
  }

  const bodyY = py + bob;
  if (unit.side === 'ronda') {
    // body in class colour, head, peci cap, big tool at the side
    ctx.fillStyle = unit.color;
    roundRect(ctx, px - 15, bodyY - 4, 30, 29, 10); ctx.fill();
    ctx.fillStyle = unit.dark;
    ctx.fillRect(px - 15, bodyY + 15, 30, 5);
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(px, bodyY - 15, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827';
    roundRect(ctx, px - 12, bodyY - 29, 24, 10, 3); ctx.fill(); // peci
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(px - 3.4, bodyY - 12, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 3.4, bodyY - 12, 1.5, 0, Math.PI * 2); ctx.fill();
    drawToolIcon(ctx, unit.icon, px + 21, bodyY + 6, 15, unit.id === 'senter' ? '#fde047' : '#fff7ed');
    // AP dots: move + action
    ctx.fillStyle = unit.moved ? '#475569' : '#38bdf8';
    ctx.beginPath(); ctx.arc(px - 7, py + TILE * 0.44, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = unit.acted ? '#475569' : '#fb923c';
    ctx.beginPath(); ctx.arc(px + 7, py + TILE * 0.44, 3.4, 0, Math.PI * 2); ctx.fill();
  } else {
    // hooded thief; the four trait thieves read apart at a glance:
    // Fridge wide slate bulk, Goat brown + horns, Shadow slim deep violet,
    // Phone teal + glowing screen and earbuds. Plain thieves stay charcoal.
    const TRAIT_STYLE = {
      heavy: { body: '#52657d', hood: '#243447', w: 39 },
      panicAt2: { body: '#713f12', hood: '#451a03', w: 30 },
      shadow: { body: '#2e1065', hood: '#1e1b4b', w: 25 },
      bellDeaf: { body: '#134e4a', hood: '#042f2e', w: 30 },
    };
    const st = TRAIT_STYLE[unit.trait] || { body: '#1f2937', hood: '#111827', w: 30 };
    if (unit.trait === 'panicAt2') { // goat horns curling over the hood
      ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(px - 13, bodyY - 21, 8, Math.PI * 0.7, Math.PI * 2.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(px + 13, bodyY - 21, 8, Math.PI * 0.85, Math.PI * 2.3); ctx.stroke();
    }
    ctx.fillStyle = st.body;
    roundRect(ctx, px - st.w / 2, bodyY - 2, st.w, 28, 10); ctx.fill();
    ctx.fillStyle = st.hood;
    ctx.beginPath(); ctx.arc(px, bodyY - 12, 12.5, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(px + 11.5, bodyY - 2); ctx.lineTo(px - 11.5, bodyY - 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e7b98a';
    ctx.beginPath(); ctx.arc(px, bodyY - 11, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(px - 8.5, bodyY - 15, 17, 5); // eye mask band
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px - 3.2, bodyY - 11.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 3.2, bodyY - 11.5, 1.4, 0, Math.PI * 2); ctx.fill();
    if (unit.trait === 'bellDeaf') { // white earbuds + wire: he cannot hear the bell
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(px - 9, bodyY - 10, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 9, bodyY - 10, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(248,250,252,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(px + 9, bodyY - 8); ctx.quadraticCurveTo(px + 14, bodyY + 4, px + 17, bodyY + 10); ctx.stroke();
    }
    const lootS = unit.trait === 'heavy' ? 15 : unit.trait ? 13 : 11.5;
    if (unit.hasLoot) drawLoot(ctx, unit.lootIcon, px + 19, bodyY + 4, lootS);
    else drawLoot(ctx, unit.lootIcon, px + 19, bodyY + 7, unit.trait ? 11 : 8);
    if (unit.marked) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, bodyY - 2, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 21, bodyY - 2); ctx.lineTo(px - 13, bodyY - 2);
      ctx.moveTo(px + 13, bodyY - 2); ctx.lineTo(px + 21, bodyY - 2);
      ctx.stroke();
    }
    if (unit.immobilized > 0) {
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, bodyY + 6, 14, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    // nerve pips
    for (let i = 0; i < unit.maxNerve; i++) {
      ctx.fillStyle = i < unit.nerve ? '#ef4444' : '#475569';
      const w = 7, total = unit.maxNerve * (w + 2) - 2;
      roundRect(ctx, px - total / 2 + i * (w + 2), py + TILE * 0.42, w, 5, 2); ctx.fill();
    }
  }

  // name pill
  ctx.font = 'bold 12px system-ui, sans-serif';
  const label = unit.side === 'ronda' ? unit.role : unit.name.replace('Thief ', '');
  const w = ctx.measureText(label).width + 12;
  ctx.fillStyle = unit.side === 'ronda' ? 'rgba(20,83,45,0.92)' : 'rgba(127,29,29,0.92)';
  roundRect(ctx, px - w / 2, py - TILE * 0.56, w, 17, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, px, py - TILE * 0.56 + 9);
  ctx.restore();
}
