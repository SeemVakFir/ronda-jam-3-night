// Thief AI for Ronda Jam 3: sneak to the target house, loot it for a turn,
// then flee to the gapura. Alarms, bells, nets and panic all bend the route.
import { findRoute, adjacentTiles, gateTiles, manhattan, unitAt } from './pathfinding.js';
import { logMsg, addFloater, refreshReveal } from './state.js';

// Plan one thief's whole turn as a list of steps the animator plays back:
// {type:'move', path} | {type:'loot'} | {type:'escape'} | {type:'wait', why}
export function planThiefTurn(state, thief) {
  if (thief.immobilized > 0) {
    thief.immobilized -= 1;
    return [{ type: 'wait', why: thief.name + ' is tangled in the sarung net!' }];
  }
  const budget = Math.max(1, thief.move - (thief.slow > 0 ? 2 : 0));
  if (thief.slow > 0) thief.slow -= 1;

  if (thief.phase === 'looting') {
    thief.hasLoot = true;
    thief.phase = 'flee';
    return [{ type: 'loot' }, ...fleeSteps(state, thief, budget)];
  }
  if (thief.phase === 'flee') return fleeSteps(state, thief, budget);

  if (thief.distractedTo) {
    const bait = thief.distractedTo;
    thief.distractedTo = null;
    const route = findRoute(state, thief, adjacentTiles(state, bait.x, bait.y));
    if (route && route.length) {
      return [{ type: 'move', path: route.slice(0, budget), note: thief.name + ' follows the bike bell...' }];
    }
  }

  const target = state.targets[thief.target];
  const spots = adjacentTiles(state, target.x, target.y);
  if (spots.some((s) => s.x === thief.x && s.y === thief.y)) {
    thief.phase = 'looting';
    return [{ type: 'wait', why: thief.name + ' is prying open ' + target.label + '...' }];
  }
  const route = findRoute(state, thief, spots);
  if (!route || !route.length) return [{ type: 'wait', why: thief.name + ' hesitates in the dark.' }];
  const path = route.slice(0, budget);
  const steps = [{ type: 'move', path }];
  const end = path[path.length - 1];
  if (spots.some((s) => s.x === end.x && s.y === end.y)) thief.phase = 'looting';
  return steps;
}

function fleeSteps(state, thief, budget) {
  const gates = gateTiles(state);
  if (gates.some((g) => g.x === thief.x && g.y === thief.y)) return [{ type: 'escape' }];
  const route = findRoute(state, thief, gates);
  if (!route || !route.length) return [{ type: 'wait', why: thief.name + ' is cornered!' }];
  const path = route.slice(0, budget);
  const steps = [{ type: 'move', path }];
  const end = path[path.length - 1];
  if (gates.some((g) => g.x === end.x && g.y === end.y)) steps.push({ type: 'escape' });
  return steps;
}

// Applied when a thief finishes moving: shoving past a ronda costs that
// ronda its next move, and laundry lines swallow him again.
export function afterThiefMove(state, thief) {
  for (const u of state.units) {
    if (u.side === 'ronda' && u.alive && manhattan(u, thief) === 0) {
      u.bumped = true;
      logMsg(state, thief.name + ' shoves past ' + u.name + ' — bumped!');
      addFloater(state, u.x, u.y, 'BUMPED!', '#fda4af');
    }
  }
  refreshReveal(state);
}

export function applyLoot(state, thief) {
  state.trust = Math.max(0, (state.trust ?? 50) - 4); // warga trust drops
  const target = state.targets[thief.target];
  logMsg(state, thief.name + ' grabbed the ' + thief.lootName + ' from ' + target.label + '! Stop him!');
  addFloater(state, thief.x, thief.y - 0.6, 'LOOT: ' + thief.lootName + '!', '#fbbf24');
}

export function applyEscape(state, thief) {
  thief.alive = false;
  state.escaped += 1;
  state.trust = Math.max(0, (state.trust ?? 50) - 15); // warga trust drops hard
  logMsg(state, thief.name + ' slipped through the gapura' + (thief.hasLoot ? ' with the ' + thief.lootName : '') + '!');
  addFloater(state, thief.x, thief.y, 'ESCAPED!', '#f87171');
}

export { unitAt };

// Enemy intent, read straight off the AI state — what each thief will do on
// his turn, in one label. The HUD intent panel and the board pills both use
// this, so the preview can never disagree with planThiefTurn.
export function thiefIntent(state, thief) {
  const panicAt = thief.trait === 'panicAt2' ? 2 : 1;
  if (thief.immobilized > 0) return { label: 'NETTED', detail: 'cannot move', color: '#4ade80' };
  if (thief.phase === 'flee') {
    return thief.nerve <= panicAt
      ? { label: 'PANIC \u2192 GAPURA', detail: 'bolting for the gate', color: '#f87171' }
      : { label: 'FLEE \u2192 GAPURA', detail: 'running for the gate', color: '#fb923c' };
  }
  if (thief.phase === 'looting') return { label: 'LOOTING', detail: 'grabbing the ' + thief.lootName, color: '#facc15' };
  if (thief.distractedTo) return { label: 'BAITED \u2192 BELL', detail: 'following the bike bell', color: '#7dd3fc' };
  const target = state.targets[thief.target];
  return { label: 'SNEAK \u2192 TARGET', detail: 'heading for ' + target.label, color: '#fbbf24' };
}

// The exact route a revealed thief will walk next turn (his move budget of
// tiles), for the dashed intent path on the board.
export function intentRoute(state, thief) {
  if (thief.immobilized > 0) return [];
  const budget = Math.max(1, thief.move - (thief.slow > 0 ? 2 : 0));
  let goals;
  if (thief.phase === 'flee' || thief.phase === 'looting') goals = gateTiles(state);
  else if (thief.distractedTo) goals = adjacentTiles(state, thief.distractedTo.x, thief.distractedTo.y);
  else { const t = state.targets[thief.target]; goals = adjacentTiles(state, t.x, t.y); }
  const route = findRoute(state, thief, goals);
  return route ? route.slice(0, budget) : [];
}
