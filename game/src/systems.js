// Deep systems for Ronda Jam 3: 365 seeded procedural gangs (endless after
// the 7-night campaign), a 12-perk between-night draft, and the constants
// behind combo captures, morale cascades and the warga trust meter.
// Everything here is deterministic and DOM-free so it can be verified
// headless: generateNight(seed) always builds the same gang, and every
// generated gang passes validateNight (starts, spawns, targets and gates
// all connected) before it is handed to the game.
import { COLS, ROWS } from './config.js';

export const SEEDED_GANGS = 365;

// mulberry32: tiny deterministic PRNG, same seed = same gang, every run.
export function seededRng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GANG_NAMES = [
  'Melati', 'Kenanga', 'Cempaka', 'Flamboyan', 'Kamboja', 'Kenari', 'Anggrek',
  'Dahlia', 'Mawar', 'Teratai', 'Sakura', 'Bougenville', 'Kamboja Putih',
  'Pandan', 'Sirih', 'Kemuning', 'Tanjung', 'Cendana', 'Jati', 'Mahoni',
  'Beringin', 'Asam', 'Mangga', 'Rambutan',
];
const TARGET_POOL = [
  { label: 'Bu Haji House', loot: 'gas canister' },
  { label: 'Coffee Stall', loot: 'cigarettes + coffee' },
  { label: 'Girls Boarding House', loot: 'laundry jeans' },
  { label: 'Village Chief House', loot: 'rooster' },
  { label: 'Motorbike Workshop', loot: 'motorbike battery' },
  { label: '3 A.M. Boarding House', loot: 'good sandals' },
  { label: 'Madura Stall', loot: 'shop cash' },
  { label: 'Mini Market', loot: 'the whole fridge' },
  { label: 'Goat Pen', loot: 'prize goat' },
  { label: 'Phone Counter', loot: 'display phones' },
  { label: 'Rice Warehouse', loot: 'rice sacks' },
  { label: 'Mosque Charity Box', loot: 'charity cash' },
];
// The same 10 thief types as the campaign, with their real traits.
const THIEF_TYPES = [
  { name: 'Thief Gas', lootIcon: 'gas', nerve: 5, move: 3 },
  { name: 'Thief Laundry', lootIcon: 'shirt', nerve: 4, move: 3, hidden: true },
  { name: 'Thief Chicken', lootIcon: 'chicken', nerve: 5, move: 3 },
  { name: 'Thief Battery', lootIcon: 'battery', nerve: 5, move: 3 },
  { name: 'Thief Sandals', lootIcon: 'sandal', nerve: 4, move: 4, hidden: true },
  { name: 'Thief Cash', lootIcon: 'cash', nerve: 5, move: 4 },
  { name: 'Thief Fridge', lootIcon: 'fridge', nerve: 8, move: 2, trait: 'heavy' },
  { name: 'Thief Shadow', lootIcon: 'shadow', nerve: 4, move: 4, hidden: true, trait: 'shadow' },
  { name: 'Thief Goat', lootIcon: 'goat', nerve: 5, move: 4, trait: 'panicAt2' },
  { name: 'Thief Phone', lootIcon: 'phone', nerve: 4, move: 5, trait: 'bellDeaf' },
];
const MODIFIER_CYCLE = [null, 'rain', 'blackout', 'fullMoon', 'wargaAwake'];
const EVENT_CYCLE = ['dog', 'wargaSlow', 'kopi', 'markAll'];

function reachable(map, from) {
  const seen = new Set([from.x + ',' + from.y]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      if (map[ny][nx] === '#' || seen.has(nx + ',' + ny)) continue;
      seen.add(nx + ',' + ny);
      queue.push({ x: nx, y: ny });
    }
  }
  return seen;
}

