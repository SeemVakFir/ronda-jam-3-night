// Capture combat for Ronda Jam 3: hit previews with named modifiers (so a miss
// always explains itself), basic attacks, and the four ronda abilities.
import { manhattan, terrainAt, coneTiles, tilesInRadius, isBlocked } from './pathfinding.js';
import { logMsg, addFloater, refreshReveal, lampTiles, postTiles, thiefUnits, rondaUnits } from './state.js';
import { playSound } from './audioSynth.js';

// Why a shot might miss, in plain words, before you commit to it.
export function hitPreview(state, attacker, target, kind = 'basic') {
  const reasons = [];
  let chance = kind === 'net' ? 85 : attacker.hit;
  reasons.push(attacker.attackName + ' base ' + chance + '%');
  if (target.marked) { chance += 15; reasons.push('marked by flashlight +15'); }
  const laundryPenalty = state.perks?.includes('obat-nyamuk') ? 15 : 25;
  if (terrainAt(state, target.x, target.y) === 'J') { chance -= laundryPenalty; reasons.push('laundry cover -' + laundryPenalty); }
  const lampR = state.perks?.includes('pos-terang') ? 3 : 2;
  const nearLamp = lampTiles(state).some((l) => manhattan(l, target) <= lampR);
  if (nearLamp && state.modifier === 'blackout') reasons.push('blackout: lamps off +0');
  else if (nearLamp) { chance += 10; reasons.push('lamp light +10'); }
  const postR = state.modifier === 'wargaAwake' ? 2 : state.perks?.includes('warga-sigap') ? 1 : 0;
  if (postTiles(state).some((p) => manhattan(p, attacker) <= postR)) {
    chance += 10;
    reasons.push(state.modifier === 'wargaAwake' ? 'warga awake aura +10' : 'patrol-post aura +10');
  }
  if (target.hasLoot) { chance += 10; reasons.push('carrying loot +10'); }
  if (state.modifier === 'rain') { chance -= 10; reasons.push('rain -10'); }
  if (state.modifier === 'fullMoon') { chance += 10; reasons.push('full moon +10'); }
  if (state.perks?.includes('ronda-kompak') &&
      rondaUnits(state).some((u) => u !== attacker && manhattan(u, target) <= 1)) {
    chance += 10; reasons.push('flanked by ronda +10');
  }
  const walls = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    .filter(([dx, dy]) => isBlocked(state, target.x + dx, target.y + dy)).length;
  if (walls >= 2) { chance += 10; reasons.push('cornered in the gang +10'); }
  if ((state.trust ?? 50) >= 75) { chance += 5; reasons.push('warga trust +5'); }
  else if ((state.trust ?? 50) <= 25) { chance -= 5; reasons.push('warga asleep -5'); }
  chance = Math.max(30, Math.min(98, chance));
  const power = kind === 'net' ? (state.perks?.includes('sarung-dobel') ? 3 : 2) : attacker.power;
  return { chance, power, reasons };
}

export function inCaptureRange(attacker, target) {
  return manhattan(attacker, target) <= attacker.range;
}

function damageThief(game, thief, amount, sourceLabel) {
  const state = game.state;
  thief.nerve -= amount;
  addFloater(state, thief.x, thief.y, 'NERVE -' + amount, '#fca5a5');
  if (thief.nerve <= 0 && thief.alive) {
    thief.alive = false;
    state.captured += 1;
    state.combo = (state.combo || 0) + 1;
    state.comboBest = Math.max(state.comboBest || 0, state.combo);
    const comboBonus = (state.combo - 1) * 50;
    game.score += 300 + (thief.hasLoot ? 150 : 0) + comboBonus +
      (state.perks?.includes('semangat-warga') ? 100 : 0);
    const trustGain = state.perks?.includes('semangat-warga') ? 12 : 6;
    state.trust = Math.min(100, (state.trust ?? 50) + trustGain);
    addFloater(state, thief.x, thief.y - 0.6,
      state.combo > 1 ? 'CAUGHT! COMBO x' + state.combo + ' +' + comboBonus : 'CAUGHT!', '#4ade80');
    logMsg(state, thief.name + ' CAUGHT by ' + sourceLabel +
      (state.combo > 1 ? ' — COMBO x' + state.combo + '!' : '') +
      (thief.hasLoot ? ' Loot recovered!' : ''));
    playSound(game, 'capture');
    // Morale cascade: watching a mate get caught rattles nearby thieves
    // (nerve -1, floored at 1 — it panics them, it never chain-captures).
    for (const other of thiefUnits(state)) {
      if (other !== thief && manhattan(other, thief) <= 3 && other.nerve > 1) {
        other.nerve -= 1;
        addFloater(state, other.x, other.y - 0.6, 'MORALE -1', '#fda4af');
        if (other.nerve <= (other.trait === 'panicAt2' ? 2 : 1) && other.phase === 'toTarget') {
          other.phase = 'flee';
          logMsg(state, other.name + ' panics at the capture and runs for the gapura!');
        }
      }
    }
  } else if (thief.nerve <= (thief.trait === 'panicAt2' ? 2 : 1) && thief.phase === 'toTarget') {
    thief.phase = 'flee';
    logMsg(state, thief.name + ' panics and runs for the gapura!');
  }
}

