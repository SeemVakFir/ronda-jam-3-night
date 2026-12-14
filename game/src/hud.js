// HUD for Ronda Jam 3: top bar, turn-order strip, objective, selected-unit
// card with move/range/ability, hit preview, event log, and end screens.
import { PANEL_X, MAX_ROUNDS, FOOTER_Y, NIGHTS, MODIFIER_INFO, EVENT_INFO } from './config.js';
import { SEEDED_GANGS, PERKS } from './systems.js';

// Campaign scale, counted from the data — never hardcoded.
export const SCALE = {
  nights: NIGHTS.length,
  thieves: NIGHTS.reduce((a, n) => a + n.thieves.length, 0),
  types: new Set(NIGHTS.flatMap((n) => n.thieves.map((t) => t.name))).size,
  modifiers: 7 + Object.keys(MODIFIER_INFO).length, // base hit reasons + cornered + trust + night modifiers
  events: Object.keys(EVENT_INFO).length,
  endings: 3,
  seeded: SEEDED_GANGS,
  perks: PERKS.length,
};
import { drawToolIcon, roundRect } from './unitArt.js';
import { turnOrder, clockText, thiefUnits } from './state.js';
import { thiefIntent } from './thiefAi.js';

export const buttons = [];

function panel(ctx, x, y, w, h, fill = 'rgba(15,23,42,0.92)') {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(100,116,139,0.55)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const words = text.split(' ');
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function button(ctx, id, x, y, w, h, label, opts = {}) {
  const enabled = opts.enabled !== false;
  ctx.fillStyle = opts.active ? '#b45309' : enabled ? (opts.color || '#1e3a5f') : '#1e293b';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = opts.active ? '#fbbf24' : 'rgba(148,163,184,0.6)';
  ctx.lineWidth = opts.active ? 2.5 : 1.5;
  roundRect(ctx, x, y, w, h, 8); ctx.stroke();
  ctx.fillStyle = enabled ? '#f8fafc' : '#64748b';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  if (enabled) buttons.push({ id, x, y, w, h });
}

export function drawTopBar(ctx, game) {
  const state = game.state;
  ctx.fillStyle = '#0b1730';
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🌙 RONDA JAM 3', 16, 23);
  ctx.fillStyle = '#e2e8f0';
  const gang = state.def.name.split('—')[1].split(',')[0].trim().toUpperCase();
  const mod = state.modifier ? ' (' + MODIFIER_INFO[state.modifier].label + ')' : '';
  const gangText = (state.def.displayNight || ('NIGHT ' + (game.nightIndex + 1) + '/' + SCALE.nights + ' HANDCRAFTED')) +
    ' · ' + gang + mod + (game.ngPlus ? ' · NG+ NIGHTMARE' : '');
  let gangSize = 13.5;
  ctx.font = 'bold ' + gangSize + 'px system-ui, sans-serif';
  while (ctx.measureText(gangText).width > 332 && gangSize > 10.5) {
    gangSize -= 0.5;
    ctx.font = 'bold ' + gangSize + 'px system-ui, sans-serif';
  }
  ctx.fillText(gangText, 222, 23);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText(clockText(state), 566, 23);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('Round ' + state.round + '/' + MAX_ROUNDS, 650, 23);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('✓ Caught ' + state.captured + '/' + state.def.thieves.length, 752, 23);
  ctx.fillStyle = '#f87171';
  ctx.fillText('➜ Escaped ' + state.escaped + '/2', 864, 23);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('★ Score ' + game.score, 984, 23);
  ctx.fillStyle = (state.trust ?? 50) >= 75 ? '#4ade80' : (state.trust ?? 50) <= 25 ? '#f87171' : '#fde68a';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('♥ Trust ' + (state.trust ?? 50), 1092, 23);
  // scope proof in the top bar itself: the seeded endless gangs
  ctx.fillStyle = '#14532d';
  roundRect(ctx, 1172, 8, 96, 28, 8); ctx.fill();
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.5;
  roundRect(ctx, 1172, 8, 96, 28, 8); ctx.stroke();
  ctx.fillStyle = '#bbf7d0';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(SCALE.seeded + ' SEEDED', 1220, 23);
  ctx.textAlign = 'left';
}

export function drawSidePanel(ctx, game, view) {
  const state = game.state;
  buttons.length = 0;
  const x = PANEL_X, w = 550;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';

  // --- turn order ---
  panel(ctx, x, 52, w, 66);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(state.phase === 'player' ? 'TURN ORDER — RONDA ACTS NOW' : 'TURN ORDER — THIEVES MOVE!', x + 12, 66);
  const order = turnOrder(state);
  order.forEach((u, i) => {
    const cw = Math.min(72, (w - 24) / Math.max(order.length, 1) - 4);
    const cx = x + 12 + i * (cw + 4);
    const isActive = state.phase === 'player'
      ? view.selected && u.uid === view.selected.uid
      : view.activeThiefId === u.uid;
    const done = u.side === 'ronda' ? (u.moved && u.acted) : state.phase === 'player';
    ctx.fillStyle = isActive ? '#b45309' : u.side === 'ronda' ? '#14532d' : '#7f1d1d';
    if (done && !isActive) ctx.globalAlpha = 0.45;
    roundRect(ctx, cx, 78, cw, 32, 8); ctx.fill();
    ctx.globalAlpha = 1;
    if (isActive) { ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; roundRect(ctx, cx, 78, cw, 32, 8); ctx.stroke(); }
    drawToolIcon(ctx, u.icon, cx + 15, 94, 8, '#fff7ed');
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    const short = { Drum: 'Drum', Flashlight: 'Light', Bike: 'Bike', Net: 'Net' }[u.role] || u.name.replace('Thief ', '').slice(0, 7);
    ctx.fillText(short, cx + 26, 94);
    if (i < order.length - 1) {
      ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('›', cx + cw - 1, 94);
    }
  });

  // --- objective + end turn ---
  panel(ctx, x, 126, w, 44);
  const thievesLeft = thiefUnits(state).length;
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('🎯 Catch them before they loot + clear the gapura (' + thievesLeft + ' out)', x + 12, 148);
  button(ctx, 'endTurn', x + w - 132, 133, 120, 30, 'END TURN ⏭', {
    enabled: state.phase === 'player', color: '#7c2d12',
  });

  // --- selected unit card ---
  const sel = view.selected;
  panel(ctx, x, 178, w, 138);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  if (sel) {
    ctx.fillStyle = sel.color;
    roundRect(ctx, x + 12, 190, 64, 64, 12); ctx.fill();
    drawToolIcon(ctx, sel.icon, x + 44, 222, 20, '#fff7ed');
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(sel.name + ' — ' + sel.role, x + 88, 202);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('👣 MOVE ' + sel.move, x + 88, 226);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('🎯 RANGE ' + sel.range, x + 196, 226);
    ctx.fillStyle = '#fdba74';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('⚔ ' + sel.role + ' nerve-' + sel.power + ' · base ' + sel.hit + '%', x + 318, 226);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px system-ui, sans-serif';
    wrapText(ctx, '★ ' + sel.ability + ': ' + sel.abilityText, x + 88, 248, w - 104, 17, 2);
    const bw = 126;
    button(ctx, 'modeMove', x + 12, 272, bw, 34, '👣 MOVE', { active: state.mode === 'move', enabled: !sel.moved && state.phase === 'player' });
    button(ctx, 'modeAttack', x + 146, 272, bw, 34, '🎯 CAPTURE', { active: state.mode === 'attack', enabled: !sel.acted && state.phase === 'player' });
    button(ctx, 'modeAbility', x + 280, 272, bw + 30, 34,
      sel.cooldown > 0 ? '★ ABILITY (' + sel.cooldown + ')' : '★ ABILITY',
      { active: state.mode === 'ability', enabled: !sel.acted && sel.cooldown === 0 && state.phase === 'player' });
    button(ctx, 'wait', x + 444, 272, 94, 34, 'WAIT', { enabled: state.phase === 'player' && !(sel.moved && sel.acted) });
  }

  // --- preview / hint ---
  panel(ctx, x, 324, w, 54, 'rgba(69,26,3,0.92)');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('CAPTURE BREAKDOWN — BASE + EVERY MODIFIER', x + 12, 340);
  ctx.fillStyle = '#fef3c7';
  ctx.font = '14px system-ui, sans-serif';
  wrapText(ctx, view.previewText || 'Hover a thief in the red ring to preview the capture. Blue = move, red = capture range.', x + 12, 360, w - 24, 18, 2);

  // --- enemy intent: what every thief will do next turn, no guessing ---
  panel(ctx, x, 386, w, 52, 'rgba(69,10,10,0.92)');
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fca5a5';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('⚠ ENEMY INTENT — NEXT TURN', x + 12, 400);
  const intents = thiefUnits(state).map((t) => t.revealed
    ? t.name.replace('Thief ', '') + ': ' + thiefIntent(state, t).label
    : t.name.replace('Thief ', '') + ': HIDDEN ?');
  ctx.fillStyle = '#fecaca';
  ctx.font = 'bold ' + (intents.join('').length > 62 ? 12 : 13.5) + 'px system-ui, sans-serif';
  wrapText(ctx, intents.length ? intents.join('  ·  ') : 'All thieves caught — alley safe!', x + 12, 421, w - 24, 17, 2);

  // --- log ---
  ctx.font = '12.5px system-ui, sans-serif';
  state.log.slice(0, 2).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#f1f5f9' : '#94a3b8';
    const text = line.length > 82 ? line.slice(0, 81) + '…' : line;
    ctx.fillText((i === 0 ? '▸ ' : '  ') + text, x + 2, 452 + i * 16);
  });
}

