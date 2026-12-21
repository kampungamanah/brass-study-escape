[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/kampungamanah/brass-study-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/kampungamanah/brass-study-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# THE BRASS STUDY — 4 locks · 14 hotspots · 7 items · 5 clues

An escape room in one lamplit frame. You wake locked in a Victorian study — deep green walls, brass fixtures, dark wood, a clock stopped at 7:25 — and the only way out is a door with a keypad. Four locks chain together, each one feeding the next, and the final code is never guessed: it is assembled from clues hiding in plain sight.

## The chain

1. **LOCK 1 · Desk drawer (3 dials).** The wall clock died at 7:25. Set the dials to 7-2-5 and the drawer gives up a Brass Key and a Torn Letter.
2. **LOCK 2 · Glass cabinet (brass key).** Inside: a Screwdriver and a Magnifying Glass.
3. **LOCK 3 · Vent (screwdriver).** Four screws out; behind the cover, a butterfly Winding Key. Matches hide under the rug; the lamp wants them.
4. **LOCK 4 · Door keypad (fuse + 4-digit code).** Wind the music box — it sings four low notes and one high (4, then 1) and lifts its lid on a Fuse. Fit the fuse, then enter the code the room has been spelling all along: the painting’s pair (4, 1 — read under the glass, in lamplight), then the red book spines (9, 6). Turn the handle and walk out.

## How to play

Tap any of the 14 hotspots to examine it. Items land in the inventory bar — **select an item, then tap where to use it** (key on cabinet, screwdriver on vent, matches on lamp, magnifier on painting, winding key on music box, fuse in keypad). The clue journal (J) tracks the 5 clues. Hints (H) wake only once the room has stalled, in three levels from nudge to near-answer. The timer, wrong-code penalties and a graded debrief (time, best time, locks, clues, hints, S–D grade) close the loop.

| Input | Action |
|---|---|
| Click / tap | Examine a hotspot, press buttons, work dials and keypad |
| Item, then hotspot | Use the item there |
| Esc | Close a panel |
| H / J | Hint / clue journal |
| R / M | Restart / mute |
| ← → ↑ ↓, 0–9, Enter | Dials and keypad from the keyboard |

## What's inside (benchmark counts)

| Feature | Count |
|---|---|
| Chained locks | 4 (dial drawer → key cabinet → screwed vent → fused keypad door) |
| Clickable hotspots | 14 (clock, painting, bookshelf, window, drawer, cabinet, vent, music box, lamp, fireplace, rug, plant, keypad, door handle) |
| Inventory items | 7 (Brass Key, Torn Letter, Screwdriver, Magnifying Glass, Matches, Winding Key, Fuse) — every one used on the room |
| Clues | 5 (stopped clock 7:25, torn letter, painting’s corner 4-1, red spines 9-6, music-box tune 4+1) |
| Difficulties | 3 — Lamplight (guided, first-open default), Dusk, Midnight (12:00 countdown) |
| Hint levels | 3 per puzzle stage, stall-gated |

Also included: synthesized WebAudio (dial ticks, unlock clunks, keypad beeps, the music-box tune itself, win chime) with mute, best-time persistence per difficulty in localStorage, wrong-code feedback with difficulty penalties, and a responsive layout from a 360×640 phone to desktop. The room is one hand-drawn SVG frame; every hotspot is a real button with a brass plaque naming its lock or clue.

## The screenshots

1. **Cover** — the title over the lamplit room: stopped clock, drawer dials, door keypad, and the counted content (4 locks · 14 hotspots · 7 items · 5 clues).
2. **Room** — mid-escape: two locks open, five items in the inventory bar, the lamp lit, the painting’s corner digits catching the light.
3. **Keypad** — LOCK 4 close-up: fuse fitted, “41” entered, the torn letter and all five clues beside the keys.
4. **Win** — the graded debrief: escape time, best time, locks, clues, hints and grade.

## Build and run

No build step and no dependencies — the game is static files under `game/`, fully offline.

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

To produce the submission dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` via the vendored make.fun library. Screenshots are staged deterministically with `?shot=cover|room|keypad|win&seed=1` (see `shots.json`).

## Layout of this repo

- `game/index.html` — page shell, HUD, title screen, inventory bar
- `game/src/config.js` — counted content: locks, hotspots, items, clues, hints, difficulties
- `game/src/state.js` — game state, stages, stall-gated hints, best times
- `game/src/room.js` — the SVG study and its 14 hotspot buttons
- `game/src/panels.js` — close-ups: dials, keypad, letter, journal, debrief
- `game/src/main.js` — lock logic, inventory use-on, timer, keyboard, win
- `game/src/audio.js`, `game/src/shots.js` — synthesized sound, screenshot scenes
- `main.ts` — dossier entrypoint · `serve.ts` — local static server · `shots.json` — screenshot manifest

Built for the make.fun bounty [best-escape-room-game-20261221-1600](https://make.fun/bounty/best-escape-room-game-20261221-1600). MIT licensed.
