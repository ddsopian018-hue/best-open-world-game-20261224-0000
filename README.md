# Emberfall Atlas — Seeded Canvas Open World

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world game in plain Canvas 2D (no libraries, no network): cross five biomes — Pinewood Reach, Ember Plains, Snowcrown, Sunscar Desert and Reed Coast — on foot or by wind-skiff (V). Chart 12 named landmarks, follow a 7-quest chain from seven quest-givers, gather 40 star-shards, fight wolves with your lantern, and relight the Sky Beacon. Includes a gold route marker, minimap, full atlas map (M), quest-log HUD, day cycle with stars, and biome weather (snow, rain).

## Run

Open `game/index.html` in a desktop browser, or serve the folder: `python3 -m http.server -d game 8080` then visit localhost:8080. Controls: WASD/arrows move, Shift sprint, V mount skiff, E interact, Space/click lantern strike, M atlas, P pause.

## Package

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` and writes `dossier.json`.

Built for the make.fun bounty "Best Open World Game" ($175). Join make.fun: https://make.fun/?ref=15w4cn26
