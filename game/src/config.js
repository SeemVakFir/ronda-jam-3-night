// Ronda Jam 3 — board geometry, the four ronda classes, and seven kampung nights.
// Terrain legend: # house (blocked), . alley, ~ puddle (move cost 2),
// J laundry lines (cover), L street lamp (light), P pos ronda hut tile,
// G gapura gate (thief escape). Only these tiles are rendered.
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
      { name: 'Thief Gas', lootIcon: 'gas', x: 13, y: 6, nerve: 6, move: 3, target: 0 },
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
      { name: 'Thief Gas', lootIcon: 'gas', x: 11, y: 1, nerve: 6, move: 3, target: 0 },
      { name: 'Thief Cash', lootIcon: 'cash', x: 9, y: 5, nerve: 5, move: 4, target: 2 },
      { name: 'Thief Laundry', lootIcon: 'shirt', x: 7, y: 4, nerve: 5, move: 3, target: 2, hidden: true },
      { name: 'Thief Chicken', lootIcon: 'chicken', x: 13, y: 6, nerve: 6, move: 3, target: 0 },
    ],
  },
  {
    name: 'Night 4 — Gang Cempaka, Rain',
    intro: 'Rain hammers Gang Cempaka. Five thieves tonight — one is carrying a whole fridge.',
    modifier: 'rain',
    event: { round: 3, type: 'dog' },
    map: [
      '###..####..###G',
      '#..J....L..#...',
      '#.##..~~...#.#.',
      '..P...J....##..',
      '#.##....L......',
      '#....####..J.#.',
      '#..~~....##....',
      '..##..L..~~..#.',
      '###..####..###G',
    ],
    starts: [[2, 3], [3, 3], [1, 3], [1, 4]],
    targets: [
      { x: 1, y: 0, label: 'Bu Haji House', loot: 'gas canister' },
      { x: 7, y: 5, label: 'Mini Market', loot: 'the whole fridge' },
      { x: 5, y: 8, label: 'Goat Pen', loot: 'prize goat' },
    ],
    thieves: [
      { name: 'Thief Fridge', lootIcon: 'fridge', x: 12, y: 1, nerve: 8, move: 2, target: 1, trait: 'heavy' },
      { name: 'Thief Shadow', lootIcon: 'shadow', x: 9, y: 3, nerve: 4, move: 4, target: 0, hidden: true, trait: 'shadow' },
      { name: 'Thief Goat', lootIcon: 'goat', x: 13, y: 6, nerve: 5, move: 4, target: 2, trait: 'panicAt2' },
      { name: 'Thief Phone', lootIcon: 'phone', x: 11, y: 4, nerve: 4, move: 5, target: 1, trait: 'bellDeaf' },
      { name: 'Thief Gas', lootIcon: 'gas', x: 13, y: 1, nerve: 6, move: 3, target: 0 },
    ],
  },
  {
    name: 'Night 5 — Gang Flamboyan, Blackout',
    intro: 'Blackout in Gang Flamboyan — every lamp is dead. Your flashlight is the only light.',
    modifier: 'blackout',
    event: { round: 4, type: 'wargaSlow' },
    map: [
      '####..###..##.G',
      '#...J.....#....',
      '#.##...L.##.#..',
      '...P..~~.......',
      '##.##..J..####.',
      '#.....##....J..',
      '#..L....J..##..',
      '..##..~~...#.#.',
      '####..###..###G',
    ],
    starts: [[3, 3], [4, 3], [2, 3], [5, 3]],
    targets: [
      { x: 1, y: 0, label: 'Village Chief House', loot: 'shop cash' },
      { x: 12, y: 4, label: 'Mini Market', loot: 'the whole fridge' },
      { x: 6, y: 8, label: '3 A.M. Boarding House', loot: 'laundry jeans' },
    ],
    thieves: [
      { name: 'Thief Shadow', lootIcon: 'shadow', x: 9, y: 1, nerve: 4, move: 4, target: 2, hidden: true, trait: 'shadow' },
      { name: 'Thief Phone', lootIcon: 'phone', x: 13, y: 5, nerve: 4, move: 5, target: 1, trait: 'bellDeaf' },
      { name: 'Thief Fridge', lootIcon: 'fridge', x: 10, y: 6, nerve: 8, move: 2, target: 1, trait: 'heavy' },
      { name: 'Thief Laundry', lootIcon: 'shirt', x: 8, y: 4, nerve: 5, move: 3, target: 2, hidden: true },
      { name: 'Thief Cash', lootIcon: 'cash', x: 13, y: 1, nerve: 5, move: 4, target: 0 },
    ],
  },
  {
    name: 'Night 6 — Gang Kamboja, Full Moon',
    intro: 'Full moon over Gang Kamboja. Everything is lit — including the thieves. Aim true.',
    modifier: 'fullMoon',
    event: { round: 4, type: 'kopi' },
    map: [
      '###...###...##G',
      '#..J....L....#.',
      '#.##....##..#..',
      '..P..~~....J...',
      '#..##...L..##.#',
      '#....####......',
      '#..L....J..##.#',
      '...##..~~....#.',
      '###...####..##G',
    ],
    starts: [[2, 3], [3, 3], [1, 3], [1, 4]],
    targets: [
      { x: 1, y: 0, label: 'Bu Haji House', loot: 'rooster' },
      { x: 6, y: 5, label: 'Motorbike Workshop', loot: 'motorbike battery' },
      { x: 6, y: 8, label: 'Goat Pen', loot: 'prize goat' },
    ],
    thieves: [
      { name: 'Thief Goat', lootIcon: 'goat', x: 12, y: 1, nerve: 5, move: 4, target: 2, trait: 'panicAt2' },
      { name: 'Thief Shadow', lootIcon: 'shadow', x: 10, y: 3, nerve: 4, move: 4, target: 0, hidden: true, trait: 'shadow' },
      { name: 'Thief Phone', lootIcon: 'phone', x: 13, y: 5, nerve: 4, move: 5, target: 1, trait: 'bellDeaf' },
      { name: 'Thief Chicken', lootIcon: 'chicken', x: 10, y: 6, nerve: 6, move: 3, target: 0 },
      { name: 'Thief Battery', lootIcon: 'battery', x: 12, y: 7, nerve: 5, move: 3, target: 1 },
    ],
  },
  {
    name: 'Night 7 — Gang Kenari, Warga Awake',
    intro: 'Last night. The whole gang is awake and watching from the pos ronda. Finish it.',
    modifier: 'wargaAwake',
    event: { round: 3, type: 'markAll' },
    map: [
      '####..####..#.G',
      '#....J....#....',
      '#.##..L...##.#.',
      '..P....~~......',
      '#.####.J..###..',
      '#......##...J..',
      '#..L..J....##.#',
      '..##..~~...#...',
      '####..###...##G',
    ],
    starts: [[2, 3], [3, 3], [4, 3], [1, 4]],
    targets: [
      { x: 1, y: 0, label: 'Bu Haji House', loot: 'gas canister' },
      { x: 11, y: 4, label: 'Mini Market', loot: 'the whole fridge' },
      { x: 6, y: 8, label: 'Goat Pen', loot: 'prize goat' },
    ],
    thieves: [
      { name: 'Thief Fridge', lootIcon: 'fridge', x: 12, y: 1, nerve: 8, move: 2, target: 1, trait: 'heavy' },
      { name: 'Thief Shadow', lootIcon: 'shadow', x: 9, y: 3, nerve: 4, move: 4, target: 0, hidden: true, trait: 'shadow' },
      { name: 'Thief Goat', lootIcon: 'goat', x: 12, y: 7, nerve: 5, move: 4, target: 2, trait: 'panicAt2' },
      { name: 'Thief Phone', lootIcon: 'phone', x: 13, y: 3, nerve: 4, move: 5, target: 1, trait: 'bellDeaf' },
      { name: 'Thief Gas', lootIcon: 'gas', x: 11, y: 1, nerve: 6, move: 3, target: 0 },
    ],
  },
];