// A gang is only fair if every start, spawn, loot spot and gate connects.
export function validateNight(def) {
  const reach = reachable(def.map, { x: def.starts[0][0], y: def.starts[0][1] });
  const ok = (x, y) => reach.has(x + ',' + y);
  if (!def.starts.every(([x, y]) => ok(x, y))) return false;
  if (!def.thieves.every((t) => ok(t.x, t.y))) return false;
  const gates = [];
  def.map.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'G') gates.push({ x, y }); }));
  if (!gates.length || !gates.every((g) => ok(g.x, g.y))) return false;
  return def.targets.every((tg) =>
    [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => ok(tg.x + dx, tg.y + dy)));
}

function buildGang(seed, attempt) {
  const rng = seededRng(seed * 1000 + attempt);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  // Start open, scatter house blocks, then carve the patrol spine (row 3)
  // and the gate column so the gang always reads as alleys between houses.
  const grid = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => (rng() < 0.30 ? '#' : '.')));
  for (let x = 0; x < COLS; x++) grid[3][x] = '.';
  for (let y = 0; y < ROWS; y++) grid[y][13] = '.';
  grid[0][14] = 'G'; grid[ROWS - 1][14] = 'G';
  grid[0][13] = '.'; grid[ROWS - 1][13] = '.';
  const starts = [[2, 3], [3, 3], [1, 3], [1, 4]];
  for (const [x, y] of starts) grid[y][x] = '.';
  grid[3][2] = 'P';
  // Carve L-paths from any stranded open tile back to the spine.
  for (let guard = 0; guard < 40; guard++) {
    const mapNow = grid.map((r) => r.join(''));
    const reach = reachable(mapNow, { x: 2, y: 3 });
    let stranded = null;
    for (let y = 0; y < ROWS && !stranded; y++) {
      for (let x = 0; x < COLS; x++) {
        if (grid[y][x] !== '#' && !reach.has(x + ',' + y)) { stranded = { x, y }; break; }
      }
    }
    if (!stranded) break;
    let { x, y } = stranded;
    while (y !== 3) { grid[y][x] = '.'; y += y < 3 ? 1 : -1; }
    grid[3][x] = '.';
  }
  // Terrain flavour on open tiles, away from starts and gates.
  const open = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (grid[y][x] === '.' && x > 3 && x < 13) open.push({ x, y });
  }
  const sprinkle = (ch, n) => {
    for (let i = 0; i < n && open.length; i++) {
      const t = open.splice(Math.floor(rng() * open.length), 1)[0];
      grid[t.y][t.x] = ch;
    }
  };
  sprinkle('J', 4); sprinkle('L', 3); sprinkle('~', 4);
  const map = grid.map((r) => r.join(''));
  // Targets: house tiles with an alley beside them, spread west/mid/east.
  const houses = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (map[y][x] !== '#') continue;
    const beside = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .some(([dx, dy]) => map[y + dy] && map[y + dy][x + dx] && map[y + dy][x + dx] !== '#');
    if (beside) houses.push({ x, y });
  }
  const targets = [];
  const usedTargets = new Set();
  for (const zone of [[0, 5], [5, 10], [10, 15]]) {
    const inZone = houses.filter((h) => h.x >= zone[0] && h.x < zone[1] && !usedTargets.has(h.x + ',' + h.y));
    const spot = inZone.length ? pick(inZone) : pick(houses);
    if (!spot) return null;
    usedTargets.add(spot.x + ',' + spot.y);
    const t = pick(TARGET_POOL);
    targets.push({ x: spot.x, y: spot.y, label: t.label, loot: t.loot });
  }
  // Thieves spawn in the east alleys; count and nerve scale with the seed
  // tier so gang #365 is a real step up from gang #1.
  const tier = Math.floor((seed - 1) / 73); // 0..4
  const count = Math.min(6, 3 + (seed % 3) + (tier >= 3 ? 1 : 0));
  const spawns = [];
  for (let y = 0; y < ROWS; y++) for (let x = 9; x < 14; x++) {
    if (map[y][x] !== '#' && map[y][x] !== 'G') spawns.push({ x, y });
  }
  const thieves = [];
  const usedSpawns = new Set();
  for (let i = 0; i < count; i++) {
    const free = spawns.filter((s) => !usedSpawns.has(s.x + ',' + s.y));
    if (!free.length) return null;
    const spot = pick(free);
    usedSpawns.add(spot.x + ',' + spot.y);
    const type = pick(THIEF_TYPES);
    thieves.push({
      ...type, x: spot.x, y: spot.y,
      nerve: type.nerve + Math.min(2, tier),
      target: Math.floor(rng() * targets.length),
    });
  }
  const gang = GANG_NAMES[(seed - 1) % GANG_NAMES.length];
  const modifier = MODIFIER_CYCLE[seed % MODIFIER_CYCLE.length];
  return {
    seeded: seed,
    paletteIndex: (seed - 1) % 7,
    displayNight: 'SEEDED #' + seed + '/' + SEEDED_GANGS,
    name: 'Seeded Gang #' + seed + ' — Gang ' + gang,
    intro: 'Seeded gang #' + seed + ' of ' + SEEDED_GANGS + ': Gang ' + gang +
      ' at 3 a.m., ' + count + ' thieves tonight. Same seed, same gang — beat it, then the next.',
    modifier: modifier || undefined,
    event: modifier ? { round: 3 + (seed % 2), type: EVENT_CYCLE[seed % EVENT_CYCLE.length] } : undefined,
    map, starts, targets, thieves,
  };
}

