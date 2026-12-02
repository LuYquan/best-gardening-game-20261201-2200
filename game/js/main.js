// Sunnypatch Garden: boot and game loop.
import { newGame } from "./state.js";
import { drawGame } from "./render.js";
import { attachInput, createUi } from "./input.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = newGame();
const ui = createUi();
attachInput(canvas, state, ui);
window.Sunnypatch = { state, ui };
function frame(now) {
  drawGame(ctx, state, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

