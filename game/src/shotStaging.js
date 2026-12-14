// Deterministic screenshot staging (?shot=1..4): real game states, posed so
// each frame shows the grid, move + capture ranges, turn order and thieves.
// Cover is mid-game (caught 2/3, round 6), the giant callout numbers come
// from the real hitPreview, shot 3 explains a laundry-cover miss, and shot 4
// is the third night cleared.
import { startNight, logMsg } from './state.js';
import { hitPreview } from './combat.js';

function place(state, idOrName, x, y, extra = {}) {
  const unit = state.units.find((u) => u.id === idOrName || u.name === idOrName);
  if (!unit) return null;
  Object.assign(unit, { x, y, px: 0, py: 0 }, extra);
  return unit;
}

const SHORT = {
  'marked by flashlight +15': 'Marked +15',
  'laundry cover -25': 'Laundry -25',
  'lamp light +10': 'Lamp +10',
  'patrol-post aura +10': 'Patrol post +10',
  'carrying loot +10': 'Loot +10',
};
const shortReasons = (p) => p.reasons.slice(1).map((r) => SHORT[r] || r).join(' · ');

export function stageShot(game, shot) {
  const night = shot === 3 ? 1 : shot === 4 ? 2 : 0;
  const state = startNight(game, night);
  state.log = [];
  if (shot === 1) {
    // Cover, mid-game: caught 2/3, round 6, score 750. Pak Hansip selected
    // (blue move range, red capture ring on the last thief), Bu Sari's cone
    // lit on him, preview 98% from marked + lamp + loot.
    state.round = 6; state.clockMin = 3 * 60 + 35;
    state.captured = 2;
    game.score = 750;
    place(state, 'rt', 2, 3);
    place(state, 'senter', 4, 3, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 4, 5);
    const hansip = place(state, 'hansip', 6, 3);
    const gas = place(state, 'Thief Gas', 8, 3,
      { nerve: 2, revealed: true, phase: 'flee', hasLoot: true, marked: true });
    place(state, 'Thief Laundry', 7, 4, { alive: false });
    place(state, 'Thief Chicken', 11, 5, { alive: false });
    state.selectedId = hansip.uid;
    state.mode = 'move';
    state.hover = { x: gas.x, y: gas.y };
    state.cursor = { x: gas.x, y: gas.y };
    const p = hitPreview(state, hansip, gas);
    state.callout = {
      x: gas.x, y: gas.y, color: '#4ade80',
      title: p.chance + '% · NERVE -' + p.power + (gas.nerve <= p.power ? ' · CAPTURE!' : ''),
      sub: shortReasons(p),
    };
    logMsg(state, 'Thief Chicken CAUGHT by Pak Hansip — loot recovered!');
    logMsg(state, 'Last thief marked in the flashlight, running for the gapura!');
  } else if (shot === 2) {
    // Kentongan alarm: gold radius-3 rings, neighbours awake, hidden thief
    // revealed + slowed. Effect timed young so the rings are up in frame.
    state.round = 4; state.clockMin = 3 * 60 + 21;
    const rt = place(state, 'rt', 6, 3);
    place(state, 'senter', 5, 4, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 4, 6);
    place(state, 'hansip', 7, 6);
    place(state, 'Thief Gas', 8, 2, { nerve: 3, revealed: true, slow: 2 });
    place(state, 'Thief Laundry', 7, 4, { hidden: false, revealed: true, marked: true, slow: 2, nerve: 3 });
    place(state, 'Thief Chicken', 9, 5, { nerve: 4, revealed: true, slow: 2 });
    state.selectedId = rt.uid;
    state.mode = 'ability';
    state.effects.push({ type: 'alarm', x: 6, y: 3, r: 3, t: 0.12 });
    state.floaters.push({ x: 6, y: 2.2, text: 'TOK TOK TOK!', color: '#fbbf24', t: 0.05 });
    state.previewOverride = 'Kentongan Alarm radius 3: every thief inside is revealed, slowed (move -2) and nerve -1. Neighbours wake up!';
    logMsg(state, 'TOK TOK TOK! Kentongan alarm — 3 thieves slowed, neighbours awake!');
    logMsg(state, 'Thief Laundry revealed in the laundry lines!');
  } else if (shot === 3) {
    // Night 2, round 9, caught 3/4: the miss explains itself. Bu Sari's beam
    // into the laundry lines is 92 - 25 = 67% and it missed; the thief is at
    // nerve 1, panicking toward the gapura.
    state.round = 9; state.clockMin = 3 * 60 + 56;
    state.captured = 3;
    game.score = 1050;
    place(state, 'rt', 3, 3);
    const sari = place(state, 'senter', 5, 4, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 8, 5);
    place(state, 'hansip', 5, 5);
    const sandals = place(state, 'Thief Sandals', 7, 4,
      { nerve: 1, hidden: true, revealed: true, phase: 'flee' });
    place(state, 'Thief Chicken', 11, 1, { alive: false });
    place(state, 'Thief Battery', 9, 5, { alive: false });
    place(state, 'Thief Gas', 13, 7, { alive: false });
    state.selectedId = sari.uid;
    state.mode = 'attack';
    state.hover = { x: sandals.x, y: sandals.y };
    state.cursor = { x: sandals.x, y: sandals.y };
    const p = hitPreview(state, sari, sandals);
    state.callout = {
      x: sandals.x, y: sandals.y, color: '#f87171',
      title: 'MISSED — LAUNDRY COVER -25',
      sub: 'Flashlight ' + sari.hit + '% − 25 = ' + p.chance + '% · nerve 1 · PANIC',
    };
    state.previewOverride = 'MISSED — laundry cover -25: Flashlight Beam ' + sari.hit +
      '% → ' + p.chance + '% hit. Thief Sandals nerve 1/' + sandals.maxNerve +
      ', panicking for the gapura. Every miss prints why.';
    logMsg(state, 'Bu Sari misses Thief Sandals — laundry lines hid him!');
    logMsg(state, 'Thief Sandals panics and runs for the gapura!');
  } else if (shot === 4) {
    // Night 3 cleared: all four caught, campaign banner over the grid.
    state.round = 10; state.clockMin = 4 * 60 + 3;
    state.captured = 4;
    game.score = 3950;
    place(state, 'rt', 4, 6);
    place(state, 'senter', 5, 6, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 6, 7);
    place(state, 'hansip', 7, 6);
    for (const thief of state.units.filter((u) => u.side === 'maling')) thief.alive = false;
    game.screen = 'campaignWin';
    state.banner = 'NIGHT 3/3 CLEARED — ALL THIEVES CAUGHT!';
    state.bannerT = 1;
    state.floaters.push({ x: 5.5, y: 5.4, text: 'ALLEY SAFE!', color: '#4ade80', t: 0.05 });
    state.previewOverride = 'Night 3/3 cleared — 11 named thieves across 3 nights, 3 maps. Alley safe.';
    logMsg(state, 'All four thieves caught. Three nights, alley safe — coffee time.');
  }
  return state;
}