// Deterministic: retries with the next attempt salt until the gang validates.
export function generateNight(seed) {
  const s = ((seed - 1) % SEEDED_GANGS) + 1;
  for (let attempt = 0; attempt < 200; attempt++) {
    const def = buildGang(s, attempt);
    if (def && validateNight(def)) return def;
  }
  throw new Error('no valid gang for seed ' + s);
}

// --- 12-perk draft: pick 1 of 3 between nights, kept for the campaign ---
export const PERKS = [
  { id: 'kopi-keras', name: 'Kopi Keras', text: 'Every ronda capture +5% base hit.' },
  { id: 'sepatu-lari', name: 'Sepatu Lari', text: 'Bang Dedi bike move +2, everyone else +1.' },
  { id: 'senter-led', name: 'Senter LED', text: 'Bu Sari range +1, flashlight reveal radius +1.' },
  { id: 'kentongan-besar', name: 'Kentongan Besar', text: 'Kentongan Alarm radius 3 → 4.' },
  { id: 'sarung-dobel', name: 'Sarung Dobel', text: 'Sarung Net nerve -3 instead of -2.' },
  { id: 'warga-sigap', name: 'Warga Sigap', text: 'Patrol-post aura reaches 1 tile around the pos.' },
  { id: 'ronda-kompak', name: 'Ronda Kompak', text: 'Flanking: +10% when another ronda stands beside the thief.' },
  { id: 'kopi-stok', name: 'Kopi Tubruk Stok', text: 'Ability cooldowns 3 → 2 rounds.' },
  { id: 'peta-gang', name: 'Peta Gang', text: 'Every thief starts revealed — you know this alley.' },
  { id: 'obat-nyamuk', name: 'Obat Nyamuk', text: 'Laundry cover only -15 instead of -25.' },
  { id: 'pos-terang', name: 'Pos Terang', text: 'Street lamps light and reveal 3 tiles out.' },
  { id: 'semangat-warga', name: 'Semangat Warga', text: 'Captures score +100 and warga trust gains double.' },
];
export const perkById = (id) => PERKS.find((p) => p.id === id);

// Deterministic draft of 3 un-owned perks for the night just cleared.
export function draftPerks(owned, nightKey) {
  const pool = PERKS.filter((p) => !owned.includes(p.id));
  if (!pool.length) return [];
  const rng = seededRng(9000 + nightKey * 37 + owned.length * 101);
  const shuffled = [...pool].sort(() => rng() - 0.5);
  return shuffled.slice(0, Math.min(3, shuffled.length));
}
