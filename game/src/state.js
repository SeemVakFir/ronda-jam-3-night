// Game state for Ronda Jam 3: building a night, turn order, reveal rules, win/lose.
import { NIGHTS, RONDA_TEMPLATES, MAX_ROUNDS, MODIFIER_INFO, EVENT_INFO } from './config.js';
import { manhattan, terrainAt } from './pathfinding.js';
import { generateNight } from './systems.js';

let uid = 1;

export function createGame() {
  return {
    screen: 'title', // title | play | nightWin | nightLose | campaignWin
    nightIndex: 0,
    score: 0,
    totalEscaped: 0, // across won nights, for the graded campaign ending
    ending: null,
    perks: [], // 12-perk draft picks, kept across the campaign + seeded gangs
    trust: 50, // warga trust 0..100: captures raise it, loot/escapes drop it
    seedIndex: 0, // current seeded gang (1..365) once endless starts
    draft: null, // 3 perk cards on offer between nights
    ngPlus: false, // New Game+ nightmare: thieves nerve +2, move +1 (cap 5)
    muted: false,
    state: null,
  };
}

export function startNight(game, nightIndex, defOverride = null) {
  const def = defOverride || NIGHTS[nightIndex];
  const perks = game.perks || [];
  const units = [];
  RONDA_TEMPLATES.forEach((t, i) => {
    units.push({
      uid: uid++, side: 'ronda', template: t, id: t.id, name: t.name, role: t.role,
      icon: t.icon, color: t.color, dark: t.dark,
      x: def.starts[i][0], y: def.starts[i][1], px: 0, py: 0,
      move: t.move + (perks.includes('sepatu-lari') ? (t.id === 'sepeda' ? 2 : 1) : 0),
      range: t.range + (perks.includes('senter-led') && t.id === 'senter' ? 1 : 0),
      power: t.power, hit: t.hit + (perks.includes('kopi-keras') ? 5 : 0),
      attackName: t.attackName, ability: t.ability, abilityText: t.abilityText,
      face: { x: 1, y: 0 }, moved: false, acted: false, cooldown: 0, bumped: false, alive: true,
    });
  });
  def.thieves.forEach((t) => {
    units.push({
      uid: uid++, side: 'maling', name: t.name, role: 'Thief', icon: 'thief',
      lootIcon: t.lootIcon, color: '#ef4444', dark: '#450a0a',
      x: t.x, y: t.y, px: 0, py: 0,
      move: game.ngPlus ? Math.min(5, t.move + 1) : t.move, range: 1, power: 0, hit: 0,
      nerve: t.nerve + (game.ngPlus ? 2 : 0), maxNerve: t.nerve + (game.ngPlus ? 2 : 0),
      target: t.target, trait: t.trait,
      phase: 'toTarget', hasLoot: false, lootName: def.targets[t.target].loot,
      hidden: !!t.hidden && !perks.includes('peta-gang'), revealed: !t.hidden || perks.includes('peta-gang'), exposed: perks.includes('peta-gang'), marked: false,
      slow: 0, immobilized: 0, distractedTo: null, face: { x: -1, y: 0 }, alive: true,
    });
  });
  const state = {
    def, map: def.map, targets: def.targets, units,
    round: 1, phase: 'player', selectedId: units[0].uid, mode: 'move',
    hover: null, cursor: { x: units[0].x, y: units[0].y },
    captured: 0, escaped: 0, log: [], floaters: [], effects: [],
    banner: null, bannerT: 0, shake: 0, clockMin: 3 * 60,
    modifier: def.modifier || null, eventFired: false, ended: false,
    perks: [...perks], trust: game.trust ?? 50, combo: 0, comboBest: 0,
  };
  game.state = state;
  game.nightIndex = nightIndex;
  game.screen = 'play';
  logMsg(state, def.intro);
  if (state.modifier) logMsg(state, '⚠ ' + MODIFIER_INFO[state.modifier].label + ' — ' + MODIFIER_INFO[state.modifier].text);
  if (game.ngPlus) logMsg(state, 'NG+ NIGHTMARE — every thief nerve +2, move +1.');
  if (perks.length) logMsg(state, 'Perks active: ' + perks.length + ' drafted. Warga trust ' + state.trust + '/100.');
  logMsg(state, 'Click a ronda, blue tiles = move, red ring = capture range.');
  refreshReveal(state);
  return state;
}

// Endless: the 365 seeded gangs after the campaign (same seed = same gang).
export function startSeeded(game, seed) {
  game.seedIndex = ((seed - 1) % 365) + 1;
  return startNight(game, game.nightIndex, generateNight(game.seedIndex));
}

export function logMsg(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 5);
}

export function addFloater(state, x, y, text, color = '#fde68a') {
  state.floaters.push({ x, y, text, color, t: 0 });
}

export const rondaUnits = (state) => state.units.filter((u) => u.side === 'ronda' && u.alive);
export const thiefUnits = (state) => state.units.filter((u) => u.side === 'maling' && u.alive);
export const selectedUnit = (state) => state.units.find((u) => u.uid === state.selectedId) || null;

// Turn order strip: the whole ronda acts, then every thief. Done units dim out.
export function turnOrder(state) {
  return [...rondaUnits(state), ...thiefUnits(state)];
}

export function clockText(state) {
  const m = state.clockMin;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return hh + ':' + mm;
}

