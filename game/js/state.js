// Sunnypatch Garden: game state and rules.
import { CROPS, CROP_ORDER, SEASONS, SEASON_LENGTH, seasonOf, dayInSeason, sellValue } from "./crops.js";
import { BEDS, PLOTS_PER_BED } from "./layout.js";
export { BEDS, PLOTS_PER_BED };

export const PLOT_COUNT = BEDS * PLOTS_PER_BED;
export const GOAL_COINS = 150;
export const GOAL_DAY = 30;
export function newGame() {
  return {
    coins: 14, day: 1, tool: "can", selectedSeed: "sunspout",
    seeds: { sunspout: 4, moonberry: 3, starmelon: 2 },
    harvest: { sunspout: 0, moonberry: 0, starmelon: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => ({ crop: null, growth: 0, water: 0 })),
    message: "Welcome to Sunnypatch! Pick a seed, plant it, water it, harvest it.",
    goalWon: false, dayLog: [], particles: [],
  };
}
export function isMature(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].growDays;
}
export function growthStage(plot) {
  if (plot.crop === null) return -1;
  if (isMature(plot)) return 3;
  return Math.min(2, Math.floor((plot.growth / CROPS[plot.crop].growDays) * 3));
}
export function seasonDayLabel(state) {
  return seasonOf(state.day).name + " · Day " + dayInSeason(state.day) + " / " + SEASON_LENGTH;
}
export function plantSeed(state, i) {
  const plot = state.plots[i];
  if (plot.crop !== null) return false;
  if (state.seeds[state.selectedSeed] <= 0) { state.message = "Out of " + CROPS[state.selectedSeed].name + " seeds — press B to buy more."; return false; }
  state.seeds[state.selectedSeed] -= 1;
  plot.crop = state.selectedSeed; plot.growth = 0; plot.water = 0;
  state.message = "Planted a " + CROPS[plot.crop].name + " seed. Water it so it can grow!";
  return true;
}
export function waterPlot(state, i) {
  const plot = state.plots[i];
  if (plot.crop === null) { state.message = "Nothing planted here yet — pick a seed first."; return false; }
  if (plot.water >= 2) { state.message = "This soil is already soaked."; return false; }
  plot.water = 2;
  spawnDrops(state, i);
  state.message = "Watered the " + CROPS[plot.crop].name + ". It will grow overnight.";
  return true;
}
export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (!isMature(plot)) return false;
  const value = sellValue(plot.crop, state.day);
  state.coins += value;
  state.harvest[plot.crop] += 1;
  state.message = "Harvested a " + CROPS[plot.crop].name + " for " + value + " coins!";
  plot.crop = null; plot.growth = 0; plot.water = 0;
  if (state.coins >= GOAL_COINS && !state.goalWon) { state.goalWon = true; state.message += " Golden Trowel earned!"; }
  return true;
}
export function buySeed(state, id) {
  const cropId = id || state.selectedSeed;
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) { state.message = "Not enough coins for " + crop.name + " seeds (" + crop.seedCost + " coins)."; return false; }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.message = "Bought a " + crop.name + " seed for " + crop.seedCost + " coins.";
  return true;
}
export function endDay(state) {
  const season = seasonOf(state.day);
  const winter = season.name === "Winter";
  let grew = 0, thirsty = 0;
  for (const plot of state.plots) {
    if (plot.crop === null) continue;
    if (plot.water > 0) {
      if (!winter || plot.growth % 2 === 0) { plot.growth += 1; grew += 1; }
      plot.water = Math.max(0, plot.water - 1);
    } else { thirsty += 1; }
  }
  const oldSeason = season.name;
  state.day += 1;
  const newSeason = seasonOf(state.day);
  let note = "Day " + state.day + ": " + grew + " crop" + (grew === 1 ? "" : "s") + " grew";
  if (thirsty > 0) note += ", " + thirsty + " thirsty (water them!)";
  if (newSeason.name !== oldSeason) {
    state.seeds[newSeason.favorite] += 2;
    note += ". " + newSeason.name + " arrives! +2 free " + CROPS[newSeason.favorite].name + " seeds";
  }
  state.message = note + ".";
  state.dayLog.push({ day: state.day, grew, thirsty });
}
function spawnDrops(state, i) {
  for (let d = 0; d < 6; d++) {
    state.particles.push({ plot: i, dx: (d - 2.5) * 9, dy: -8 - d * 3, life: 1 });
  }
}
export function totalHarvest(state) {
  return CROP_ORDER.reduce((n, id) => n + state.harvest[id], 0);
}

