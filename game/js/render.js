// Sunnypatch Garden: all canvas drawing.
import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason, sellValue } from "./crops.js";
import { BEDS, PLOTS_PER_BED, GOAL_COINS, GOAL_DAY, isMature, growthStage, seasonDayLabel, totalHarvest } from "./state.js";
import { VIEW_W, VIEW_H, TOP_BAR_H, BOTTOM_BAR, bedRect, plotRect, sidebarRect, calendarRect, endDayButtonRect, seedCardRect, canButtonRect } from "./layout.js";
const INK = "#3a2c1c";
const PANEL = "#fff8e7";
const PANEL_EDGE = "#c9a86a";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
function panel(ctx, r, fill) {
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = fill || PANEL;
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
}
export function drawGame(ctx, state, ui, now) {
  ctx.fillStyle = "#f7efdc";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, state);
  drawSidebar(ctx, state, ui);
  drawBeds(ctx, state, ui);
  drawCalendar(ctx, state);
  drawBottomBar(ctx, state);
  drawParticles(ctx, state, now);
  drawCursorTool(ctx, state, ui, now);
  if (state.goalWon) drawGoalBanner(ctx, state);
}
function drawTopBar(ctx, state) {
  ctx.fillStyle = "#5b4632";
  ctx.fillRect(0, 0, VIEW_W, TOP_BAR_H);
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("Sunnypatch Garden", 18, 31);
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(seasonDayLabel(state), 640, 22);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#ffe9a8";
  ctx.fillText("Day " + state.day + " of the year", 640, 45);
  drawCoin(ctx, 830, 30, 11);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(state.coins + " coins", 848, 31);
  const eb = endDayButtonRect();
  rr(ctx, eb.x, eb.y, eb.w, eb.h, 10);
  ctx.fillStyle = "#e8a13c";
  ctx.fill();
  ctx.fillStyle = "#3a2c1c";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("End Day  (E)", eb.x + eb.w / 2, eb.y + eb.h / 2 + 1);
}
function drawCoin(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = "#f6c945";
  ctx.fill();
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#8a6508";
  ctx.font = "bold " + (r + 2) + "px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("C", x, y + 1);
}
function drawSidebar(ctx, state, ui) {
  const s = sidebarRect();
  panel(ctx, s);
  ctx.fillStyle = INK;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("Tools", s.x + 12, s.y + 26);
  drawCanButton(ctx, state, ui);
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText("Seeds  (click to select)", s.x + 12, s.y + 110);
  for (let i = 0; i < CROP_ORDER.length; i++) drawSeedCard(ctx, state, i);
  drawHarvestBox(ctx, state, s);
}
function drawCanButton(ctx, state, ui) {
  const r = canButtonRect();
  const active = state.tool === "can";
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = active ? "#bfe3ff" : "#eef3e2";
  ctx.fill();
  ctx.strokeStyle = active ? "#2f7fc2" : "#9db08a";
  ctx.lineWidth = active ? 3 : 2;
  ctx.stroke();
  drawWateringCan(ctx, r.x + 26, r.y + 28, 1);
  ctx.fillStyle = INK;
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("Watering can  (W)", r.x + 52, r.y + 20);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#5a4a33";
  ctx.fillText(active ? "in hand — click a bed" : "click to pick it up", r.x + 52, r.y + 40);
}
function drawSeedCard(ctx, state, i) {
  const id = CROP_ORDER[i];
  const crop = CROPS[id];
  const r = seedCardRect(i);
  const selected = state.tool === "seed" && state.selectedSeed === id;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = selected ? "#fff1b8" : "#ffffff";
  ctx.fill();
  ctx.strokeStyle = selected ? "#c98f1b" : "#c9a86a";
  ctx.lineWidth = selected ? 3 : 1.5;
  ctx.stroke();
  drawMiniPlant(ctx, r.x + 24, r.y + 40, crop, 1);
  ctx.fillStyle = INK;
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText((i + 1) + ". " + crop.name, r.x + 52, r.y + 16);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#5a4a33";
  const val = sellValue(id, state.day);
  ctx.fillText("seeds: " + state.seeds[id] + "  ·  " + crop.growDays + "d  ·  sells " + val + "c", r.x + 52, r.y + 36);
}
function drawHarvestBox(ctx, state, s) {
  ctx.fillStyle = INK;
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("Harvest basket", s.x + 12, s.y + 330);
  rr(ctx, s.x + 10, s.y + 340, s.w - 20, 118, 10);
  ctx.fillStyle = "#f3ead2";
  ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = "15px Georgia, serif";
  ctx.textAlign = "left";
  let y = s.y + 366;
  for (const id of CROP_ORDER) {
    drawMiniPlant(ctx, s.x + 28, y - 5, CROPS[id], 0);
    ctx.fillText(CROPS[id].name + ": " + state.harvest[id] + " picked", s.x + 48, y);
    y += 30;
  }
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("Total picked: " + totalHarvest(state), s.x + 12, s.y + 448);
}
function drawBeds(ctx, state, ui) {
  for (let b = 0; b < BEDS; b++) {
    const r = bedRect(b);
    rr(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fillStyle = "#8a6b45";
    ctx.fill();
    ctx.fillStyle = "#6b4e2e";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText("Bed " + (b + 1), r.x + 14, r.y + 13);
    for (let s = 0; s < PLOTS_PER_BED; s++) drawPlot(ctx, state, ui, b * PLOTS_PER_BED + s);
  }
}
function drawPlot(ctx, state, ui, i) {
  const plot = state.plots[i];
  const r = plotRect(i);
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  const wet = plot.water > 0;
  ctx.fillStyle = wet ? "#5d4023" : "#7d5a33";
  ctx.fill();
  ctx.strokeStyle = ui.hoverPlot === i ? "#ffd94d" : (ui.focusPlot === i ? "#ffffff" : "#5d4023");
  ctx.lineWidth = ui.hoverPlot === i || ui.focusPlot === i ? 3 : 1.5;
  ctx.stroke();
  drawSoilLines(ctx, r);
  if (plot.crop !== null) drawPlant(ctx, plot, r);
  else {
    ctx.fillStyle = "#a98a5f";
    ctx.font = "13px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("empty soil", r.x + r.w / 2, r.y + r.h / 2);
  }
  if (plot.crop !== null && !isMature(plot) && plot.water === 0) drawThirsty(ctx, r);
  if (plot.crop !== null && isMature(plot)) drawReadyTag(ctx, r);
}
function drawSoilLines(ctx, r) {
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k++) {
    const y = r.y + (r.h / 4) * k;
    ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y); ctx.stroke();
  }
}
function drawPlant(ctx, plot, r) {
  const crop = CROPS[plot.crop];
  const stage = growthStage(plot);
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 18;
  drawMiniPlant(ctx, cx, base, crop, stage);
}
function drawMiniPlant(ctx, cx, baseY, crop, stage) {
  ctx.strokeStyle = crop.leaf;
  ctx.fillStyle = crop.leaf;
  ctx.lineWidth = 3;
  if (stage === 0) {
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 12); ctx.stroke();
    leaf(ctx, cx - 8, baseY - 14, -1, crop.leaf);
    leaf(ctx, cx + 8, baseY - 14, 1, crop.leaf);
    return;
  }
  const h = stage === 1 ? 26 : stage === 2 ? 44 : 58;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - h); ctx.stroke();
  leaf(ctx, cx - 10, baseY - h * 0.45, -1, crop.leaf);
  leaf(ctx, cx + 10, baseY - h * 0.6, 1, crop.leaf);
  if (stage === 2) {
    ctx.fillStyle = crop.bloom;
    ctx.beginPath(); ctx.arc(cx, baseY - h - 4, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 3) drawBloom(ctx, cx, baseY - h - 6, crop);
}
function leaf(ctx, x, y, dir, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 5, dir * 0.6, 0, Math.PI * 2);
  ctx.fill();
}
function drawBloom(ctx, cx, cy, crop) {
  ctx.fillStyle = crop.bloom;
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#7a4a12";
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
}
function drawThirsty(ctx, r) {
  ctx.fillStyle = "#ffb13c";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "right"; ctx.textBaseline = "top";
  ctx.fillText("thirsty!", r.x + r.w - 8, r.y + 8);
}
function drawReadyTag(ctx, r) {
  rr(ctx, r.x + r.w / 2 - 46, r.y + 8, 92, 22, 11);
  ctx.fillStyle = "#2f7d3a";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("READY — click!", r.x + r.w / 2, r.y + 19);
}
function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#5b8fd6";
  ctx.strokeStyle = "#2f5f9e";
  ctx.lineWidth = 2;
  rr(ctx, -14, -10, 26, 20, 5);
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(26, -14); ctx.lineTo(26, -8); ctx.lineTo(12, 2); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(-16, -4, 6, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = "#7db8f0";
  ctx.fillRect(24, -16, 5, 5);
  ctx.fillRect(27, -11, 5, 5);
  ctx.restore();
}
function drawCalendar(ctx, state) {
  const c = calendarRect();
  panel(ctx, c);
  ctx.fillStyle = INK;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("Season calendar", c.x + 12, c.y + 26);
  let y = c.y + 44;
  for (let s = 0; s < SEASONS.length; s++) {
    const season = SEASONS[s];
    const firstDay = s * SEASON_LENGTH + 1;
    const isCurrent = state.day >= firstDay && state.day < firstDay + SEASON_LENGTH;
    ctx.fillStyle = season.tint;
    ctx.fillRect(c.x + 12, y, 10, 10);
    ctx.fillStyle = INK;
    ctx.font = (isCurrent ? "bold " : "") + "16px Georgia, serif";
    ctx.fillText(season.name + (isCurrent ? "  ◀ now" : ""), c.x + 28, y + 10);
    for (let d = 0; d < SEASON_LENGTH; d++) {
      const day = firstDay + d;
      const cx = c.x + 14 + (d % 5) * 42;
      const cy = y + 24 + Math.floor(d / 5) * 26;
      const past = day < state.day;
      const now = day === state.day;
      rr(ctx, cx, cy, 36, 22, 5);
      ctx.fillStyle = now ? "#ffd94d" : past ? "#cfe8b8" : "#ffffff";
      ctx.fill();
      ctx.strokeStyle = now ? "#c98f1b" : "#b9c4a8";
      ctx.lineWidth = now ? 2.5 : 1;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(String(day), cx + 18, cy + 11);
    }
    y += 78;
  }
  const fav = seasonOf(state.day);
  ctx.fillStyle = INK;
  ctx.font = "15px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("This season: " + CROPS[fav.favorite].name, c.x + 12, y + 8);
  ctx.fillText("pays double (" + sellValue(fav.favorite, state.day) + "c).", c.x + 12, y + 30);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#5a4a33";
  ctx.fillText(fav.blurb, c.x + 12, y + 52);
  drawGoal(ctx, state, c, y + 72);
}
function drawGoal(ctx, state, c, y) {
  ctx.fillStyle = INK;
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText("Goal: " + GOAL_COINS + " coins by Day " + GOAL_DAY, c.x + 12, y);
  const frac = Math.min(1, state.coins / GOAL_COINS);
  rr(ctx, c.x + 12, y + 10, c.w - 24, 16, 8);
  ctx.fillStyle = "#e6dcc2";
  ctx.fill();
  rr(ctx, c.x + 12, y + 10, (c.w - 24) * frac, 16, 8);
  ctx.fillStyle = "#e8a13c";
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "13px Georgia, serif";
  ctx.fillText(state.coins + " / " + GOAL_COINS + " coins", c.x + 12, y + 44);
}
function drawBottomBar(ctx, state) {
  panel(ctx, BOTTOM_BAR, "#efe6c8");
  ctx.fillStyle = INK;
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(state.message, BOTTOM_BAR.x + 14, BOTTOM_BAR.y + BOTTOM_BAR.h / 2);
  ctx.textAlign = "right";
  ctx.fillStyle = "#5a4a33";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("1/2/3 seeds · W can · B buy · E end day · click to plant / water / harvest", BOTTOM_BAR.x + BOTTOM_BAR.w - 14, BOTTOM_BAR.y + BOTTOM_BAR.h / 2);
}
function drawParticles(ctx, state, now) {
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    const r = plotRect(p.plot);
    const cx = r.x + r.w / 2 + p.dx;
    const cy = r.y + r.h - 30 + p.dy;
    ctx.fillStyle = "rgba(91, 143, 214, " + p.life + ")";
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
    p.life -= 0.02;
  }
}
function drawCursorTool(ctx, state, ui, now) {
  const bob = Math.sin(now / 300) * 2;
  if (state.tool === "can") {
    drawWateringCan(ctx, ui.mouseX, ui.mouseY + bob, 1.4);
    ctx.fillStyle = "rgba(47, 95, 158, 0.9)";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText("watering can", ui.mouseX + 24, ui.mouseY - 8);
  } else {
    const crop = CROPS[state.selectedSeed];
    drawMiniPlant(ctx, ui.mouseX, ui.mouseY, crop, 1);
    ctx.fillStyle = crop.leaf;
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText(crop.name + " seed", ui.mouseX + 14, ui.mouseY - 8);
  }
}
function drawGoalBanner(ctx, state) {
  rr(ctx, 340, 250, 600, 120, 16);
  ctx.fillStyle = "rgba(255, 248, 231, 0.97)";
  ctx.fill();
  ctx.strokeStyle = "#c98f1b"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#8a6508";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Golden Trowel earned!", 640, 292);
  ctx.fillStyle = INK;
  ctx.font = "18px Georgia, serif";
  ctx.fillText("You reached " + GOAL_COINS + " coins. Keep growing!", 640, 330);
}

