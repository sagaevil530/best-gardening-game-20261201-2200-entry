// Sprout Hollow — garden state and the day/season rules.
// A plot is one bed square. Soil moisture and weeds carry between days;
// a crop only grows on a day it was watered, and withers after two dry days.
import { CROPS, SEASONS, cropById, growthStage, seasonBonus } from './crops.js';

export const DAYS_PER_SEASON = 3;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;
export const DAY_LENGTH_SEC = 60;

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till a plot' },
  { id: 'seed', name: 'Seeds', key: '2', hint: 'Plant the chosen seed' },
  { id: 'water', name: 'Watering Can', key: '3', hint: 'Water a plot' },
  { id: 'harvest', name: 'Harvest', key: '4', hint: 'Pick ripe crops' },
  { id: 'weed', name: 'Weed Puller', key: '5', hint: 'Pull weeds' },
  { id: 'net', name: 'Bug Net', key: '6', hint: 'Catch aphids' },
];

export const SHOP = [
  { id: 'can', name: 'Big Can', price: 30, blurb: 'Waters 3 plots at once' },
  { id: 'scarecrow', name: 'Scarecrow', price: 45, blurb: 'Aphids stay away' },
  { id: 'fertilizer', name: 'Fertilizer', price: 25, blurb: 'Crops grow twice as fast' },
  { id: 'bed', name: 'Extra Bed', price: 60, blurb: '+4 garden plots' },
];

export function emptyPlot() {
  return { tilled: false, crop: null, daysGrown: 0, watered: 0, dryDays: 0, weed: false, pest: false, sparkle: 0 };
}

export class Garden {
  constructor() {
    this.reset();
  }

  reset() {
    this.plots = Array.from({ length: 12 }, () => emptyPlot());
    this.coins = 20;
    this.score = 0;
    this.hearts = 3;
    this.day = 1; // 1..12
    this.dayTimer = DAY_LENGTH_SEC;
    this.selectedTool = 'hoe';
    this.selectedSeed = 'sunpetal';
    this.seeds = { sunpetal: 3, carrot: 2, moonberry: 0, pumpkin: 0, starmelon: 0, goldturnip: 0 };
    this.harvested = { sunpetal: 0, carrot: 0, moonberry: 0, pumpkin: 0, starmelon: 0, goldturnip: 0 };
    this.upgrades = { can: false, scarecrow: false, fertilizer: false, bed: false };
    this.combo = 0;
    this.comboTimer = 0;
    this.weather = 'sunny'; // sunny | rain | cloudy
    this.message = 'Welcome to Sprout Hollow! Till a plot with the Hoe.';
    this.messageTimer = 6;
    this.over = false;
    this.won = false;
    this.stats = { planted: 0, watered: 0, harvested: 0, weedsPulled: 0, pestsCaught: 0 };
    this.particles = [];
    this.floaters = [];
    this.rainDrops = [];
  }

  seasonIndex() { return Math.floor((this.day - 1) / DAYS_PER_SEASON); }
  seasonName() { return SEASONS[this.seasonIndex()].name; }
  dayInSeason() { return ((this.day - 1) % DAYS_PER_SEASON) + 1; }

  say(text, seconds = 5) {
    this.message = text;
    this.messageTimer = seconds;
  }

