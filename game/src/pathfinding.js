// Grid routing for Ronda Jam 3: Dijkstra move ranges for the ronda,
// BFS routes for thieves heading to a target house or fleeing to the gapura.
import { COLS, ROWS, BLOCKED, terrainCost } from './config.js';

export const key = (x, y) => x + ',' + y;
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function terrainAt(state, x, y) {
  if (!inBounds(x, y)) return '#';
  return state.map[y][x];
}
export function isBlocked(state, x, y) {
  return BLOCKED.has(terrainAt(state, x, y));
}
export function unitAt(state, x, y) {
  return state.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Every tile a unit can reach this turn, with the path and its move cost.
// Puddles cost 2; other units block the way (you cannot squeeze past a neighbour).
export function moveRange(state, unit, budget) {
  const start = key(unit.x, unit.y);
  const best = new Map([[start, { x: unit.x, y: unit.y, cost: 0, path: [] }]]);
  const queue = [{ x: unit.x, y: unit.y, cost: 0, path: [] }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (cur.cost > best.get(key(cur.x, cur.y)).cost) continue;
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inBounds(nx, ny) || isBlocked(state, nx, ny)) continue;
      const occ = unitAt(state, nx, ny);
      if (occ && occ !== unit) continue;
      const cost = cur.cost + terrainCost(terrainAt(state, nx, ny));
      if (cost > budget) continue;
      const k = key(nx, ny);
      if (!best.has(k) || cost < best.get(k).cost) {
        const node = { x: nx, y: ny, cost, path: [...cur.path, { x: nx, y: ny }] };
        best.set(k, node);
        queue.push(node);
      }
    }
  }
  best.delete(start);
  return best;
}

// Shortest route (list of tiles, start excluded) from `from` to any tile in `goals`.
// Thieves slip past people, so units do not block them; houses do.
export function findRoute(state, from, goals) {
  const goalKeys = new Set(goals.map((g) => key(g.x, g.y)));
  if (goalKeys.has(key(from.x, from.y))) return [];
  const seen = new Map([[key(from.x, from.y), null]]);
  const queue = [{ x: from.x, y: from.y }];
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      const k = key(nx, ny);
      if (!inBounds(nx, ny) || seen.has(k) || isBlocked(state, nx, ny)) continue;
      seen.set(k, cur);
      if (goalKeys.has(k)) {
        const path = [];
        let node = { x: nx, y: ny };
        while (node && !(node.x === from.x && node.y === from.y)) {
          path.unshift({ x: node.x, y: node.y });
          node = seen.get(key(node.x, node.y));
        }
        return path;
      }
      queue.push({ x: nx, y: ny });
    }
  }
  return null;
}

// Tiles beside a building: where a thief stands to loot it.
export function adjacentTiles(state, x, y) {
  return DIRS.map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
    .filter((t) => inBounds(t.x, t.y) && !isBlocked(state, t.x, t.y));
}

export function gateTiles(state) {
  const gates = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (state.map[y][x] === 'G') gates.push({ x, y });
  }
  return gates;
}

// Flashlight cone: tiles within range whose angle from the facing is narrow.
export function coneTiles(state, from, dir, range) {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const dx = x - from.x, dy = y - from.y;
    const dist = Math.hypot(dx, dy);
    if (dist === 0 || dist > range + 0.4) continue;
    const dot = (dx * dir.x + dy * dir.y) / (dist * Math.hypot(dir.x, dir.y));
    if (dot > 0.62 && !isBlocked(state, x, y)) tiles.push({ x, y });
  }
  return tiles;
}

export function tilesInRadius(state, from, radius) {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (manhattan(from, { x, y }) <= radius && !isBlocked(state, x, y)) tiles.push({ x, y });
  }
  return tiles;
}
