// Sprout Hollow — crop catalogue.
// Each crop is one original variety with its own look, schedule and season.
// growDays: days from sprout to ripe when watered. waterNeed: how many
// waterings it wants over its life. season: the season that pays a bonus.
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8ff', bonus: 'sunpetal' },
  { name: 'Summer', color: '#f2b134', sky: '#ffe9a8', bonus: 'starmelon' },
  { name: 'Autumn', color: '#e07b39', sky: '#ffd9b0', bonus: 'pumpkin' },
  { name: 'Winter', color: '#7fb2e5', sky: '#dceefc', bonus: 'moonberry' },
];

export const CROPS = [
  {
    id: 'sunpetal', name: 'Sunpetal', seedCost: 4, sell: 9, growDays: 2, waterNeed: 2,
    season: 'Spring', yieldCount: 2, blurb: 'Fast and cheerful.',
    sprout: '#8fd14f', leaf: '#4da337', bloom: '#ffd23e', fruit: '#ff9f1c',
  },
  {
    id: 'carrot', name: 'Cloud Carrot', seedCost: 6, sell: 14, growDays: 3, waterNeed: 2,
    season: 'Spring', yieldCount: 2, blurb: 'Sweet under soft soil.',
    sprout: '#7cc24a', leaf: '#3f8f3a', bloom: '#ffffff', fruit: '#ff7b2f',
  },
  {
    id: 'moonberry', name: 'Moonberry', seedCost: 10, sell: 26, growDays: 4, waterNeed: 3,
    season: 'Winter', yieldCount: 3, blurb: 'Glows on cold nights.',
    sprout: '#9db8e8', leaf: '#5b7fc4', bloom: '#cdd9ff', fruit: '#7a5cff',
  },
  {
    id: 'pumpkin', name: 'Patch Pumpkin', seedCost: 12, sell: 34, growDays: 5, waterNeed: 3,
    season: 'Autumn', yieldCount: 2, blurb: 'Big, round and proud.',
    sprout: '#86c957', leaf: '#3e7d32', bloom: '#ffe08a', fruit: '#ff8c1a',
  },
  {
    id: 'starmelon', name: 'Starmelon', seedCost: 16, sell: 48, growDays: 5, waterNeed: 4,
    season: 'Summer', yieldCount: 2, blurb: 'Tastes like July.',
    sprout: '#6fbf5a', leaf: '#2f7d3a', bloom: '#fff3a0', fruit: '#3ecf6e',
  },
  {
    id: 'goldturnip', name: 'Gold Turnip', seedCost: 22, sell: 70, growDays: 6, waterNeed: 4,
    season: 'Autumn', yieldCount: 1, blurb: 'Slow, rare, worth it.',
    sprout: '#a5d6a7', leaf: '#558b2f', bloom: '#fff176', fruit: '#ffc400',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

// Season bonus: planting a crop in its own season pays +50% on harvest.
export function seasonBonus(crop, seasonName) {
  return crop.season === seasonName ? 1.5 : 1;
}

// Growth stage 0..3 from days grown: seed, sprout, growing, ripe.
export function growthStage(crop, daysGrown) {
  if (daysGrown <= 0) return 0;
  const f = daysGrown / crop.growDays;
  if (f < 0.35) return 1;
  if (f < 1) return 2;
  return 3;
}
