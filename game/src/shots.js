// Sprout Hollow — screenshot staging.
// ?shot=cover|play|harvest|end sets the garden up in a fixed, lively state
// so screenshots show the real game (beds at several growth stages, the
// watering can in hand, the seed and harvest inventory, the season
// calendar) without depending on a play session. ?shot=seed also fixes the
// random weather so a shot is reproducible.
import { cropById } from './crops.js';

function setPlot(game, i, cropId, daysGrown, watered, opts = {}) {
  const p = game.plots[i];
  p.tilled = true;
  p.crop = cropId;
  p.daysGrown = daysGrown;
  p.watered = watered;
  p.weed = !!opts.weed;
  p.pest = !!opts.pest;
  p.sparkle = cropId && opts.ripe ? 1.5 : 0;
}

export function applyShot(game, name, seed) {
  let s = seed || 7;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  game.weather = 'sunny';
  game.dayTimer = 38;
  game.message = 'Welcome to Sprout Hollow! Till a plot with the Hoe.';
  game.messageTimer = 999;

  if (name === 'cover') {
    game.day = 5; // Summer, day 2
    game.coins = 86;
    game.score = 214;
    game.hearts = 3;
    game.seeds = { sunpetal: 4, carrot: 3, moonberry: 2, pumpkin: 1, starmelon: 2, goldturnip: 1 };
    game.harvested = { sunpetal: 6, carrot: 4, moonberry: 2, pumpkin: 1, starmelon: 0, goldturnip: 0 };
    game.stats = { planted: 14, watered: 22, harvested: 13, weedsPulled: 5, pestsCaught: 2 };
    setPlot(game, 0, 'sunpetal', 2, 2, { ripe: true });
    setPlot(game, 1, 'carrot', 2, 2);
    setPlot(game, 2, 'moonberry', 1, 1);
    setPlot(game, 3, 'pumpkin', 4, 2);
    setPlot(game, 4, 'starmelon', 3, 2);
    setPlot(game, 5, 'goldturnip', 0, 2);
    setPlot(game, 6, 'sunpetal', 1, 1);
    setPlot(game, 7, 'carrot', 3, 2, { ripe: true });
    setPlot(game, 8, null, 0, 0, { weed: true });
    game.plots[8].tilled = true;
    setPlot(game, 9, 'moonberry', 4, 2, { ripe: true });
    setPlot(game, 10, 'pumpkin', 2, 1);
    setPlot(game, 11, 'starmelon', 5, 2, { ripe: true });
    game.selectedTool = 'water';
    game.selectedSeed = 'starmelon';
  } else if (name === 'play') {
    game.day = 2; // Spring, day 2
    game.coins = 34;
    game.score = 58;
    game.hearts = 3;
    game.seeds = { sunpetal: 5, carrot: 3, moonberry: 1, pumpkin: 0, starmelon: 0, goldturnip: 0 };
    game.harvested = { sunpetal: 2, carrot: 0, moonberry: 0, pumpkin: 0, starmelon: 0, goldturnip: 0 };
    game.stats = { planted: 6, watered: 8, harvested: 2, weedsPulled: 1, pestsCaught: 0 };
    setPlot(game, 0, 'sunpetal', 1, 2);
    setPlot(game, 1, 'sunpetal', 2, 2, { ripe: true });
    setPlot(game, 2, 'carrot', 1, 0);
    setPlot(game, 3, 'carrot', 0, 2);
    setPlot(game, 4, 'moonberry', 2, 1);
    game.plots[5].tilled = true;
    setPlot(game, 6, 'sunpetal', 0, 2);
    game.plots[7].tilled = true;
    game.plots[7].weed = true;
    setPlot(game, 9, 'carrot', 3, 2, { ripe: true });
    game.selectedTool = 'water';
    game.selectedSeed = 'carrot';
    // A few water droplets mid-air over plot 2, as if just watered.
    game.burst(300, 260, '#4db2ff', 8);
  } else if (name === 'harvest') {
    game.day = 8; // Autumn, day 2
    game.coins = 142;
    game.score = 486;
    game.hearts = 2;
    game.seeds = { sunpetal: 2, carrot: 2, moonberry: 3, pumpkin: 4, starmelon: 1, goldturnip: 2 };
    game.harvested = { sunpetal: 10, carrot: 8, moonberry: 5, pumpkin: 3, starmelon: 2, goldturnip: 1 };
    game.stats = { planted: 31, watered: 47, harvested: 29, weedsPulled: 9, pestsCaught: 4 };
    game.upgrades.can = true;
    game.upgrades.scarecrow = true;
    setPlot(game, 0, 'pumpkin', 5, 2, { ripe: true });
    setPlot(game, 1, 'pumpkin', 5, 2, { ripe: true });
    setPlot(game, 2, 'starmelon', 5, 2, { ripe: true });
    setPlot(game, 3, 'goldturnip', 6, 2, { ripe: true });
    setPlot(game, 4, 'moonberry', 4, 2, { ripe: true });
    setPlot(game, 5, 'carrot', 3, 2, { ripe: true });
    setPlot(game, 6, 'sunpetal', 2, 2, { ripe: true });
    setPlot(game, 7, 'pumpkin', 3, 1);
    setPlot(game, 8, 'starmelon', 2, 2);
    game.plots[9].tilled = true;
    game.plots[9].pest = true;
    setPlot(game, 9, 'moonberry', 2, 1, { pest: true });
    setPlot(game, 10, 'carrot', 1, 2);
    setPlot(game, 11, 'goldturnip', 4, 2);
    game.selectedTool = 'harvest';
    game.selectedSeed = 'pumpkin';
  } else if (name === 'end') {
    game.day = 12;
    game.coins = 210;
    game.score = 742;
    game.hearts = 0;
    game.seeds = { sunpetal: 1, carrot: 0, moonberry: 2, pumpkin: 1, starmelon: 0, goldturnip: 1 };
    game.harvested = { sunpetal: 12, carrot: 9, moonberry: 6, pumpkin: 5, starmelon: 3, goldturnip: 2 };
    game.stats = { planted: 42, watered: 61, harvested: 37, weedsPulled: 12, pestsCaught: 6 };
    game.upgrades.can = true;
    game.upgrades.fertilizer = true;
    setPlot(game, 0, 'pumpkin', 5, 2, { ripe: true });
    setPlot(game, 1, 'sunpetal', 2, 2, { ripe: true });
    setPlot(game, 2, 'moonberry', 3, 1);
    setPlot(game, 3, 'carrot', 2, 2);
    game.finish(true);
  }
  // Deterministic-ish weather flavour for the shot.
  void rnd;
  void cropById;
}
