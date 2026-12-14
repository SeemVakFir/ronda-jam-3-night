// Ronda Jam 3 — turn-based tactics in a kampung alley at 3 a.m.
// Command the ronda (kentongan, senter, sepeda, sarung) against thieves who
// loot the target houses and flee through the gapura. Seven nights, one grid.
import { TILE, BOARD_X, BOARD_Y, COLS, ROWS, tileCenter, TRAIT_INFO } from './config.js';
import { moveRange, coneTiles, tilesInRadius, manhattan, key } from './pathfinding.js';
import {
  createGame, startNight, startSeeded, selectedUnit, rondaUnits, thiefUnits,
  beginPlayerRound, checkNightEnd, logMsg, refreshReveal,
} from './state.js';
import { hitPreview, inCaptureRange, basicAttack, useAbility } from './combat.js';
import { planThiefTurn, afterThiefMove, applyLoot, applyEscape } from './thiefAi.js';
import { drawBoard } from './renderer.js';
import { drawTopBar, drawSidePanel, drawBanner, drawTitle, drawFooter, drawCallout, drawDraft, buttons } from './hud.js';
import { draftPerks } from './systems.js';
import { attachInput } from './input.js';
import { playSound } from './audioSynth.js';
import { stageShot } from './shotStaging.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
const shotParam = new URLSearchParams(location.search).get('shot');

let animQueue = [];
let currentAnim = null;
let activeThiefId = null;

if (shotParam) {
  stageShot(game, Number(shotParam));
} else {
  startNight(game, 0);
  game.screen = 'title';
}

const busy = () => currentAnim !== null || animQueue.length > 0;

function queueMove(unit, path, perTile, onDone) {
  if (!path.length) { if (onDone) onDone(); return; }
  animQueue.push({ kind: 'move', unit, path, i: 0, t: 0, perTile, onDone });
}
function queueDelay(seconds, onDone) {
  animQueue.push({ kind: 'delay', t: 0, seconds, onDone });
}

function updateAnims(dt) {
  if (!currentAnim) currentAnim = animQueue.shift() || null;
  if (!currentAnim) return;
  const anim = currentAnim;
  anim.t += dt;
  if (anim.kind === 'delay') {
    if (anim.t >= anim.seconds) { currentAnim = null; if (anim.onDone) anim.onDone(); }
    return;
  }
  // move: tween tile to tile
  const unit = anim.unit;
  const from = anim.i === 0 ? { x: unit.x, y: unit.y } : anim.path[anim.i - 1];
  const to = anim.path[anim.i];
  const p = Math.min(1, anim.t / anim.perTile);
  const a = tileCenter(from.x, from.y), b = tileCenter(to.x, to.y);
  unit.px = a.px + (b.px - a.px) * p;
  unit.py = a.py + (b.py - a.py) * p - Math.sin(p * Math.PI) * 5;
  unit.face = { x: Math.sign(to.x - from.x) || unit.face.x, y: Math.sign(to.y - from.y) };
  if (p >= 1) {
    unit.x = to.x; unit.y = to.y; unit.px = 0; unit.py = 0;
    anim.i += 1; anim.t = 0;
    if (anim.i >= anim.path.length) {
      currentAnim = null;
      if (anim.onDone) anim.onDone();
    }
  }
}

function computeView() {
  const state = game.state;
  const sel = selectedUnit(state);
  const view = { selected: sel, hover: state.hover, cursor: state.cursor, activeThiefId };
  if (game.screen === 'play' && state.phase === 'player' && sel && !busy()) {
    if (state.mode === 'move' && !sel.moved) view.moveTiles = moveRange(state, sel, sel.move);
    if (!sel.acted) {
      view.attackTargets = thiefUnits(state).filter((t) => t.revealed && inCaptureRange(sel, t));
    }
    if (state.mode === 'ability' && !sel.acted && sel.cooldown === 0) {
      if (sel.id === 'rt') view.abilityTiles = tilesInRadius(state, sel, state.perks?.includes('kentongan-besar') ? 4 : 3);
      else if (sel.id === 'sepeda') view.abilityTiles = tilesInRadius(state, sel, 4);
      else if (sel.id === 'hansip') view.abilityTiles = tilesInRadius(state, sel, 2);
      else if (sel.id === 'senter') {
        const dir = state.hover && (state.hover.x !== sel.x || state.hover.y !== sel.y)
          ? { x: state.hover.x - sel.x, y: state.hover.y - sel.y } : sel.face;
        view.abilityTiles = coneTiles(state, sel, dir, 4);
      }
    }
  }
  view.previewText = previewText(state, sel, view);
  return view;
}

