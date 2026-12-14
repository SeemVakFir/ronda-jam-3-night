// Deterministic screenshot staging (?shot=1..4): real game states, posed so
// each frame shows the grid, move + capture ranges, turn order and thieves.
// Cover is mid-game (caught 2/3, round 6), the giant callout numbers come
// from the real hitPreview, shot 2 is the kentongan alarm mid-game, shot 3
// explains a laundry-cover miss on the blackout night, and shot 4 is
// seeded gang #247 of 365 with drafted perks, trust and a combo chain.
import { startNight, startSeeded, logMsg } from './state.js';
import { NIGHTS } from './config.js';
import { hitPreview } from './combat.js';

function place(state, idOrName, x, y, extra = {}) {
  const unit = state.units.find((u) => u.id === idOrName || u.name === idOrName);
  if (!unit) return null;
  Object.assign(unit, { x, y, px: 0, py: 0 }, extra);
  return unit;
}

const SHORT = {
  'marked by flashlight': 'MARKED',
  'laundry cover': 'LAUNDRY',
  'lamp light': 'LAMP',
  'patrol-post aura': 'PATROL POST',
  'warga awake aura': 'WARGA AURA',
  'carrying loot': 'LOOT',
  'rain': 'RAIN',
  'full moon': 'FULL MOON',
  'blackout: lamps off': 'BLACKOUT',
  'warga trust': 'TRUST',
  'warga asleep': 'ASLEEP',
  'flanked by ronda': 'FLANK',
  'cornered in the gang': 'CORNERED',
};
// The honest equation, built from the real hitPreview reasons — base first,
// every modifier signed, cap shown when the sum runs past it. Nothing sliced.
function equation(p) {
  const base = Number(p.reasons[0].match(/base (\d+)%/)[1]);
  let sum = base, text = 'BASE ' + base;
  const mods = p.reasons.slice(1).map((r) => {
    const m = r.match(/^(.*?) ([+-]\d+)$/);
    return { label: SHORT[m[1]] || m[1].toUpperCase(), v: Number(m[2]) };
  }).sort((a, b) => (a.v < 0) - (b.v < 0)); // bonuses first, penalties last
  for (const { label, v } of mods) {
    sum += v;
    text += (v < 0 ? ' − ' : ' + ') + label + ' ' + Math.abs(v);
  }
  return text + ' = ' + (sum === p.chance ? p.chance + '%' : sum + ' → ' + p.chance + '% CAP');
}

