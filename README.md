# RONDA JAM 3 — 7 nights + 365 seeded gangs, 10 thief types, 12-perk draft, 11 named modifiers: enemy intent + escape routes printed every turn, combo captures, morale cascades, warga trust, kentongan/flashlight/sarung-net — 2 escapes lose

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![peringkat](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/SeemVakFir/ronda-jam-3-night/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![hadiah](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/SeemVakFir/ronda-jam-3-night/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

A turn-based tactics game for the [make.fun "Make the best turn-based tactics game" bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600). It runs in a desktop browser from static files, with no network request.

## The 3 a.m. patrol

3 a.m. in an Indonesian kampung. Thieves slip down the alley (*gang*) toward the gold-marked target houses — a gas canister here, a whole fridge there — loot them, and flee through the red *gapura* gate. You command the neighbourhood night patrol, the *ronda*: four units, each with a move range (blue tiles), a capture range (red ring), and an ability that combines with the others.

- **Pak RT — Drum (kentongan)** (move 3, range 1): the bamboo alarm drum. *Kentongan Alarm* reveals, slows and rattles every thief within radius 3 — the neighbours wake up.
- **Bu Sari — Flashlight (senter)** (move 4, range 3): her flashlight cone reveals thieves hiding in the laundry lines (*jemuran*) and marks them (+15% for everyone to hit).
- **Bang Dedi — Bike (sepeda)** (move 6, range 1): fastest wheels in the kampung. *Bell Bait* baits thieves toward the bike bell.
- **Pak Hansip — Net (sarung)** (move 3, range 2): a thrown sarong is a net — nerve -2 and the thief cannot move.

Capture is nerve damage: break a thief's nerve and he is caught. Every capture previews its odds before you commit, with 10 named hit modifiers — laundry cover -25, lamp light +10, marked by flashlight +15, patrol-post aura +10, carrying loot +10, rain -10, blackout lamps off +0, full moon +10, warga awake aura +10, warga trust +5/-5, cornered in the gang +10 — so a miss always explains itself. Captures chain into a **combo** (x2, x3… inside one round, +50 score per link) and trigger a **morale cascade**: every thief within 3 tiles of a capture loses nerve -1 and may panic early. The **warga trust meter** (0-100) rises on captures and falls when thieves loot or escape; at 75+ the whole gang aims +5, at 25 or below the warga sleep through it at -5. **Enemy intent is never a guess:** an intent panel lists what every thief will do next turn (SNEAK → TARGET, LOOTING, FLEE/PANIC → GAPURA, BAITED → BELL, NETTED, HIDDEN ?), each revealed thief wears that label on the board, and a dashed route shows the exact tiles he will walk — red to the gapura, amber to his target. Terrain changes the plan: puddles cost 2 move, laundry hides thieves, lamps light them up, the patrol-post aura sharpens aim. Thieves shove past your units (bumped — lose a move), panic at low nerve, and two escapes (or dawn at round 12) ends the night.

## Seven nights, ten thief types

Seven nights, seven kampung maps, 31 thieves in all (3, then 4, 4, then 5 a night): Gang Melati, Gang Kenanga, Gang Buntu on Friday night, then Gang Cempaka in the rain, Gang Flamboyan in a blackout, Gang Kamboja under a full moon, and Gang Kenari with the whole warga awake. Every gang has its own palette — Melati indigo, Kenanga teal, Buntu maroon, Cempaka rain-slate, Flamboyan blackout violet, Kamboja moon-silver, Kenari dawn amber — alley stone, roofs and walls all shift, so no two maps read as one map re-skinned. Each late night carries one named night modifier (rain: every capture -10 and the flashlight reveal shrinks; blackout: lamps give no light and no reveal; full moon: every capture +10 and moonlight reveals laundry hiders; warga awake: the patrol-post aura reaches 2 tiles and reveals hiders) and one scripted event (a kampung dog reveals everyone, ibu-ibu with pots and pans slow everyone, kopi tubruk resets every cooldown, warga flashlights mark everyone).

Ten thief types: Gas, Laundry, Chicken, Battery, Sandals and Cash — plus four with real traits. **Thief Fridge** (nerve 8, move 2) is too heavy to slow or net. **Thief Shadow** stays hidden anywhere, not just in laundry, until light finds him. **Thief Goat** is skittish and panics at nerve 2 instead of 1. **Thief Phone** (move 5) has his earbuds in and cannot hear the bike bell.

Between nights you draft **1 of 3 perks from a 12-perk pool** — Kopi Keras (+5% hit), Sepatu Lari (move up), Senter LED (range/reveal up), Kentongan Besar (alarm radius 4), Sarung Dobel (net nerve -3), Warga Sigap (aura reach), Ronda Kompak (flanking +10), Kopi Tubruk Stok (cooldowns 2), Peta Gang (all revealed), Obat Nyamuk (laundry cover -15), Pos Terang (lamp radius 3), Semangat Warga (+100/capture, double trust) — kept for the rest of the run.

Finish all seven nights for one of 3 graded endings, counted from your total escapes: **Legend of the Gang** (0 escapes), **Alley Safe** (1-2), or **Pyrrhic Dawn** (3+). Then the patrol goes endless: **365 seeded gangs**, each one generated deterministically from its seed (same seed, same gang — 365 unique, connectivity-validated maps with scaling thief counts, nerve, modifiers and events), perks and trust carrying over. Press N instead for **NG+ Nightmare**: the same seven nights with every thief at nerve +2 and move +1 (cap 5).

## Controls

- **Mouse** — click a ronda to select, blue tile to move, thief in the red ring to capture; buttons for MOVE / CAPTURE / ABILITY / WAIT / END TURN
- **Tab** — next ronda · **Arrows + Enter** — keyboard cursor · **1/2/3** — mode / ability
- **Space** — end turn · **R** — restart night · **M** — mute · **1/2/3** — pick a draft perk between nights

## What is in this repo

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`, one job per file (`config`, `systems` — 365 seeded gangs + 12-perk draft, `pathfinding`, `state`, `combat`, `thiefAi`, `renderer`, `unitArt`, `hud`, `audioSynth`, `input`, `shotStaging`, `main`). All art is drawn in code on canvas; all sound is synthesized with Web Audio. No external files, no network.
- `screenshots/` — 4 screenshots of the game running in desktop Chrome (`?shot=1..4` stages each scene deterministically).
- `main.ts` — the hand-in program: it copies `game/` plus `screenshots/` into `/output` and writes `dossier.json` through the vendored make.fun library.
- `vendor/makefun-game.ts` — library from the kit, kept exactly as handed out.

## Licence terms

Released under MIT; the full text sits in `LICENSE`.
