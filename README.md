# best-open-world-game-20261224-0000

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ddsopian018-hue/best-open-world-game-20261224-0000/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Emberfall Vale — 12 landmarks, 8 quests, 40 ember shards, 1 sky-skiff.**
An original open-world game in one static page: walk or ride the sky-skiff
across six districts (Cinderford Town, Pinewatch Forest, Mirror Lake, Ember
Peaks, Sunpetal Fields, the Hollow Marsh), light the three beacons before the
vale sleeps, discover 12 named landmarks, gather 40 fallen ember shards, talk
to four quest-givers and drive off the ash wolves. Day cycle, rain, a gold
route line, a minimap and a full map (M) keep the world readable; every sound
is synthesized in WebAudio, no assets, no network.

How to play: WASD / arrows move, Shift sprint, F mount/dismount the sky-skiff,
E talk or light a beacon, mouse aims, click swings, M opens the map.

## Run it

```sh
# play: serve the static game, then open the printed page
python3 -m http.server 8080 --directory game
# hand-in build (writes game/, screenshots/ and dossier.json):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=15w4cn26&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