  burst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 120 - 20,
        life: 0.6 + Math.random() * 0.4, max: 1, color, size: 2 + Math.random() * 3,
      });
    }
  }

  floater(x, y, text, color = '#fff') {
    this.floaters.push({ x, y, text, color, life: 1.2 });
  }

  plotCenter(i) {
    const cols = 4;
    const col = i % cols;
    const row = Math.floor(i / cols);
    return { x: 60 + col * 168 + 78, y: 150 + row * 138 + 60 };
  }

  // ---- tool actions: each returns true when it did something ----
  useTool(i) {
    if (this.over) return false;
    const p = this.plots[i];
    if (!p) return false;
    const c = this.plotCenter(i);
    switch (this.selectedTool) {
      case 'hoe': {
        if (p.tilled) return false;
        p.tilled = true;
        this.burst(c.x, c.y + 20, '#8a5a2b', 12);
        this.say('Plot tilled. Now plant a seed!');
        return 'till';
      }
      case 'seed': {
        if (!p.tilled || p.crop) return false;
        if ((this.seeds[this.selectedSeed] || 0) <= 0) {
          this.say(`No ${cropById(this.selectedSeed).name} seeds left — buy more below!`);
          return 'error';
        }
        this.seeds[this.selectedSeed]--;
        p.crop = this.selectedSeed;
        p.daysGrown = 0;
        p.watered = 0;
        p.dryDays = 0;
        this.stats.planted++;
        this.burst(c.x, c.y, '#7ec850', 10);
        this.say(`${cropById(this.selectedSeed).name} planted. Water it!`);
        return 'plant';
      }
      case 'water': {
        if (!p.tilled) return false;
        const targets = this.upgrades.can
          ? [i, i + 1, i + 4].filter((j) => this.plots[j] && this.plots[j].tilled)
          : [i];
        let did = false;
        for (const j of targets) {
          const q = this.plots[j];
          if (q.watered < 2) { q.watered = 2; q.dryDays = 0; did = true; }
          const cc = this.plotCenter(j);
          this.burst(cc.x, cc.y, '#4db2ff', 14);
        }
        if (did) this.stats.watered++;
        return did ? 'water' : false;
      }
      case 'harvest': {
        if (!p.crop) return false;
        const crop = cropById(p.crop);
        if (growthStage(crop, p.daysGrown) < 3) {
          this.say(`${crop.name} is not ripe yet — wait for it to bloom!`);
          return 'error';
        }
        const bonus = seasonBonus(crop, this.seasonName());
        this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
        this.comboTimer = 5;
        const mult = Math.min(3, 1 + Math.floor(this.combo / 3) * 0.5);
        const value = Math.round(crop.sell * crop.yieldCount * bonus * mult);
        this.coins += value;
        this.score += value;
        this.harvested[p.crop] += crop.yieldCount;
        this.stats.harvested++;
        this.burst(c.x, c.y - 10, crop.fruit, 18);
        this.floater(c.x, c.y - 30, `+${value} coins${bonus > 1 ? '  ★ season bonus!' : ''}${mult > 1 ? `  x${mult} combo!` : ''}`, '#ffd23e');
        p.crop = null;
        p.daysGrown = 0;
        p.watered = 0;
        return 'harvest';
      }
      case 'weed': {
        if (!p.weed) return false;
        p.weed = false;
        this.stats.weedsPulled++;
        this.burst(c.x, c.y, '#5da244', 10);
        return 'weed';
      }
      case 'net': {
        if (!p.pest) return false;
        p.pest = false;
        this.stats.pestsCaught++;
        this.burst(c.x, c.y, '#ffb3c1', 10);
        this.say('Aphid caught! The crop is safe.');
        return 'pest';
      }
      default:
        return false;
    }
  }

  buySeed(id) {
    const crop = cropById(id);
    if (this.coins < crop.seedCost) { this.say('Not enough coins for those seeds.'); return 'error'; }
    this.coins -= crop.seedCost;
    this.seeds[id] = (this.seeds[id] || 0) + 1;
    return 'buy';
  }

  buyUpgrade(id) {
    const item = SHOP.find((s) => s.id === id);
    if (!item || this.upgrades[id]) return false;
    if (this.coins < item.price) { this.say('Not enough coins for that upgrade.'); return 'error'; }
    this.coins -= item.price;
    this.upgrades[id] = true;
    if (id === 'bed') {
      for (let k = 0; k < 4; k++) this.plots.push(emptyPlot());
    }
    this.say(`${item.name} bought! ${item.blurb}`);
    return 'buy';
  }

  // ---- the day ticks down; at zero the garden sleeps and grows ----
  tick(dt) {
    if (this.over) return;
    this.dayTimer -= dt;
    if (this.comboTimer > 0) this.comboTimer -= dt;
    if (this.comboTimer <= 0) this.combo = 0;
    if (this.messageTimer > 0) this.messageTimer -= dt;
    for (const pt of this.particles) {
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
    for (const f of this.floaters) { f.life -= dt; f.y -= 34 * dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    for (const p of this.plots) if (p.sparkle > 0) p.sparkle -= dt;
    if (this.dayTimer <= 0) this.endDay();
  }

  endDay() {
    // Growth: a watered crop grows (double with fertilizer); dry crops suffer.
    for (const p of this.plots) {
      if (p.crop) {
        const crop = cropById(p.crop);
        if (p.watered > 0) {
          p.daysGrown += this.upgrades.fertilizer ? 2 : 1;
          p.watered = Math.max(0, p.watered - 1);
          p.dryDays = 0;
          if (growthStage(crop, p.daysGrown) === 3) p.sparkle = 1.5;
        } else {
          p.dryDays++;
          if (p.dryDays >= 2) {
            // The crop withers: a heart is lost.
            this.loseHeart(`A ${crop.name} withered from thirst!`);
            p.crop = null;
            p.daysGrown = 0;
            p.dryDays = 0;
          }
        }
      } else if (p.tilled) {
        p.watered = Math.max(0, p.watered - 1);
      }
      // Weeds creep onto empty tilled plots; aphids hunt ripe crops.
      if (p.tilled && !p.crop && !p.weed && Math.random() < 0.22) p.weed = true;
      if (p.crop && !p.pest && !this.upgrades.scarecrow && Math.random() < 0.16) p.pest = true;
      if (p.pest && p.crop) {
        const crop = cropById(p.crop);
        if (growthStage(crop, p.daysGrown) === 3) {
          this.loseHeart(`Aphids ate your ripe ${crop.name}!`);
          p.crop = null;
          p.pest = false;
          p.daysGrown = 0;
        }
      }
    }
    this.day++;
    if (this.day > TOTAL_DAYS) {
      this.finish(true);
      return;
    }
    // New day's weather: rain waters everything for free.
    const roll = Math.random();
    this.weather = roll < 0.25 ? 'rain' : roll < 0.45 ? 'cloudy' : 'sunny';
    if (this.weather === 'rain') {
      for (const p of this.plots) if (p.tilled) { p.watered = 2; p.dryDays = 0; }
      this.say(`Day ${this.day} — ${this.seasonName()}: rain! Every plot is watered.`, 6);
    } else {
      this.say(`Day ${this.day} — ${this.seasonName()}. ${this.weather === 'cloudy' ? 'Cloudy skies.' : 'A sunny day in the garden.'}`, 6);
    }
    this.dayTimer = DAY_LENGTH_SEC;
  }

  loseHeart(reason) {
    this.hearts--;
    this.say(`${reason}  ♥ lost (${Math.max(0, this.hearts)} left)`, 6);
    if (this.hearts <= 0) this.finish(false);
  }

  finish(completed) {
    this.over = true;
    this.won = completed;
    const total = Object.values(this.harvested).reduce((a, b) => a + b, 0);
    this.say(completed
      ? `The year is done! You harvested ${total} crops.`
      : 'Out of hearts — the garden rests.', 999);
  }
}
