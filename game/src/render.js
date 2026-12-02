// Sprout Hollow — all drawing lives here: the beds, the crops at every
// growth stage, the watering can in hand, the HUD and the panels.
// Everything is drawn with canvas paths, so the game needs no image files.
import { CROPS, SEASONS, cropById, growthStage } from './crops.js';
import { DAYS_PER_SEASON, TOTAL_DAYS, TOOLS, SHOP } from './garden.js';

export const W = 1280;
export const H = 800;

// Plot grid: 4 columns, rows grow if the Extra Bed upgrade is bought.
const PLOT_W = 168;
const PLOT_H = 128;
const GRID_X = 48;
const GRID_Y = 128;
const PANEL_X = 908;

export function plotRect(i, rows) {
  const cols = 4;
  const col = i % cols;
  const row = Math.floor(i / cols);
  return { x: GRID_X + col * (PLOT_W + 14), y: GRID_Y + row * (PLOT_H + 12), w: PLOT_W, h: PLOT_H };
}

// Every clickable rectangle, computed once per frame from the same layout
// the renderer uses, so clicks always land where the picture is.
export function hitAreas(game) {
  const rows = Math.ceil(game.plots.length / 4);
  const areas = {
    plots: game.plots.map((_, i) => plotRect(i, rows)),
    tools: TOOLS.map((t, i) => ({ id: t.id, x: PANEL_X, y: 128 + i * 46, w: 120, h: 40 })),
    seeds: CROPS.map((c, i) => ({ id: c.id, x: PANEL_X + 130, y: 128 + i * 46, w: 228, h: 40 })),
    shop: SHOP.map((s, i) => ({ id: s.id, x: PANEL_X, y: 496 + i * 40, w: 348, h: 34 })),
    endDay: { x: 48, y: 716, w: 150, h: 44 },
    mute: { x: 1216, y: 16, w: 48, h: 32 },
    restart: { x: 540, y: 560, w: 200, h: 52 },
  };
  return areas;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '700') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---- the crop drawings: one recognisable plant per variety, per stage ----
