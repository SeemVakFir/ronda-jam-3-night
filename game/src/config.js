// Ronda Jam 3 — board geometry, the four ronda classes, and three kampung nights.
// Terrain legend: # house, W warung stall, M musholla, K kos rooms (all blocked),
// . alley, ~ puddle (move cost 2), J laundry lines (cover), L street lamp (light),
// P pos ronda hut tile, G gapura gate (thief escape), T tree (blocked).
export const COLS = 15;
export const ROWS = 9;
export const TILE = 46;
export const BOARD_X = 14;
export const BOARD_Y = 52;
export const PANEL_X = 716;
export const MAX_ROUNDS = 12;
export const CANVAS_W = 1280;
export const CANVAS_H = 512; // 480 scene + 32px scale footer strip
export const FOOTER_Y = 480;

export const RONDA_TEMPLATES = [
  { id: 'rt', name: 'Pak RT', role: 'Drum', icon: 'drum', color: '#f59e0b', dark: '#92400e',
    move: 3, range: 1, power: 2, hit: 88, attackName: 'Shout Down',
    ability: 'Kentongan Alarm', abilityText: 'Radius 3: reveal + slow + nerve -1 to every thief. Neighbours wake up!',
    blurb: 'The alarm that wakes the whole gang.' },
  { id: 'senter', name: 'Bu Sari', role: 'Flashlight', icon: 'torch', color: '#facc15', dark: '#a16207',
    move: 4, range: 3, power: 1, hit: 92, attackName: 'Flashlight Beam',
    ability: 'Wide Beam', abilityText: 'Flashlight cone, range 4: reveal + mark thieves (+15% to hit them).',
    blurb: 'Her flashlight finds what the dark hides.' },
  { id: 'sepeda', name: 'Bang Dedi', role: 'Bike', icon: 'bike', color: '#38bdf8', dark: '#075985',
    move: 6, range: 1, power: 2, hit: 78, attackName: 'Bike Bump',
    ability: 'Bell Bait', abilityText: 'Bell radius 4: thieves turn toward the bike next turn. Bait them!',
    blurb: 'Fastest wheels in the kampung.' },
  { id: 'hansip', name: 'Pak Hansip', role: 'Net', icon: 'net', color: '#4ade80', dark: '#166534',
    move: 3, range: 2, power: 2, hit: 82, attackName: 'Throw Sarung Net',
    ability: 'Sarung Net', abilityText: 'Range 2 net: nerve -2 and the thief cannot move next turn.',
    blurb: 'A sarong, thrown right, is a net.' },
];

export const NIGHTS = [
  {
    name: 'Night 1 — Gang Melati',
    intro: '3 a.m. Three thieves slip into Gang Melati. Catch them before they clear the gapura!',
    map: [
      '###..####..###G',
      '#....J.....#...',
      '#..##..L...#.#.',
      '..P....~~....#.',
      '#.##..J....##..',
      '#....####......',
      '#..L....J..##.#',
      '..##..~~....#..',
      '###..####..###G',
    ],
    starts: [[2, 3], [3, 3], [1, 3], [1, 4]],
    targets: [
      { x: 1, y: 0, label: 'Bu Haji House', loot: 'gas canister' },
      { x: 7, y: 5, label: 'Coffee Stall', loot: 'cigarettes + coffee' },
      { x: 5, y: 8, label: 'Girls Boarding House', loot: 'laundry jeans' },
    ],
    thieves: [
      { name: 'Thief Gas', lootIcon: 'gas', x: 10, y: 1, nerve: 4, move: 3, target: 0 },
      { name: 'Thief Laundry', lootIcon: 'shirt', x: 7, y: 4, nerve: 4, move: 3, target: 2, hidden: true },
      { name: 'Thief Chicken', lootIcon: 'chicken', x: 13, y: 6, nerve: 5, move: 3, target: 1 },
    ],
  },
  {
    name: 'Night 2 — Gang Kenanga',
    intro: 'Word spread: the ronda is awake. Four thieves tonight, and one runs fast.',
    map: [
      '####..###..##.G',
      '#....J....#....',
      '#.##....L.##.#.',
      '...P..~~.......',
      '##.##..J..####.',
      '#.....##.......',
      '#..L....J..##..',
      '..##..~~...#.#.',
      '####..###..###G',
    ],
    starts: [[4, 3], [5, 3], [2, 3], [2, 4]],
    targets: [
      { x: 1, y: 0, label: 'Village Chief House', loot: 'rooster' },
      { x: 12, y: 4, label: 'Motorbike Workshop', loot: 'motorbike battery' },
      { x: 6, y: 8, label: '3 A.M. Boarding House', loot: 'good sandals' },
    ],
    thieves: [
      { name: 'Thief Chicken', lootIcon: 'chicken', x: 11, y: 1, nerve: 5, move: 3, target: 0 },
      { name: 'Thief Battery', lootIcon: 'battery', x: 9, y: 5, nerve: 5, move: 3, target: 2 },
      { name: 'Thief Sandals', lootIcon: 'sandal', x: 6, y: 4, nerve: 4, move: 4, target: 1, hidden: true },
      { name: 'Thief Gas', lootIcon: 'gas', x: 13, y: 7, nerve: 6, move: 3, target: 0 },
    ],
  },
  {
    name: 'Night 3 — Gang Buntu, Friday Night',
    intro: 'The dead-end gang, Friday night. Four thieves, two gates, no second chances.',
    map: [
      '###..####..##.G',
      '#...J.....#....',
      '#.##..L...##.#.',
      '..P....~~......',
      '#.####.J..###..',
      '#......##......',
      '#..L..J....##.#',
      '..##..~~....#..',
      '###..####..###G',
    ],
    starts: [[4, 3], [5, 3], [2, 3], [1, 4]],
    targets: [
      { x: 1, y: 0, label: 'Bu Haji House', loot: 'gas canister' },
      { x: 11, y: 4, label: 'Madura Stall', loot: 'shop cash' },
      { x: 5, y: 8, label: 'Girls Boarding House', loot: 'laundry jeans' },
    ],
    thieves: [
      { name: 'Thief Gas', lootIcon: 'gas', x: 10, y: 1, nerve: 6, move: 3, target: 0 },
      { name: 'Thief Cash', lootIcon: 'cash', x: 9, y: 5, nerve: 5, move: 4, target: 2 },
      { name: 'Thief Laundry', lootIcon: 'shirt', x: 7, y: 4, nerve: 5, move: 3, target: 2, hidden: true },
      { name: 'Thief Chicken', lootIcon: 'chicken', x: 13, y: 6, nerve: 6, move: 3, target: 0 },
    ],
  },
];

export const BLOCKED = new Set(['#', 'W', 'M', 'K', 'T']);
export function terrainCost(ch) {
  if (ch === '~') return 2;
  return 1;
}
export function tileCenter(x, y) {
  return { px: BOARD_X + x * TILE + TILE / 2, py: BOARD_Y + y * TILE + TILE / 2 };
}