// A thief hiding in laundry lines is only targetable once light finds him:
// Bu Sari's flashlight radius, a street lamp, the kentongan alarm, or a mark.
export function refreshReveal(state) {
  const senter = state.units.find((u) => u.id === 'senter');
  const torchR = (state.modifier === 'rain' ? 2 : 3) + (state.perks?.includes('senter-led') ? 1 : 0); // rain shrinks the beam
  const lampsOn = state.modifier !== 'blackout';
  for (const thief of thiefUnits(state)) {
    if (thief.marked || thief.exposed) { thief.revealed = true; continue; }
    const lampR = state.perks?.includes('pos-terang') ? 3 : 2;
    const nearLamp = lampsOn && lampTiles(state).some((l) => manhattan(l, thief) <= lampR);
    const inTorch = senter && manhattan(senter, thief) <= torchR;
    const nearPost = state.modifier === 'wargaAwake' &&
      postTiles(state).some((p) => manhattan(p, thief) <= 2);
    if (thief.trait === 'shadow') {
      // Shadow stays hidden anywhere — only light (or the warga) finds him.
      thief.revealed = !!(nearLamp || inTorch || nearPost);
      continue;
    }
    if (!thief.hidden) { thief.revealed = true; continue; }
    const onLaundry = terrainAt(state, thief.x, thief.y) === 'J';
    const moonlit = state.modifier === 'fullMoon';
    thief.revealed = !onLaundry || nearLamp || inTorch || moonlit || nearPost;
  }
}

export function postTiles(state) {
  const tiles = [];
  state.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'P') tiles.push({ x, y }); }));
  return tiles;
}

let lampCache = null;
export function lampTiles(state) {
  if (lampCache && lampCache.map === state.map) return lampCache.tiles;
  const tiles = [];
  state.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'L') tiles.push({ x, y }); }));
  lampCache = { map: state.map, tiles };
  return tiles;
}

export function beginPlayerRound(state) {
  state.combo = 0; // combo chain counts captures inside one round
  state.round += 1;
  state.clockMin += 7;
  state.phase = 'player';
  for (const u of rondaUnits(state)) {
    u.moved = u.bumped; // kesenggol: a thief shoved past, lose this move
    u.bumped = false;
    u.acted = false;
    if (u.cooldown > 0) u.cooldown -= 1;
  }
  fireScriptedEvent(state);
  const first = rondaUnits(state).find((u) => !u.moved || !u.acted);
  if (first) state.selectedId = first.uid;
  state.mode = 'move';
  refreshReveal(state);
  logMsg(state, 'Round ' + state.round + ' — ' + clockText(state) + '. Patrol turn!');
}

// One scripted event per late night, fired once at its round: a dog, the
// warga, kopi, or a wall of flashlights. Always visible in log + banner.
function fireScriptedEvent(state) {
  const ev = state.def.event;
  if (!ev || state.eventFired || state.round < ev.round) return;
  state.eventFired = true;
  const thieves = thiefUnits(state);
  if (ev.type === 'dog') {
    for (const t of thieves) { t.hidden = false; t.exposed = true; t.revealed = true; }
    state.banner = '🐕 THE DOG BARKS — ALL THIEVES REVEALED!';
  } else if (ev.type === 'wargaSlow') {
    for (const t of thieves) if (t.trait !== 'heavy') t.slow = Math.max(t.slow, 2);
    state.banner = '🍳 IBU-IBU BANGUN — ALL THIEVES SLOWED!';
  } else if (ev.type === 'kopi') {
    for (const u of rondaUnits(state)) u.cooldown = 0;
    state.banner = '☕ KOPI TUBRUK — COOLDOWNS RESET!';
  } else if (ev.type === 'markAll') {
    for (const t of thieves) { t.hidden = false; t.exposed = true; t.marked = true; t.revealed = true; }
    state.banner = '🔦 WARGA FLASHLIGHTS — ALL THIEVES MARKED!';
  }
  state.bannerT = 0;
  logMsg(state, '★ EVENT: ' + EVENT_INFO[ev.type]);
  for (const t of thieves) addFloater(state, t.x, t.y - 0.6, '!', '#fde047');
  refreshReveal(state);
}

export function checkNightEnd(game) {
  const state = game.state;
  if (state.ended) return true; // counted once — no double bonus/escapes
  const total = state.def.thieves.length;
  game.trust = state.trust;
  if (state.escaped >= 2) {
    state.ended = true;
    game.screen = 'nightLose';
    state.banner = 'TWO THIEVES ESCAPED!';
    return true;
  }
  if (state.captured + state.escaped >= total) {
    state.ended = true;
    const bonus = Math.max(0, (MAX_ROUNDS - state.round) * 40);
    game.score += bonus + (state.escaped === 0 ? 250 : 0);
    game.totalEscaped += state.escaped;
    if (state.def.seeded) {
      game.screen = 'nightWin';
      state.banner = 'SEEDED GANG #' + state.def.seeded + ' CLEARED!';
    } else if (game.nightIndex >= NIGHTS.length - 1) {
      game.screen = 'campaignWin';
      game.ending = game.totalEscaped === 0
        ? { tier: 'LEGEND OF THE GANG', text: 'Zero escapes in ' + NIGHTS.length + ' nights. The kampung sleeps safe.' }
        : game.totalEscaped <= 2
          ? { tier: 'ALLEY SAFE', text: game.totalEscaped + ' thief slipped away, but the gang is safe.' }
          : { tier: 'PYRRHIC DAWN', text: game.totalEscaped + ' escapes — the ronda held, barely.' };
      state.banner = 'NIGHT ' + NIGHTS.length + '/' + NIGHTS.length + ' CLEARED — ' + game.ending.tier + '!';
    } else {
      game.screen = 'nightWin';
      state.banner = state.escaped === 0 ? 'ALL THIEVES CAUGHT!' : 'ALLEY SAFE (1 escaped)';
    }
    return true;
  }
  if (state.round > MAX_ROUNDS) {
    state.ended = true;
    game.screen = 'nightLose';
    state.banner = 'DAWN! Thieves vanish in morning light.';
    return true;
  }
  return false;
}