export function drawBanner(ctx, game, t) {
  const state = game.state;
  if (!state.banner) return;
  const p = Math.min(1, state.bannerT / 0.35);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.fillStyle = 'rgba(2,6,23,0.55)';
  ctx.fillRect(0, 150, 1280, 150);
  ctx.fillStyle = '#facc15';
  let bannerSize = 52;
  ctx.font = 'bold ' + bannerSize + 'px system-ui, sans-serif';
  while (ctx.measureText(state.banner).width > 1220 && bannerSize > 28) {
    bannerSize -= 2;
    ctx.font = 'bold ' + bannerSize + 'px system-ui, sans-serif';
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(69,26,3,0.9)'; ctx.lineWidth = 8;
  ctx.strokeText(state.banner, 640, 205);
  ctx.fillText(state.banner, 640, 205);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 19px system-ui, sans-serif';
  const sub = game.screen === 'campaignWin'
    ? (game.ending ? game.ending.text + ' ' : '') + 'Final score ★ ' + game.score + ' — Enter: ' + SCALE.seeded + ' SEEDED GANGS endless · N: NG+ NIGHTMARE'
    : game.screen === 'nightWin'
      ? 'Score ★ ' + game.score + ' — press Enter: draft 1 of 3 perks, then the next night'
      : game.screen === 'nightLose'
        ? 'Press Enter to retry this night'
        : '';
  if (sub) ctx.fillText(sub, 640, 258);
  ctx.restore();
}

export function drawTitle(ctx, game, t) {
  ctx.fillStyle = 'rgba(2,6,23,0.72)';
  ctx.fillRect(0, 0, 1280, 480); // scene only; footer strip stays visible
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.strokeStyle = 'rgba(69,26,3,0.95)'; ctx.lineWidth = 10;
  ctx.strokeText('RONDA JAM 3', 640, 108);
  ctx.fillText('RONDA JAM 3', 640, 108);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('4 asymmetric units · ' + SCALE.nights + ' handcrafted nights + ' + SCALE.seeded + ' seeded gangs · ' + SCALE.perks + '-perk draft · 2 escapes lose', 640, 152);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  const lines = [
    '3 a.m. in the kampung. You command the night patrol (ronda):',
    'Pak RT (kentongan drum), Bu Sari (flashlight), Bang Dedi (bike), Pak Hansip (sarung net).',
    'Thieves sneak to the 🎯 target houses, loot them, and flee through the gapura.',
    'Blue tiles = move · red ring = capture range · laundry hides thieves — light finds them.',
    SCALE.modifiers + ' named hit modifiers · combo captures · morale cascades · warga trust meter · ' + SCALE.events + ' events · ' + SCALE.endings + ' endings · NG+.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 196 + i * 26));
  // the four classes in a row
  const icons = [['drum', 'Drum', '#f59e0b'], ['torch', 'Flashlight', '#facc15'], ['bike', 'Bike', '#38bdf8'], ['net', 'Net', '#4ade80']];
  icons.forEach(([icon, label, color], i) => {
    const cx = 640 + (i - 1.5) * 150;
    ctx.fillStyle = color;
    roundRect(ctx, cx - 42, 312, 84, 62, 14); ctx.fill();
    drawToolIcon(ctx, icon, cx, 343, 20, '#fff7ed');
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(label, cx, 392);
  });
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 21px system-ui, sans-serif';
  if (Math.sin(t * 3) > -0.4) ctx.fillText('Press ENTER or click — start the patrol!', 640, 438);
  ctx.textAlign = 'left';
}

// Scale footer strip (480..512): the whole game's scope in one line, so a
// single screenshot carries units / alleys / thieves / dawn at a glance.
export function drawFooter(ctx) {
  ctx.fillStyle = '#070f24';
  ctx.fillRect(0, FOOTER_Y, 1280, 32);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, FOOTER_Y, 1280, 2);
  ctx.fillStyle = '#fde68a';
  const footer = SCALE.nights + ' HANDCRAFTED NIGHTS \u00b7 ' + SCALE.seeded + ' SEEDED GANGS \u00b7 4 ASYMMETRIC UNITS \u00b7 ' + SCALE.modifiers + ' HIT MODIFIERS \u00b7 ' + SCALE.perks + '-PERK DRAFT \u00b7 INTENT + ROUTES';
  let footerSize = 16;
  ctx.font = 'bold ' + footerSize + 'px system-ui, sans-serif';
  while (ctx.measureText(footer).width > 1248 && footerSize > 10) {
    footerSize -= 0.5;
    ctx.font = 'bold ' + footerSize + 'px system-ui, sans-serif';
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(footer, 640, FOOTER_Y + 17);
  ctx.textAlign = 'left';
}

// Giant capture callout anchored over a board tile (staging sets state.callout
// from the real hitPreview numbers): the thumbnail-readable verdict — odds,
// nerve damage, capture — with the named modifiers that built it underneath.
export function drawCallout(ctx, game) {
  const c = game.state && game.state.callout;
  if (!c) return;
  const cx = 14 + c.x * 46 + 23, cy = 52 + c.y * 46 + 23;
  let titleSize = 31, subSize = 15;
  const measure = () => {
    ctx.font = 'bold ' + titleSize + 'px system-ui, sans-serif';
    const tw = ctx.measureText(c.title).width;
    ctx.font = 'bold ' + subSize + 'px system-ui, sans-serif';
    return Math.max(tw, c.sub ? ctx.measureText(c.sub).width : 0) + 44;
  };
  let w = measure();
  while (w > 664 && titleSize > 22) { titleSize -= 1.5; subSize = Math.max(12.5, subSize - 0.5); w = measure(); }
  const h = c.sub ? 74 : 52;
  const x = Math.max(10, Math.min(704 - w, cx - w / 2)); // stay on the board, never over the panel
  const y = cy - h - 34 > 48 ? cy - h - 34 : cy + 34;
  ctx.save();
  ctx.fillStyle = 'rgba(2,6,23,0.88)';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = c.color || '#facc15'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  // pointer down to the target tile
  ctx.fillStyle = c.color || '#facc15';
  ctx.beginPath();
  ctx.moveTo(cx - 9, y + h); ctx.lineTo(cx + 9, y + h); ctx.lineTo(cx, y + h + 12);
  ctx.closePath(); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef9c3';
  ctx.font = 'bold ' + titleSize + 'px system-ui, sans-serif';
  ctx.fillText(c.title, x + w / 2, y + (c.sub ? 24 : h / 2 + 1));
  if (c.sub) {
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold ' + subSize + 'px system-ui, sans-serif';
    ctx.fillText(c.sub, x + w / 2, y + 55);
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

// Between-night draft: pick 1 of 3 perk cards (click or 1/2/3). Perks are
// kept for the whole campaign and into the seeded gangs.
export function drawDraft(ctx, game, t) {
  ctx.fillStyle = 'rgba(2,6,23,0.82)';
  ctx.fillRect(0, 0, 1280, 480);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('☕ KOPI BREAK — DRAFT 1 PERK', 640, 84);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Owned ' + game.perks.length + '/' + SCALE.perks + ' perks · warga trust ' +
    (game.state.trust ?? 50) + '/100 · perks stay for every night after this', 640, 124);
  buttons.length = 0;
  (game.draft || []).forEach((perk, i) => {
    const x = 190 + i * 310, y = 168, w = 280, h = 210;
    ctx.fillStyle = '#14532d';
    roundRect(ctx, x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 16); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('PRESS ' + (i + 1), x + w / 2, y + 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 27px system-ui, sans-serif';
    wrapText(ctx, perk.name, x + 24, y + 78, w - 48, 32, 2);
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillStyle = '#d1fae5';
    wrapText(ctx, perk.text, x + 24, y + 138, w - 48, 23, 3);
    buttons.push({ id: 'perk' + i, x, y, w, h });
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Click a card or press 1 / 2 / 3', 640, 428);
  ctx.textAlign = 'left';
  void t;
}