function previewText(state, sel, view) {
  if (state.previewOverride) return state.previewOverride;
  if (state.phase !== 'player') return 'Thieves moving... watch where they run!';
  if (!sel) return '';
  const hoverThief = state.hover
    ? thiefUnits(state).find((t) => t.x === state.hover.x && t.y === state.hover.y)
    : null;
  if (hoverThief && !hoverThief.revealed) {
    return '👣 Footprints in the laundry — a thief hides here. Flashlight cone, lamp light or kentongan reveals him.';
  }
  if (hoverThief && sel && !sel.acted && inCaptureRange(sel, hoverThief)) {
    const p = hitPreview(state, sel, hoverThief, state.mode === 'ability' && sel.id === 'hansip' ? 'net' : 'basic');
    const mods = p.reasons.slice(1).map((r) => r
      .replace('marked by flashlight', 'marked').replace('flanked by ronda', 'flanked')
      .replace('cornered in the gang', 'cornered').replace('carrying loot', 'loot')
      .replace('blackout: lamps off', 'blackout')).join(' · ');
    return sel.attackName + ' → ' + hoverThief.name + ': ' + p.chance + '% CAPTURE · nerve ' +
      hoverThief.nerve + '→' + Math.max(0, hoverThief.nerve - p.power) + ' · base ' + p.reasons[0].match(/base (\d+)%/)[1] + '%' +
      (mods ? ' · ' + mods : ' · clean shot') + '.';
  }
  if (hoverThief) {
    const target = state.targets[hoverThief.target];
    const intent = hoverThief.phase === 'flee'
      ? 'fleeing to the gapura' + (hoverThief.hasLoot ? ' with the ' + hoverThief.lootName : '')
      : hoverThief.phase === 'looting' ? 'looting ' + target.label + ' right now!'
      : 'sneaking toward ' + target.label + ' (' + target.loot + ')';
    return hoverThief.name + ' — nerve ' + hoverThief.nerve + '/' + hoverThief.maxNerve + ', move ' + hoverThief.move + ', ' + intent + '.' +
      (hoverThief.trait ? ' ' + TRAIT_INFO[hoverThief.trait] : '');
  }
  if (state.mode === 'ability') return '★ ' + sel.ability + ': ' + sel.abilityText + (sel.id === 'senter' || sel.id === 'hansip' ? ' Click a tile to aim.' : ' Click ABILITY again / press 3 to fire.');
  if (state.mode === 'attack') return '🎯 Capture mode: click a thief inside the red ring (range ' + sel.range + '). Hover first to preview the odds.';
  if (sel.moved && !sel.acted) return sel.name + ' has moved. Capture with range ' + sel.range + ', use ★ ability, or WAIT.';
  if (!sel.moved && sel.acted) return sel.name + ' has acted. Blue tiles = move ' + sel.move + ' (puddles cost 2).';
  return sel.name + ' ready: blue = move ' + sel.move + ', red ring = capture range ' + sel.range + '. Tab cycles the patrol.';
}

function afterPlayerAction() {
  const state = game.state;
  refreshReveal(state);
  if (checkNightEnd(game)) { state.bannerT = 0; return; }
  const sel = selectedUnit(state);
  if (sel && sel.moved && sel.acted) {
    const next = rondaUnits(state).find((u) => !u.moved || !u.acted);
    if (next) {
      state.selectedId = next.uid;
      state.mode = next.moved ? 'attack' : 'move';
    }
  }
}

