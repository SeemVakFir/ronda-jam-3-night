# RONDA JAM 3 — 4 kampung units, 3 nights, 3 maps, 11 named thieves: kentongan, flashlight cone & sarung net, 12 rounds to dawn, 5 named hit modifiers

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![peringkat](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/SeemVakFir/ronda-jam-3-night/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![hadiah](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/SeemVakFir/ronda-jam-3-night/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

A turn-based tactics game for the [make.fun "Make the best turn-based tactics game" bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600). It runs in a desktop browser from static files, with no network request.

## The 3 a.m. patrol

3 a.m. in an Indonesian kampung. Thieves slip down the alley (*gang*) toward the gold-marked target houses — a gas canister here, laundry jeans there — loot them, and flee through the red *gapura* gate. You command the neighbourhood night patrol, the *ronda*: four units, each with a move range (blue tiles), a capture range (red ring), and an ability that combines with the others.

- **Pak RT — Drum (kentongan)** (move 3, range 1): the bamboo alarm drum. *Kentongan Alarm* reveals, slows and rattles every thief within radius 3 — the neighbours wake up.
- **Bu Sari — Flashlight (senter)** (move 4, range 3): her flashlight cone reveals thieves hiding in the laundry lines (*jemuran*) and marks them (+15% for everyone to hit).
- **Bang Dedi — Bike (sepeda)** (move 6, range 1): fastest wheels in the kampung. *Bell Bait* baits thieves toward the bike bell.
- **Pak Hansip — Net (sarung)** (move 3, range 2): a thrown sarong is a net — nerve -2 and the thief cannot move.

Capture is nerve damage: break a thief's nerve and he is caught. Every capture previews its odds before you commit, with 5 named hit modifiers — laundry cover -25, lamp light +10, marked by flashlight +15, patrol-post aura +10, carrying loot +10 — so a miss always explains itself. Terrain changes the plan: puddles cost 2 move, laundry hides thieves, lamps light them up, the patrol-post aura sharpens aim. Thieves shove past your units (bumped — lose a move), panic at low nerve, and two escapes (or dawn at round 12) ends the night. Three nights — Gang Melati, Gang Kenanga, Gang Buntu on Friday night — each a new map that ends, against 11 named thieves in all (3, then 4, then 4).

## Controls

- **Mouse** — click a ronda to select, blue tile to move, thief in the red ring to capture; buttons for MOVE / CAPTURE / ABILITY / WAIT / END TURN
- **Tab** — next ronda · **Arrows + Enter** — keyboard cursor · **1/2/3** — mode / ability
- **Space** — end turn · **R** — restart night · **M** — mute

## What is in this repo

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`, one job per file (`config`, `pathfinding`, `state`, `combat`, `thiefAi`, `renderer`, `unitArt`, `hud`, `audioSynth`, `input`, `shotStaging`, `main`). All art is drawn in code on canvas; all sound is synthesized with Web Audio. No external files, no network.
- `screenshots/` — 4 screenshots of the game running in desktop Chrome (`?shot=1..4` stages each scene deterministically).
- `main.ts` — the hand-in program: it copies `game/` plus `screenshots/` into `/output` and writes `dossier.json` through the vendored make.fun library.
- `vendor/makefun-game.ts` — library from the kit, kept exactly as handed out.

## Licence terms

Released under MIT; the full text sits in `LICENSE`.