export function stageShot(game, shot) {
  const night = shot === 1 ? 3 : shot === 2 ? 1 : shot === 3 ? 4 : NIGHTS.length - 1;
  // Night 4 is reached after 3 perk drafts: Ronda Kompak (flank +10) is a
  // legal pick by then, so the cover's FLANK modifier is honestly earned.
  if (shot === 1) { game.perks = ['ronda-kompak', 'sepatu-lari', 'kentongan-besar']; game.trust = 68; }
  const state = startNight(game, night);
  state.log = [];
  if (shot === 1) {
    // Cover, Night 4 RAIN mid-game: caught 2/5, round 6, score 1050.
    // Three live intents — Fridge LOOTING, Goat PANIC, Gas FLEE — dashed
    // routes to the gapura, and Hansip's capture callout from the real
    // hitPreview: BASE 82 + MARKED 15 + FLANK 10 (Bike adjacent, Ronda
    // Kompak drafted) − RAIN 10 = 97%, nerve 2→0. No cap, no hidden base.
    state.round = 6; state.clockMin = 3 * 60 + 35;
    state.captured = 2;
    game.score = 1050;
    place(state, 'rt', 2, 3);
    place(state, 'senter', 6, 4, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 12, 4);
    const hansip = place(state, 'hansip', 9, 4);
    const goat = place(state, 'Thief Goat', 11, 4,
      { nerve: 2, revealed: true, phase: 'flee', hasLoot: false, marked: true });
    place(state, 'Thief Fridge', 7, 6, { nerve: 8, revealed: true, phase: 'looting' });
    place(state, 'Thief Gas', 13, 6, { nerve: 3, revealed: true, phase: 'flee', hasLoot: true });
    place(state, 'Thief Shadow', 9, 3, { alive: false });
    place(state, 'Thief Phone', 12, 4, { alive: false });
    state.selectedId = hansip.uid;
    state.mode = 'move';
    state.hover = { x: goat.x, y: goat.y };
    state.cursor = { x: goat.x, y: goat.y };
    const p = hitPreview(state, hansip, goat);
    state.callout = {
      x: goat.x, y: goat.y, color: '#4ade80',
      title: p.chance + '% CAPTURE · NERVE ' + goat.nerve + '→' + Math.max(0, goat.nerve - p.power),
      sub: equation(p),
    };
    logMsg(state, 'Rain in Gang Cempaka — Fridge is looting, Gas is bolting!');
    logMsg(state, 'Thief Goat marked in the flashlight, panicking for the gapura!');
  } else if (shot === 2) {
    // Kentongan alarm, Night 2 teal Gang Kenanga (caught 1/4, score 450): gold radius-3 rings,
    // neighbours awake, hidden thief revealed + slowed.
    state.round = 4; state.clockMin = 3 * 60 + 21;
    state.captured = 1;
    game.score = 450;
    const rt = place(state, 'rt', 6, 3);
    place(state, 'senter', 5, 4, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 4, 6);
    place(state, 'hansip', 7, 6);
    place(state, 'Thief Chicken', 8, 2, { nerve: 3, revealed: true, slow: 2 });
    place(state, 'Thief Sandals', 7, 4, { hidden: false, revealed: true, marked: true, slow: 2, nerve: 3 });
    place(state, 'Thief Battery', 10, 5, { revealed: true, nerve: 5 });
    place(state, 'Thief Gas', 9, 5, { alive: false }); // already caught
    state.selectedId = rt.uid;
    state.mode = 'ability';
    state.effects.push({ type: 'alarm', x: 6, y: 3, r: 3, t: 0.12 });
    state.floaters.push({ x: 6, y: 2.2, text: 'TOK TOK TOK!', color: '#fbbf24', t: 0.05 });
    state.previewOverride = 'Kentongan Alarm radius 3: every thief inside is revealed, slowed (move -2) and nerve -1. Neighbours wake up! Caught 1/4.';
    logMsg(state, 'TOK TOK TOK! Kentongan alarm — 2 thieves slowed, neighbours awake!');
    logMsg(state, 'Thief Sandals revealed in the laundry lines!');
  } else if (shot === 3) {
    // Night 5 BLACKOUT, round 9, caught 3/5: the miss explains itself.
    // Bu Sari's beam into the laundry is base 92 - 25 = 67% and the dead
    // lamp beside him gives no +10 — blackout. Nerve 1, panicking.
    state.round = 9; state.clockMin = 3 * 60 + 56;
    state.captured = 3;
    game.score = 1400;
    place(state, 'rt', 2, 5);
    const sari = place(state, 'senter', 5, 4, { face: { x: 1, y: 0 } });
    place(state, 'sepeda', 8, 5);
    place(state, 'hansip', 5, 5);
    const laundry = place(state, 'Thief Laundry', 7, 4,
      { nerve: 1, hidden: true, revealed: true, phase: 'flee' });
    place(state, 'Thief Shadow', 9, 1, { hidden: true, revealed: false });
    place(state, 'Thief Phone', 13, 5, { alive: false });
    place(state, 'Thief Fridge', 10, 6, { alive: false });
    place(state, 'Thief Cash', 13, 1, { alive: false });
    state.selectedId = sari.uid;
    state.mode = 'attack';
    state.hover = { x: laundry.x, y: laundry.y };
    state.cursor = { x: laundry.x, y: laundry.y };
    const p = hitPreview(state, sari, laundry);
    state.callout = {
      x: laundry.x, y: laundry.y, color: '#f87171',
      title: 'MISSED — LAUNDRY COVER -25',
      sub: equation(p) + ' · PANIC',
    };
    state.previewOverride = 'BLACKOUT: lamps off. MISSED — laundry cover -25: base ' + sari.hit +
      '% → ' + p.chance + '% hit, nerve 1/' + laundry.maxNerve + ', panicking. Every miss prints why.';
    logMsg(state, 'Bu Sari misses Thief Laundry — laundry lines hid him!');
    logMsg(state, 'Blackout: the dead lamp gives no light. Thief Shadow is still out there...');
  } else if (shot === 4) {
    // Endless proof: seeded gang #247 of 365 (blackout, teal palette),
    // mid-game with 6 drafted perks, warga trust 88 and a combo chain —
    // the campaign's scale and deep systems in one frame. The callout
    // numbers come from the real hitPreview on the generated map.
    game.perks = ['kopi-keras', 'sepatu-lari', 'senter-led', 'kentongan-besar', 'ronda-kompak', 'semangat-warga'];
    game.trust = 88;
    const seeded = startSeeded(game, 247);
    seeded.log = [];
    seeded.round = 8; seeded.clockMin = 3 * 60 + 49;
    seeded.captured = 2;
    seeded.combo = 2; seeded.comboBest = 2;
    game.score = 3400;
    place(seeded, 'rt', 2, 3);
    place(seeded, 'senter', 4, 3, { face: { x: 1, y: 0 } });
    place(seeded, 'sepeda', 6, 7);
    const hansip = place(seeded, 'hansip', 8, 3);
    const gas = place(seeded, 'Thief Gas', 9, 2,
      { nerve: 2, revealed: true, phase: 'flee', hasLoot: true, marked: true });
    place(seeded, 'Thief Goat', 11, 6, { nerve: 2, revealed: true, phase: 'flee', hasLoot: true });
    place(seeded, 'Thief Shadow', 10, 4, { hidden: true, revealed: false });
    place(seeded, 'Thief Chicken', 11, 1, { alive: false });
    place(seeded, 'Thief Phone', 12, 7, { alive: false });
    seeded.selectedId = hansip.uid;
    seeded.mode = 'move';
    seeded.hover = { x: gas.x, y: gas.y };
    seeded.cursor = { x: gas.x, y: gas.y };
    const p = hitPreview(seeded, hansip, gas);
    seeded.callout = {
      x: gas.x, y: gas.y, color: '#4ade80',
      title: 'COMBO x2 · ' + p.chance + '% CAPTURE',
      sub: equation(p),
    };
    seeded.previewOverride = 'SEEDED GANG #247/365 — same seed, same gang. 6/12 perks drafted, ' +
      'warga trust 88 (+5), combo x2 chain, morale cascades on every capture.';
    logMsg(seeded, 'Seeded gang #247 — blackout in Gang Anggrek, trust 88!');
    logMsg(seeded, 'Combo x2: Thief Gas marked, looted, running for the gapura!');
  }
  return game.state;
}