function endPlayerTurn() {
  const state = game.state;
  if (state.phase !== 'player' || busy()) return;
  state.phase = 'enemy';
  state.previewOverride = null;
  logMsg(state, '— Thief turn —');
  const thieves = thiefUnits(state);
  let index = 0;
  const nextThief = () => {
    if (checkNightEnd(game)) { game.state.bannerT = 0; activeThiefId = null; return; }
    if (index >= thieves.length) {
      activeThiefId = null;
      beginPlayerRound(state);
      if (checkNightEnd(game)) game.state.bannerT = 0;
      return;
    }
    const thief = thieves[index++];
    if (!thief.alive) { nextThief(); return; }
    activeThiefId = thief.uid;
    const steps = planThiefTurn(state, thief);
    let stepIndex = 0;
    const nextStep = () => {
      if (stepIndex >= steps.length) { queueDelay(0.18, nextThief); return; }
      const step = steps[stepIndex++];
      if (step.type === 'move') {
        if (step.note) logMsg(state, step.note);
        queueMove(thief, step.path, 0.16, () => { afterThiefMove(state, thief); nextStep(); });
      } else if (step.type === 'loot') {
        applyLoot(state, thief);
        playSound(game, 'alarm-warga');
        queueDelay(0.45, nextStep);
      } else if (step.type === 'escape') {
        applyEscape(state, thief);
        playSound(game, 'miss');
        queueDelay(0.45, nextStep);
      } else {
        logMsg(state, step.why);
        queueDelay(0.4, nextStep);
      }
    };
    nextStep();
  };
  queueDelay(0.35, nextThief);
}

function clickTile(tile) {
  const state = game.state;
  if (game.screen !== 'play' || state.phase !== 'player' || busy()) return;
  state.previewOverride = null;
  const sel = selectedUnit(state);
  const clickedRonda = rondaUnits(state).find((u) => u.x === tile.x && u.y === tile.y);
  const clickedThief = thiefUnits(state).find((t) => t.x === tile.x && t.y === tile.y);

  if (state.mode === 'ability' && sel && !sel.acted && sel.cooldown === 0) {
    if (useAbility(game, sel, tile)) { afterPlayerAction(); return; }
    if (sel.id === 'rt' || sel.id === 'sepeda') return; // instant abilities fire on button
  }
  if (clickedThief && sel && !sel.acted && clickedThief.revealed && inCaptureRange(sel, clickedThief)) {
    basicAttack(game, sel, clickedThief);
    afterPlayerAction();
    return;
  }
  if (clickedRonda && clickedRonda !== sel) {
    state.selectedId = clickedRonda.uid;
    state.mode = clickedRonda.moved ? 'attack' : 'move';
    state.cursor = { x: clickedRonda.x, y: clickedRonda.y };
    playSound(game, 'select');
    return;
  }
  if (sel && !sel.moved && state.mode === 'move') {
    const range = moveRange(state, sel, sel.move);
    const node = range.get(key(tile.x, tile.y));
    if (node) {
      sel.moved = true;
      playSound(game, 'move');
      queueMove(sel, node.path, 0.13, () => {
        refreshReveal(state);
        if (!sel.acted) state.mode = 'attack';
        afterPlayerAction();
      });
      return;
    }
  }
  state.cursor = { x: tile.x, y: tile.y };
}

function handleButton(id) {
  const state = game.state;
  const sel = selectedUnit(state);
  if (id === 'endTurn') { endPlayerTurn(); return; }
  if (!sel || busy()) return;
  state.previewOverride = null;
  if (id === 'modeMove') state.mode = 'move';
  else if (id === 'modeAttack') state.mode = 'attack';
  else if (id === 'modeAbility') {
    if (sel.id === 'rt' || sel.id === 'sepeda') {
      if (useAbility(game, sel, { x: sel.x, y: sel.y })) afterPlayerAction();
    } else state.mode = 'ability';
  } else if (id === 'wait') {
    sel.moved = true; sel.acted = true;
    logMsg(state, sel.name + ' waits, watching the gang.');
    afterPlayerAction();
  }
  playSound(game, 'select');
}

function nextAfterWin() {
  if (game.state.def.seeded) startSeeded(game, game.seedIndex + 1);
  else startNight(game, game.nightIndex + 1);
}
function advanceScreen() {
  if (game.screen === 'title') {
    game.score = 0; game.totalEscaped = 0; game.ending = null; game.ngPlus = false;
    game.perks = []; game.trust = 50; game.seedIndex = 0;
    startNight(game, 0);
  } else if (game.screen === 'nightWin') {
    // Between nights: draft 1 of 3 perks, kept for the rest of the run.
    const key = game.state.def.seeded || game.nightIndex + 1;
    game.draft = draftPerks(game.perks, key);
    if (game.draft.length) game.screen = 'draft';
    else nextAfterWin();
  } else if (game.screen === 'nightLose') {
    if (game.state.def.seeded) startSeeded(game, game.seedIndex);
    else startNight(game, game.nightIndex);
  } else if (game.screen === 'campaignWin') {
    // Finale cleared: endless seeded gangs, perks and trust carry over.
    startSeeded(game, 1);
  }
  animQueue = []; currentAnim = null; activeThiefId = null;
}
function pickPerk(i) {
  const perk = (game.draft || [])[i];
  if (!perk) return;
  game.perks.push(perk.id);
  game.draft = null;
  nextAfterWin();
  animQueue = []; currentAnim = null; activeThiefId = null;
}