function drawCrop(ctx, crop, stage, cx, baseY, t) {
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = '#6b4423';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 4, 0, Math.PI * 2); ctx.fill(); }
  } else if (stage === 1) {
    // Sprout: two leaves on a short stem.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath(); ctx.ellipse(-9, -16, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -16, 10, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // Growing: tall stem, leaves, a bud.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -22, 0, -40); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-14, -22, 15, 7, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -26, 15, 7, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.bloom;
    ctx.beginPath(); ctx.arc(0, -44, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ripe: full plant with its fruit, gently bobbing.
    const bob = Math.sin(t * 2.2 + cx) * 1.5;
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -26, 0, -48); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-18, -26, 18, 8, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18, -30, 18, 8, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.bloom;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 10, -52 + Math.sin(a) * 10 + bob, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(0, -52 + bob, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.arc(-4, -56 + bob, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.12);
  // Spout
  ctx.strokeStyle = '#5b8c5a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(-44, -26); ctx.stroke();
  ctx.fillStyle = '#7fb069';
  ctx.beginPath(); ctx.arc(-46, -28, 7, 0, Math.PI * 2); ctx.fill();
  // Body
  ctx.fillStyle = '#7fb069';
  rr(ctx, -22, -22, 46, 40, 8); ctx.fill();
  ctx.fillStyle = '#5b8c5a';
  rr(ctx, -22, 12, 46, 6, 3); ctx.fill();
  // Handle
  ctx.strokeStyle = '#5b8c5a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(30, 0, 14, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // Droplets
  ctx.fillStyle = '#4db2ff';
  for (const [dx, dy, r] of [[-52, -14, 3], [-58, -4, 2.5], [-50, 4, 2]]) {
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -6, -12, 0, -5);
  ctx.bezierCurveTo(6, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function draw(game, ui, t) {
  const ctx = ui.ctx;
  const season = SEASONS[game.seasonIndex()];
  const areas = hitAreas(game);

  // Sky and ground.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#e8f7d9');
  sky.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Rolling hills.
  ctx.fillStyle = '#a8d97a';
  ctx.beginPath(); ctx.moveTo(0, 700); ctx.quadraticCurveTo(320, 660, 640, 700); ctx.quadraticCurveTo(960, 740, 1280, 700); ctx.lineTo(1280, 800); ctx.lineTo(0, 800); ctx.fill();
  ctx.fillStyle = '#8cc463';
  ctx.beginPath(); ctx.moveTo(0, 760); ctx.quadraticCurveTo(400, 730, 800, 760); ctx.quadraticCurveTo(1100, 785, 1280, 760); ctx.lineTo(1280, 800); ctx.lineTo(0, 800); ctx.fill();

  // ---- top bar: score, season/day, lives ----
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  rr(ctx, 0, 0, W, 64, 0); ctx.fill();
  text(ctx, '🌻 SPROUT HOLLOW', 24, 33, 26, '#ffe9a8', 'left', '800');
  text(ctx, `Day ${game.day}/${TOTAL_DAYS} · ${game.seasonName()} · ${game.weather === 'rain' ? '🌧 Rain' : game.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny'}`, 300, 34, 16, '#e8f7d9');
  text(ctx, `SCORE  ${game.score}`, 700, 33, 24, '#ffffff', 'center', '800');
  text(ctx, `🪙 ${game.coins}`, 855, 33, 22, '#ffd23e', 'center', '800');
  for (let i = 0; i < 3; i++) drawHeart(ctx, 1060 + i * 30, 32, i < game.hearts);
  text(ctx, 'LIVES', 1000, 33, 14, '#ffb3c1');
  text(ctx, ui.muted ? '🔇' : '🔊', 1240, 32, 20, '#fff', 'center');

  // ---- season calendar strip (under the top bar, left) ----
  text(ctx, 'SEASON CALENDAR', 48, 84, 13, '#2e4a20', 'left', '800');
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const sIdx = Math.floor((d - 1) / DAYS_PER_SEASON);
    const x = 48 + (d - 1) * 34;
    const isPast = d < game.day;
    const isToday = d === game.day;
    ctx.fillStyle = isToday ? '#ff9f1c' : isPast ? SEASONS[sIdx].color : 'rgba(255,255,255,0.75)';
    rr(ctx, x, 94, 30, 22, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(46,74,32,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, String(d), x + 15, 105, 12, isPast && !isToday ? '#fff' : '#2e4a20', 'center');
  }
  text(ctx, `Season ${game.seasonIndex() + 1}/4 — day ${game.dayInSeason()} of ${DAYS_PER_SEASON}`, 480, 105, 14, '#2e4a20');

  // ---- garden plots ----
  for (let i = 0; i < game.plots.length; i++) {
    const p = game.plots[i];
    const r = areas.plots[i];
    const hover = ui.hoverPlot === i;
    // Soil bed.
    ctx.fillStyle = p.tilled ? (p.watered > 0 ? '#5d3a1e' : '#7a4a26') : '#6f9e4f';
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
    if (!p.tilled) {
      // Grass with little flowers.
      ctx.fillStyle = '#5da244';
      for (const [dx, dy] of [[20, 20], [60, 90], [120, 30], [140, 95]]) {
        ctx.beginPath(); ctx.arc(r.x + dx, r.y + dy, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(r.x + 90, r.y + 60, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.arc(r.x + 90, r.y + 60, 2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
      for (let f = 1; f <= 3; f++) {
        ctx.beginPath(); ctx.moveTo(r.x + 12, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 12, r.y + (r.h / 4) * f); ctx.stroke();
      }
      if (p.watered > 0) {
        ctx.fillStyle = 'rgba(77,178,255,0.35)';
        rr(ctx, r.x + 6, r.y + r.h - 18, r.w - 12, 10, 5); ctx.fill();
        text(ctx, '💧', r.x + r.w - 22, r.y + 18, 15, '#fff', 'center');
      }
    }
    // Crop at its stage.
    if (p.crop) {
      const crop = cropById(p.crop);
      drawCrop(ctx, crop, growthStage(crop, p.daysGrown), r.x + r.w / 2, r.y + r.h - 26, t);
      if (growthStage(crop, p.daysGrown) === 3) {
        if (p.sparkle > 0 && Math.sin(t * 8) > 0) {
          ctx.fillStyle = '#fff8a0';
          ctx.beginPath(); ctx.arc(r.x + 30, r.y + 26, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(r.x + r.w - 34, r.y + 40, 3, 0, Math.PI * 2); ctx.fill();
        }
        text(ctx, 'RIPE!', r.x + r.w / 2, r.y + 16, 13, '#ffe9a8', 'center', '800');
      } else {
        const pct = Math.min(1, p.daysGrown / crop.growDays);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        rr(ctx, r.x + 14, r.y + 10, r.w - 28, 7, 3); ctx.fill();
        ctx.fillStyle = '#8fd14f';
        rr(ctx, r.x + 14, r.y + 10, (r.w - 28) * pct, 7, 3); ctx.fill();
      }
      if (p.pest) {
        text(ctx, '🐛', r.x + r.w - 24, r.y + r.h - 24, 22, '#fff', 'center');
        text(ctx, 'APHIDS!', r.x + r.w / 2, r.y + r.h - 12, 11, '#ff8fa3', 'center', '800');
      }
    }
    if (p.weed) {
      ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 3;
      for (const dx of [-16, 0, 16]) {
        ctx.beginPath(); ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 20);
        ctx.quadraticCurveTo(r.x + r.w / 2 + dx - 6, r.y + r.h - 44, r.x + r.w / 2 + dx + 4, r.y + r.h - 52);
        ctx.stroke();
      }
      text(ctx, 'WEEDS', r.x + r.w / 2, r.y + 16, 11, '#d7ffb0', 'center', '800');
    }
    if (hover && !game.over) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14); ctx.stroke();
    }
  }

  // ---- right panel: tools, seeds, harvest, shop ----
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  rr(ctx, PANEL_X - 12, 116, 372, 584, 14); ctx.fill();
  text(ctx, 'TOOLS  (keys 1–6)', PANEL_X, 138, 13, '#2e4a20', 'left', '800');
  for (let i = 0; i < TOOLS.length; i++) {
    const a = areas.tools[i];
    const sel = game.selectedTool === TOOLS[i].id;
    ctx.fillStyle = sel ? '#ff9f1c' : '#e8f7d9';
    rr(ctx, a.x, a.y, a.w, a.h, 8); ctx.fill();
    ctx.strokeStyle = sel ? '#e07b39' : 'rgba(46,74,32,0.3)'; ctx.lineWidth = sel ? 2.5 : 1; ctx.stroke();
    text(ctx, `${TOOLS[i].key}  ${TOOLS[i].name}`, a.x + 10, a.y + 21, 14, '#2e4a20');
  }
  text(ctx, 'SEEDS  (click to plant)', PANEL_X + 130, 138, 13, '#2e4a20', 'left', '800');
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    const a = areas.seeds[i];
    const sel = game.selectedSeed === c.id && game.selectedTool === 'seed';
    ctx.fillStyle = sel ? '#ffe9a8' : '#fff';
    rr(ctx, a.x, a.y, a.w, a.h, 8); ctx.fill();
    ctx.strokeStyle = sel ? '#ff9f1c' : 'rgba(46,74,32,0.25)'; ctx.lineWidth = sel ? 2.5 : 1; ctx.stroke();
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(a.x + 16, a.y + 20, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${c.name}  🪙${c.seedCost}`, a.x + 30, a.y + 14, 13, '#2e4a20');
    text(ctx, `owned ${game.seeds[c.id] || 0} · 🪙${c.sell} · ${c.growDays}d${c.season === game.seasonName() ? ' ★' : ''}`, a.x + 30, a.y + 30, 11, '#6b7a5e');
  }
  // Harvest inventory, wrapped over two lines so it never clips.
  text(ctx, 'HARVEST BASKET', PANEL_X, 424, 13, '#2e4a20', 'left', '800');
  const short = { sunpetal: 'Sunpetal', carrot: 'Carrot', moonberry: 'Moonberry', pumpkin: 'Pumpkin', starmelon: 'Starmelon', goldturnip: 'Turnip' };
  const basketLine = (ids) => ids.map((id) => `${short[id]} ${game.harvested[id] || 0}`).join('   ·   ');
  text(ctx, basketLine(['sunpetal', 'carrot', 'moonberry']), PANEL_X, 442, 12, '#2e4a20');
  text(ctx, basketLine(['pumpkin', 'starmelon', 'goldturnip']), PANEL_X, 460, 12, '#2e4a20');
  // Shop.
  text(ctx, 'GARDEN SHOP', PANEL_X, 484, 13, '#2e4a20', 'left', '800');
  for (let i = 0; i < SHOP.length; i++) {
    const s = SHOP[i];
    const a = areas.shop[i];
    const owned = game.upgrades[s.id];
    ctx.fillStyle = owned ? '#d7ffb0' : '#fff';
    rr(ctx, a.x, a.y, a.w, a.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(46,74,32,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, owned ? `✓ ${s.name}` : `${s.name} — 🪙${s.price}`, a.x + 10, a.y + 18, 13, '#2e4a20');
    text(ctx, s.blurb, a.x + 200, a.y + 18, 11, '#6b7a5e');
  }

  // ---- bottom bar: message, day progress, end day ----
  ctx.fillStyle = 'rgba(46, 74, 32, 0.92)';
  rr(ctx, 0, 700, W, 100, 0); ctx.fill();
  const endBtn = areas.endDay;
  ctx.fillStyle = '#ff9f1c';
  rr(ctx, endBtn.x, endBtn.y, endBtn.w, endBtn.h, 10); ctx.fill();
  text(ctx, '🌙 End Day', endBtn.x + 75, endBtn.y + 23, 16, '#fff', 'center', '800');
  // Day progress bar.
  const frac = 1 - game.dayTimer / 60;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 220, 728, 620, 16, 8); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  rr(ctx, 220, 728, 620 * frac, 16, 8); ctx.fill();
  text(ctx, `Day ${game.day} ends in ${Math.max(0, Math.ceil(game.dayTimer))}s`, 530, 736, 13, '#e8f7d9', 'center');
  text(ctx, game.message, 220, 772, 15, '#ffffff');
  text(ctx, 'Keys: 1–6 tools · Space end day · M mute', 880, 772, 12, '#b9d9a0', 'left');

  // Particles and floaters.
  for (const pt of game.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    text(ctx, f.text, f.x, f.y, 17, f.color, 'center', '800');
  }
  ctx.globalAlpha = 1;

  // Rain overlay.
  if (game.weather === 'rain' && !game.over) {
    ctx.strokeStyle = 'rgba(120,170,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 97 + t * 220) % (W + 40)) - 20;
      const ry = ((i * 53 + t * 520) % H);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }

  // ---- the watering can in hand (cursor) ----
  if (!game.over && ui.mouseIn) {
    if (game.selectedTool === 'water') {
      drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1);
    } else {
      ctx.fillStyle = 'rgba(46,74,32,0.85)';
      ctx.beginPath(); ctx.arc(ui.mouse.x, ui.mouse.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ui.mouse.x, ui.mouse.y, 9, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // ---- title / game over overlay ----
  if (game.over) {
    ctx.fillStyle = 'rgba(20, 40, 16, 0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    rr(ctx, 340, 150, 600, 470, 20); ctx.fill();
    text(ctx, game.won ? '🌻 THE YEAR IS DONE!' : '🥀 OUT OF HEARTS', 640, 210, 36, '#2e4a20', 'center', '800');
    text(ctx, `FINAL SCORE  ${game.score}`, 640, 280, 30, '#e07b39', 'center', '800');
    text(ctx, `Coins earned: ${game.coins}   •   Crops harvested: ${game.stats.harvested}`, 640, 330, 18, '#2e4a20', 'center');
    text(ctx, `Planted ${game.stats.planted} · Watered ${game.stats.watered} · Weeds pulled ${game.stats.weedsPulled} · Aphids caught ${game.stats.pestsCaught}`, 640, 364, 15, '#6b7a5e', 'center');
    text(ctx, game.won
      ? 'You kept the garden blooming through all four seasons.'
      : 'The garden rests. A new season is only a click away.', 640, 410, 16, '#2e4a20', 'center');
    text(ctx, 'Thanks for playing Sprout Hollow!', 640, 450, 16, '#2e4a20', 'center');
    const rb = areas.restart;
    ctx.fillStyle = '#ff9f1c';
    rr(ctx, rb.x, rb.y, rb.w, rb.h, 12); ctx.fill();
    text(ctx, '↻  Play Again', rb.x + rb.w / 2, rb.y + 27, 18, '#fff', 'center', '800');
    text(ctx, 'or press R to restart', 640, 640, 14, '#e8f7d9', 'center');
  }
}
