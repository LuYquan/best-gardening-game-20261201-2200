// Sunnypatch Garden: mouse and keyboard input.
import { CROP_ORDER } from "./crops.js";
import { plantSeed, waterPlot, harvestPlot, buySeed, endDay, isMature } from "./state.js";
import { plotRect, seedCardRect, canButtonRect, endDayButtonRect, pointInRect } from "./layout.js";
import { blipPlant, blipWater, blipHarvest, blipCoin, blipDay, blipError } from "./audio.js";
export function createUi() {
  return { mouseX: 640, mouseY: 360, hoverPlot: -1, focusPlot: 0, clickedPlot: -1, flash: null, flashUntil: 0 };
}
export function plotAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    if (pointInRect(x, y, r)) return i;
  }
  return -1;
}
function applyTool(state, ui, i) {
  const plot = state.plots[i];
  if (isMature(plot)) { harvestPlot(state, i); return "harvest"; }
  if (state.tool === "seed") return plantSeed(state, i) ? "plant" : "none";
  return waterPlot(state, i) ? "water" : "none";
}
export function attachInput(canvas, state, ui) {
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ui.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    ui.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    ui.hoverPlot = plotAt(ui.mouseX, ui.mouseY);
  });
  canvas.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    ui.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    ui.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    const p = plotAt(ui.mouseX, ui.mouseY);
    if (p >= 0) { ui.clickedPlot = p; const r = applyTool(state, ui, p); if (r === "plant") blipPlant(); else if (r === "water") blipWater(); else if (r === "harvest") { blipHarvest(); blipCoin(); } else blipError(); return; }
    for (let s = 0; s < CROP_ORDER.length; s++) {
      if (pointInRect(ui.mouseX, ui.mouseY, seedCardRect(s))) { state.selectedSeed = CROP_ORDER[s]; state.tool = "seed"; blipPlant(); return; }
    }
    if (pointInRect(ui.mouseX, ui.mouseY, canButtonRect())) { state.tool = "can"; blipWater(); return; }
    if (pointInRect(ui.mouseX, ui.mouseY, endDayButtonRect())) { endDay(state); blipDay(); return; }
  });
  canvas.addEventListener("pointerleave", () => { ui.hoverPlot = -1; });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "1" || k === "2" || k === "3") { state.selectedSeed = CROP_ORDER[Number(k) - 1]; state.tool = "seed"; blipPlant(); }
    else if (k === "w") { state.tool = "can"; blipWater(); }
    else if (k === "b") { buySeed(state); blipCoin(); }
    else if (k === "e" || k === "enter") { endDay(state); blipDay(); }
    else if (k === "arrowright" || k === "arrowleft" || k === "arrowup" || k === "arrowdown") { moveFocus(state, ui, k); e.preventDefault(); }
    else if (k === " " || k === "spacebar") { const r = applyTool(state, ui, ui.focusPlot); if (r === "plant") blipPlant(); else if (r === "water") blipWater(); else if (r === "harvest") { blipHarvest(); blipCoin(); } e.preventDefault(); }
  });
}
function moveFocus(state, ui, key) {
  let i = ui.focusPlot;
  if (key === "arrowright") i = Math.min(11, i + 1);
  if (key === "arrowleft") i = Math.max(0, i - 1);
  if (key === "arrowdown") i = Math.min(11, i + 4);
  if (key === "arrowup") i = Math.max(0, i - 4);
  ui.focusPlot = i;
}