// One visual identity per gang: alley stone, board frame, roofs and walls
// all shift night to night, so the 7 maps never read as one map re-skinned.
export const NIGHT_PALETTES = [
  { alleyA: '#24365e', alleyB: '#1e2f52', frame: '#0b1730', roofs: ['#b45309','#9a3412','#7c2d12','#a16207','#854d0e'], walls: ['#fde68a','#fef3c7','#fcd34d','#fde2b8','#f5d0a9'] }, // Melati indigo
  { alleyA: '#134e4a', alleyB: '#0f3d3a', frame: '#06231f', roofs: ['#0f766e','#115e59','#134e4a','#0d9488','#155e4b'], walls: ['#ccfbf1','#a7f3d0','#fef3c7','#d1fae5','#ecfccb'] }, // Kenanga teal
  { alleyA: '#4a1d2e', alleyB: '#3b1624', frame: '#200a14', roofs: ['#991b1b','#7f1d1d','#b91c1c','#881337','#9f1239'], walls: ['#fecdd3','#fde68a','#ffe4e6','#fef3c7','#fbcfe8'] }, // Buntu maroon
  { alleyA: '#1e3a5f', alleyB: '#162c49', frame: '#0a1a30', roofs: ['#334155','#1e40af','#155e75','#0e7490','#1d4ed8'], walls: ['#dbeafe','#e0f2fe','#fef9c3','#bfdbfe','#cffafe'] }, // Cempaka rain slate
  { alleyA: '#241433', alleyB: '#1a0e28', frame: '#0d0518', roofs: ['#4c1d95','#581c87','#3b0764','#6d28d9','#701a75'], walls: ['#e9d5ff','#f5d0fe','#ddd6fe','#fae8ff','#ede9fe'] }, // Flamboyan blackout violet
  { alleyA: '#3b4470', alleyB: '#2e355c', frame: '#141a38', roofs: ['#64748b','#475569','#7c6aa8','#5b5f97','#8b7fb8'], walls: ['#f1f5f9','#e2e8f0','#fef9c3','#ede9fe','#f8fafc'] }, // Kamboja moon silver
  { alleyA: '#4a3418', alleyB: '#3a2812', frame: '#241605', roofs: ['#b45309','#d97706','#92400e','#ea580c','#a16207'], walls: ['#fef3c7','#fde68a','#ffedd5','#fef9c3','#fde2b8'] }, // Kenari dawn amber
];