export function basicAttack(game, attacker, target) {
  const state = game.state;
  const preview = hitPreview(state, attacker, target);
  attacker.face = { x: Math.sign(target.x - attacker.x) || attacker.face.x, y: Math.sign(target.y - attacker.y) };
  const roll = Math.random() * 100;
  if (roll <= preview.chance) {
    logMsg(state, attacker.name + ': ' + attacker.attackName + ' hits ' + target.name + ' (' + preview.chance + '%).');
    playSound(game, attacker.id === 'senter' ? 'torch' : 'hit');
    if (attacker.id === 'senter') target.marked = true;
    damageThief(game, target, preview.power, attacker.name);
  } else {
    addFloater(state, target.x, target.y, 'MISS!', '#e2e8f0');
    const cover = terrainAt(state, target.x, target.y) === 'J' ? ' — laundry lines hid him!' : ' — he ducked into the dark!';
    logMsg(state, attacker.name + ' misses ' + target.name + cover);
    playSound(game, 'miss');
  }
  attacker.acted = true;
  refreshReveal(state);
}

// Abilities return true when they consumed the unit's action.
export function useAbility(game, unit, clickTile) {
  const state = game.state;
  if (unit.cooldown > 0 || unit.acted) return false;
  if (unit.id === 'rt') {
    // Kentongan alarm: sound carries through houses, wakes the warga.
    const alarmR = state.perks?.includes('kentongan-besar') ? 4 : 3;
    const ring = tilesInRadius(state, unit, alarmR);
    state.effects.push({ type: 'alarm', x: unit.x, y: unit.y, r: alarmR, t: 0 });
    state.shake = 6;
    playSound(game, 'kentongan');
    let hitCount = 0;
    for (const thief of thiefUnits(state)) {
      if (manhattan(unit, thief) <= alarmR) {
        thief.revealed = true; thief.hidden = false; thief.exposed = true;
        if (thief.trait !== 'heavy') thief.slow = 2; // Fridge shrugs off the slow
        else addFloater(state, thief.x, thief.y - 0.6, 'TOO HEAVY TO SLOW!', '#fca5a5');
        hitCount++;
        damageThief(game, thief, 1, 'kentongan + neighbours');
      }
    }
    logMsg(state, 'TOK TOK TOK! Kentongan alarm — ' + hitCount + ' thief slowed, neighbours awake!');
    addFloater(state, unit.x, unit.y - 0.7, 'TOK TOK TOK!', '#fbbf24');
    unit.cooldown = state.perks?.includes('kopi-stok') ? 2 : 3; unit.acted = true;
    refreshReveal(state);
    return true;
  }
  if (unit.id === 'senter') {
    if (!clickTile) return false;
    const dir = { x: clickTile.x - unit.x, y: clickTile.y - unit.y };
    if (dir.x === 0 && dir.y === 0) return false;
    unit.face = { x: Math.sign(dir.x), y: Math.sign(dir.y) };
    const cone = coneTiles(state, unit, dir, 4);
    state.effects.push({ type: 'cone', x: unit.x, y: unit.y, dir, r: 4, t: 0 });
    playSound(game, 'torch');
    let found = 0;
    for (const thief of thiefUnits(state)) {
      if (cone.some((t) => t.x === thief.x && t.y === thief.y)) {
        thief.revealed = true; thief.hidden = false; thief.exposed = true; thief.marked = true; found++;
        addFloater(state, thief.x, thief.y, 'MARKED!', '#fde047');
      }
    }
    logMsg(state, 'Bu Sari sweeps the flashlight — ' + found + ' thief revealed + marked.');
    unit.cooldown = state.perks?.includes('kopi-stok') ? 2 : 3; unit.acted = true;
    refreshReveal(state);
    return true;
  }
  if (unit.id === 'sepeda') {
    state.effects.push({ type: 'alarm', x: unit.x, y: unit.y, r: 4, t: 0, bell: true });
    playSound(game, 'bell');
    let baited = 0;
    for (const thief of thiefUnits(state)) {
      if (manhattan(unit, thief) <= 4 && thief.phase !== 'flee') {
        if (thief.trait === 'bellDeaf') { // earbuds in — the bell means nothing
          addFloater(state, thief.x, thief.y - 0.6, "CAN'T HEAR BELL 🎧", '#fca5a5');
          continue;
        }
        thief.distractedTo = { x: unit.x, y: unit.y }; baited++;
      }
    }
    logMsg(state, 'KRING KRING! ' + baited + ' thief turns toward the bike bell.');
    addFloater(state, unit.x, unit.y - 0.7, 'KRING KRING!', '#7dd3fc');
    unit.cooldown = state.perks?.includes('kopi-stok') ? 2 : 3; unit.acted = true;
    return true;
  }
  if (unit.id === 'hansip') {
    if (!clickTile) return false;
    const target = thiefUnits(state).find((t) => t.x === clickTile.x && t.y === clickTile.y);
    if (!target || manhattan(unit, target) > 2 || !target.revealed) return false;
    const preview = hitPreview(state, unit, target, 'net');
    playSound(game, 'net');
    if (Math.random() * 100 <= preview.chance) {
      if (target.trait === 'heavy') {
        addFloater(state, target.x, target.y - 0.6, 'NET SLIPS OFF!', '#fca5a5');
        logMsg(state, 'Sarung Net slips off ' + target.name + ' — too heavy to hold!');
      } else {
        target.immobilized = 1;
        logMsg(state, 'Sarung Net wraps ' + target.name + ' — he cannot move!');
      }
      damageThief(game, target, preview.power, 'Pak Hansip');
    } else {
      addFloater(state, target.x, target.y, 'MISS!', '#e2e8f0');
      logMsg(state, 'Sarung Net misses ' + target.name + ' (' + preview.chance + '%).');
    }
    unit.cooldown = state.perks?.includes('kopi-stok') ? 2 : 3; unit.acted = true;
    refreshReveal(state);
    return true;
  }
  return false;
}
