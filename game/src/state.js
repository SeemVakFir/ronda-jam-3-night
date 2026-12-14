// Game state for Ronda Jam 3: building a night, turn order, reveal rules, win/lose.
import { NIGHTS, RONDA_TEMPLATES, MAX_ROUNDS } from './config.js';
import { manhattan, terrainAt } from './pathfinding.js';

let uid = 1;

export function createGame() {
  return {
    screen: 'title', // title | play | nightWin | nightLose | campaignWin
    nightIndex: 0,
    score: 0,
    muted: false,
    state: null,
  };
}

export function startNight(game, nightIndex) {
  const def = NIGHTS[nightIndex];
  const units = [];
  RONDA_TEMPLATES.forEach((t, i) => {
    units.push({
      uid: uid++, side: 'ronda', template: t, id: t.id, name: t.name, role: t.role,
      icon: t.icon, color: t.color, dark: t.dark,
      x: def.starts[i][0], y: def.starts[i][1], px: 0, py: 0,
      move: t.move, range: t.range, power: t.power, hit: t.hit,
      attackName: t.attackName, ability: t.ability, abilityText: t.abilityText,
      face: { x: 1, y: 0 }, moved: false, acted: false, cooldown: 0, bumped: false, alive: true,
    });
  });
  def.thieves.forEach((t) => {
    units.push({
      uid: uid++, side: 'maling', name: t.name, role: 'Thief', icon: 'thief',
      lootIcon: t.lootIcon, color: '#ef4444', dark: '#450a0a',
      x: t.x, y: t.y, px: 0, py: 0, move: t.move, range: 1, power: 0, hit: 0,
      nerve: t.nerve, maxNerve: t.nerve, target: t.target,
      phase: 'toTarget', hasLoot: false, lootName: def.targets[t.target].loot,
      hidden: !!t.hidden, revealed: !t.hidden, marked: false,
      slow: 0, immobilized: 0, distractedTo: null, face: { x: -1, y: 0 }, alive: true,
    });
  });
  const state = {
    def, map: def.map, targets: def.targets, units,
    round: 1, phase: 'player', selectedId: units[0].uid, mode: 'move',
    hover: null, cursor: { x: units[0].x, y: units[0].y },
    captured: 0, escaped: 0, log: [], floaters: [], effects: [],
    banner: null, bannerT: 0, shake: 0, clockMin: 3 * 60,
  };
  game.state = state;
  game.nightIndex = nightIndex;
  game.screen = 'play';
  logMsg(state, def.intro);
  logMsg(state, 'Click a ronda, blue tiles = move, red ring = capture range.');
  refreshReveal(state);
  return state;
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
  for (const thief of thiefUnits(state)) {
    if (!thief.hidden || thief.marked) { thief.revealed = true; continue; }
    const nearLamp = lampTiles(state).some((l) => manhattan(l, thief) <= 2);
    const inTorch = senter && manhattan(senter, thief) <= 3;
    const onLaundry = terrainAt(state, thief.x, thief.y) === 'J';
    thief.revealed = !onLaundry || nearLamp || inTorch;
  }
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
  state.round += 1;
  state.clockMin += 7;
  state.phase = 'player';
  for (const u of rondaUnits(state)) {
    u.moved = u.bumped; // kesenggol: a thief shoved past, lose this move
    u.bumped = false;
    u.acted = false;
    if (u.cooldown > 0) u.cooldown -= 1;
  }
  const first = rondaUnits(state).find((u) => !u.moved || !u.acted);
  if (first) state.selectedId = first.uid;
  state.mode = 'move';
  refreshReveal(state);
  logMsg(state, 'Round ' + state.round + ' — ' + clockText(state) + '. Patrol turn!');
}

export function checkNightEnd(game) {
  const state = game.state;
  const total = state.def.thieves.length;
  if (state.escaped >= 2) {
    game.screen = 'nightLose';
    state.banner = 'TWO THIEVES ESCAPED!';
    return true;
  }
  if (state.captured + state.escaped >= total) {
    const bonus = Math.max(0, (MAX_ROUNDS - state.round) * 40);
    game.score += bonus + (state.escaped === 0 ? 250 : 0);
    game.screen = game.nightIndex >= NIGHTS.length - 1 ? 'campaignWin' : 'nightWin';
    state.banner = state.escaped === 0 ? 'ALL THIEVES CAUGHT!' : 'ALLEY SAFE (1 escaped)';
    return true;
  }
  if (state.round > MAX_ROUNDS) {
    game.screen = 'nightLose';
    state.banner = 'DAWN! Thieves vanish in morning light.';
    return true;
  }
  return false;
}