attachInput(canvas, {
  hover({ px, py }) {
    const state = game.state;
    if (!state) return;
    const tx = Math.floor((px - BOARD_X) / TILE), ty = Math.floor((py - BOARD_Y) / TILE);
    state.hover = tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS ? { x: tx, y: ty } : null;
  },
  click({ px, py }) {
    if (game.screen === 'draft') {
      const hit = buttons.find((b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
      if (hit) pickPerk(Number(hit.id.slice(4)));
      return;
    }
    if (game.screen !== 'play') { advanceScreen(); return; }
    const hit = buttons.find((b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
    if (hit) { handleButton(hit.id); return; }
    const tx = Math.floor((px - BOARD_X) / TILE), ty = Math.floor((py - BOARD_Y) / TILE);
    if (tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS) clickTile({ x: tx, y: ty });
  },
  key(code) {
    const state = game.state;
    if (code === 'KeyM') { game.muted = !game.muted; return; }
    if (game.screen === 'draft') {
      if (code.startsWith('Digit')) pickPerk(Number(code.slice(5)) - 1);
      return;
    }
    if (game.screen !== 'play') {
      if (game.screen === 'campaignWin' && code === 'KeyN') {
        // NG+ nightmare: same seven nights, thieves nerve +2 / move +1.
        game.score = 0; game.totalEscaped = 0; game.ending = null; game.ngPlus = true;
        game.perks = []; game.trust = 50; game.seedIndex = 0;
        startNight(game, 0);
        animQueue = []; currentAnim = null; activeThiefId = null;
        return;
      }
      if (code === 'Enter' || code === 'Space') advanceScreen();
      return;
    }
    if (code === 'KeyR') { if (state.def.seeded) startSeeded(game, game.seedIndex); else startNight(game, game.nightIndex); animQueue = []; currentAnim = null; return; }
    if (busy() || state.phase !== 'player') return;
    const sel = selectedUnit(state);
    if (code === 'Tab') {
      const ronda = rondaUnits(state);
      const i = ronda.findIndex((u) => u.uid === state.selectedId);
      const next = ronda[(i + 1) % ronda.length];
      state.selectedId = next.uid;
      state.mode = next.moved ? 'attack' : 'move';
      state.cursor = { x: next.x, y: next.y };
      playSound(game, 'select');
    } else if (code === 'Space') endPlayerTurn();
    else if (code === 'Digit1') state.mode = 'move';
    else if (code === 'Digit2') state.mode = 'attack';
    else if (code === 'Digit3') handleButton('modeAbility');
    else if (code === 'Enter') clickTile({ ...state.cursor });
    else if (code.startsWith('Arrow')) {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[code];
      state.cursor = {
        x: Math.max(0, Math.min(COLS - 1, state.cursor.x + d[0])),
        y: Math.max(0, Math.min(ROWS - 1, state.cursor.y + d[1])),
      };
      state.hover = { ...state.cursor };
    }
    void sel;
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  const state = game.state;
  updateAnims(dt);
  if (state) {
    state.floaters = state.floaters.filter((f) => (f.t += dt) < 1.5);
    state.effects = state.effects.filter((f) => (f.t += dt) < 0.9);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 14);
    if (state.banner) state.bannerT += dt;
    // scripted-event banners are transient; end screens keep theirs
    if (game.screen === 'play' && state.banner && state.bannerT > 2.4) state.banner = null;
  }
  ctx.fillStyle = '#0a1128';
  ctx.fillRect(0, 0, 1280, 512);
  if (state) {
    const view = computeView();
    drawTopBar(ctx, game);
    drawBoard(ctx, game, view, t);
    drawSidePanel(ctx, game, view);
    if (game.screen === 'title') drawTitle(ctx, game, t);
    else if (game.screen === 'draft') drawDraft(ctx, game, t);
    else { drawBanner(ctx, game, t); drawCallout(ctx, game); }
    drawFooter(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
