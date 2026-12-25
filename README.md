# Aurelion Wilds — 9 Regions, 6 Wyrm Bosses, 24 Relics, 18 Quests, 1 Sky-Drake

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

The six beacons have gone dark, and wyrms nest in their light. You are the last Warden of the Aurelion Wilds: cross **9 named regions** (Frostmere Peaks, Verdant Hollow, Cinder Wastes, Reedmere Coast, Aurelion Heartland, Sunscar Dunes, Murkfen Hollow, Rosewood Vale, Obsidian Shore) on foot or on the wings of your sky-drake Aurelia, slay **6 wyrm bosses** with telegraphed slam/ring/breath attacks and enrage phases, recover **24 relics** that bend movement, combat and flight, follow an **18-quest** chain from 12 wardens, and relight every beacon.

The world is one continuous 6400×4800 map: **18 landmarks** (beacons, villages, windmill, eldertree, forge, oasis, shrines, the Obsidian Gate), roads and a gold quest route, a river and 5 lakes, **144 foes** of 8 kinds, **180 dawn shards**, a circular minimap, a full parchment atlas (M) with click-to-fast-travel shrines and lit beacons, a relic panel (TAB), compass, boss health bars, day/night cycle, per-region weather (snow, rain, embers, sand, petals), procedural WebAudio sound and ambience, levels/XP, potions, dash and fireball — and an automatic save.

## Run

Open `game/index.html` in desktop Chrome, or serve it: `python3 -m http.server -d game 8080` then visit localhost:8080. No build step, no network, no libraries — plain Canvas 2D in 7 source modules under `game/src/`.

Controls: **WASD/arrows** move · **Shift** sprint · **mouse click / Space** sword · **Q** dash (brief invulnerability) · **F** fireball · **R** potion · **V** call/land sky-drake · **E** talk/interact · **M** atlas map (click a shrine or lit beacon to fast-travel) · **TAB** relics · **wheel** zoom · **P** pause. Boss fights: leave the red telegraph before it fills, then strike while the wyrm recovers.

## Package

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` and writes `dossier.json`.

Built for the make.fun bounty "Best Open World Game" ($175, 50 paid places). Join make.fun: https://make.fun/?ref=15w4cn26
