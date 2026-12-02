# best-gardening-game-20261201-2200-entry
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sagaevil530/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sagaevil530/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original 2D gardening game for the make.fun "best gardening game"
bounty. You run a small hillside garden through a full year of four
seasons — Spring, Summer, Autumn, Winter — three days each.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any
static server). No network is needed; every sound is synthesized with
WebAudio.

- **Till** a grass plot with the Hoe (key `1`), then pick a seed and
  **plant** it (key `2`, click a seed in the panel to choose).
- **Water** with the watering can (key `3`) — a crop only grows on a
  day it was watered, and withers after two dry days.
- **Harvest** ripe crops (key `4`) and sell them for coins. Harvesting
  several ripe crops in a row builds a combo multiplier.
- Pull **weeds** (key `5`) and catch **aphids** with the bug net (key
  `6`) before they eat a ripe crop.
- Each day lasts 60 seconds, or press **Space** (or the End Day button)
  to sleep and grow the garden. Rainy days water every plot for free.
- Plant each crop in its own season for a +50% payout: Sunpetals love
  Spring, Starmelons love Summer, Pumpkins and Gold Turnips love
  Autumn, Moonberries love Winter.
- Spend coins in the Garden Shop: a Big Can that waters three plots,
  a Scarecrow that keeps aphids away, Fertilizer that doubles growth,
  and an Extra Bed of four more plots.

You have 3 hearts. A crop that withers — or a ripe crop eaten by
aphids — costs one. Lose all three, or finish all 12 days, and the
game ends with your final score.

## Files

- `game/index.html` — the page
- `game/src/main.js` — game loop, keyboard and mouse input
- `game/src/garden.js` — garden state and the day/season rules
- `game/src/crops.js` — the six original crop varieties and seasons
- `game/src/render.js` — all canvas drawing (beds, crops, HUD, panels)
- `game/src/audio.js` — synthesized WebAudio sound effects and music
- `game/src/shots.js` — fixed screenshot staging (`?shot=cover|play|harvest|end`)
- `main.ts` — the entry program that writes the game, screenshots and
  dossier to the output directory

## License

MIT — see `LICENSE`.