export const BLOCKED = new Set(['#']);

// Night modifiers (nights 4-7): one named rule per night, applied in
// hitPreview and refreshReveal, and announced in the intro log.
export const MODIFIER_INFO = {
  rain: { label: 'RAIN', text: 'Rain: every capture -10, flashlight reveal shrinks.' },
  blackout: { label: 'BLACKOUT', text: 'Blackout: lamps are off — no lamp light, no lamp reveal.' },
  fullMoon: { label: 'FULL MOON', text: 'Full moon: every capture +10, moonlight reveals laundry hiders.' },
  wargaAwake: { label: 'WARGA AWAKE', text: 'Warga awake: the patrol-post aura reaches 2 tiles and reveals hiders.' },
};
// Scripted mid-night events (nights 4-7), fired once in beginPlayerRound.
export const EVENT_INFO = {
  dog: 'A kampung dog barks — every thief is revealed!',
  wargaSlow: 'Ibu-ibu bangun! Pots and pans — every thief is slowed!',
  kopi: 'Kopi tubruk arrives — every ronda ability cooldown resets!',
  markAll: 'Warga flashlights sweep the gang — every thief is marked!',
};
// Thief traits: one condition each; no trait = the original behaviour.
export const TRAIT_INFO = {
  heavy: 'Heavy: too big to slow or net.',
  shadow: 'Shadow: stays hidden anywhere until light finds him.',
  panicAt2: 'Skittish: panics at nerve 2, not 1.',
  bellDeaf: 'Earbuds in: cannot hear the bike bell. Move 5.',
};
export function terrainCost(ch) {
  if (ch === '~') return 2;
  return 1;
}
export function tileCenter(x, y) {
  return { px: BOARD_X + x * TILE + TILE / 2, py: BOARD_Y + y * TILE + TILE / 2 };
}
