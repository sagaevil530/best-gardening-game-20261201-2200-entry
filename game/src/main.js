// Sprout Hollow — game loop, input and wiring. The canvas is the whole
// game: keyboard and mouse drive tools, seeds, the shop and the day.
import { Garden, TOOLS, SHOP, DAY_LENGTH_SEC } from './garden.js';
import { CROPS, cropById } from './crops.js';
import { draw, hitAreas, W, H } from './render.js';
import { GardenAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const game = new Garden();
const audio = new GardenAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot, Number(params.get('seed') || 7));

const ui = {
  ctx,
  mouse: { x: W / 2, y: H / 2 },
  mouseIn: false,
  hoverPlot: -1,
  muted: false,
};

// In screenshot mode, hold the mouse over a bed so the shot shows the
// selected tool in hand (the watering can, for the cover and play shots).
if (shot) {
  const shotMouse = {
    cover: { x: 314, y: 192 },
    play: { x: 498, y: 192 },
    harvest: { x: 314, y: 192 },
    end: { x: 640, y: 400 },
  }[shot] || { x: 314, y: 192 };
  ui.mouse = shotMouse;
  ui.mouseIn = true;
  ui.hoverPlot = shot === 'end' ? -1 : 1;
}

let areas = hitAreas(game);
let lastTime = performance.now();
let started = false;

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}

function inside(r, p) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function playSound(kind) {
  if (!started) return;
  audio.ensure();
  switch (kind) {
    case 'till': audio.playTill(); break;
    case 'plant': audio.playPlant(); break;
    case 'water': audio.playWater(); break;
    case 'harvest': audio.playHarvest(); audio.playCoin(); break;
    case 'weed': audio.playWeed(); break;
    case 'pest': audio.playPest(); break;
    case 'buy': audio.playBuy(); break;
    case 'error': audio.playError(); break;
    default: break;
  }
}

canvas.addEventListener('mousemove', (ev) => {
  ui.mouse = canvasPos(ev);
  ui.mouseIn = true;
  ui.hoverPlot = -1;
  for (let i = 0; i < areas.plots.length; i++) {
    if (inside(areas.plots[i], ui.mouse)) { ui.hoverPlot = i; break; }
  }
});

canvas.addEventListener('mouseleave', () => { ui.mouseIn = false; ui.hoverPlot = -1; });

canvas.addEventListener('click', (ev) => {
  if (!started) {
    started = true;
    audio.ensure();
    audio.startMusic();
  }
  const p = canvasPos(ev);
  if (game.over) {
    if (inside(areas.restart, p)) restart();
    return;
  }
  // Mute toggle.
  if (inside(areas.mute, p)) {
    ui.muted = audio.toggleMute();
    return;
  }
  // End the day early.
  if (inside(areas.endDay, p)) {
    audio.playDayEnd();
    game.endDay();
    areas = hitAreas(game);
    return;
  }
  // Tool buttons.
  for (const a of areas.tools) {
    if (inside(a, p)) {
      game.selectedTool = a.id;
      game.say(`${TOOLS.find((t) => t.id === a.id).hint}.`);
      return;
    }
  }
  // Seed buttons: pick the seed and switch to the Seeds tool.
  for (const a of areas.seeds) {
    if (inside(a, p)) {
      game.selectedSeed = a.id;
      game.selectedTool = 'seed';
      game.say(`${cropById(a.id).name} seeds selected — click a tilled plot to plant.`);
      return;
    }
  }
  // Shop buttons: seeds are bought one at a time, upgrades once.
  for (const a of areas.shop) {
    if (inside(a, p)) {
      playSound(game.buyUpgrade(a.id));
      areas = hitAreas(game);
      return;
    }
  }
  // Plots.
  for (let i = 0; i < areas.plots.length; i++) {
    if (inside(areas.plots[i], p)) {
      const before = game.coins;
      const result = game.useTool(i);
      if (result === 'error') playSound('error');
      else if (result) playSound(result);
      if (game.coins !== before && result === 'harvest') { /* coin sound already played */ }
      areas = hitAreas(game);
      return;
    }
  }
});

window.addEventListener('keydown', (ev) => {
  if (!started) {
    started = true;
    audio.ensure();
    audio.startMusic();
  }
  const key = ev.key.toLowerCase();
  if (game.over) {
    if (key === 'r') restart();
    return;
  }
  const tool = TOOLS.find((t) => t.key === ev.key);
  if (tool) { game.selectedTool = tool.id; game.say(`${tool.hint}.`); return; }
  const seedIndex = ['7', '8', '9', '0', '-', '='].indexOf(ev.key);
  if (seedIndex >= 0 && seedIndex < CROPS.length) {
    game.selectedSeed = CROPS[seedIndex].id;
    game.selectedTool = 'seed';
    return;
  }
  if (ev.code === 'Space') { ev.preventDefault(); audio.playDayEnd(); game.endDay(); areas = hitAreas(game); }
  if (key === 'm') ui.muted = audio.toggleMute();
  if (key === 'b') { // quick-buy one seed of the selected variety
    playSound(game.buySeed(game.selectedSeed));
  }
});

function restart() {
  game.reset();
  areas = hitAreas(game);
  game.say('A fresh year in Sprout Hollow! Till a plot with the Hoe.');
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;
  if (!shot) game.tick(dt);
  draw(game, ui, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Exposed for play-testing and screenshots: the page's own state.
window.__sproutHollow = { game, restart };
