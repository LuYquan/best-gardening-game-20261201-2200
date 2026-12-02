// Sunnypatch Garden: crop and season definitions.
export const CROPS = {
  sunspout: { name: "Sunspout", leaf: "#3f9e4d", bloom: "#ffd94d", seedCost: 2, sellPrice: 6, growDays: 2, blurb: "Quick and sunny." },
  moonberry: { name: "Moonberry", leaf: "#5b7bc0", bloom: "#9d8cff", seedCost: 4, sellPrice: 12, growDays: 3, blurb: "Sweet night berries." },
  starmelon: { name: "Starmelon", leaf: "#2f7d3a", bloom: "#7ed491", seedCost: 8, sellPrice: 25, growDays: 5, blurb: "Slow, heavy, worth it." },
};
export const CROP_ORDER = ["sunspout", "moonberry", "starmelon"];
export const SEASONS = [
  { name: "Spring", favorite: "sunspout", tint: "#8fce6e", blurb: "Sunspouts pay double." },
  { name: "Summer", favorite: "moonberry", tint: "#f2c14e", blurb: "Moonberries pay double." },
  { name: "Autumn", favorite: "starmelon", tint: "#e08a4c", blurb: "Starmelons pay double." },
  { name: "Winter", favorite: "sunspout", tint: "#9fc3e8", blurb: "Cold days: crops grow one day slower." },
];
export const SEASON_LENGTH = 10;
export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length];
}
export function dayInSeason(day) { return ((day - 1) % SEASON_LENGTH) + 1; }
export function sellValue(cropId, day) {
  const crop = CROPS[cropId];
  return seasonOf(day).favorite === cropId ? crop.sellPrice * 2 : crop.sellPrice;
}
export function seasonDayLabel(day) {
  return seasonOf(day).name + " · Day " + dayInSeason(day) + " / " + SEASON_LENGTH;
}
