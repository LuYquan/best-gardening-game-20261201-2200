// Sunnypatch Garden: garden bed and plot geometry.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TOP_BAR_H = 60;
export const BEDS = 3;
export const PLOTS_PER_BED = 4;
export const SIDEBAR = { x: 10, y: 68, w: 224, h: 596 };
export const GARDEN = { x: 244, y: 68, w: 776, h: 596 };
export const CALENDAR = { x: 1030, y: 68, w: 240, h: 596 };
export const BOTTOM_BAR = { x: 10, y: 672, w: 1260, h: 40 };
export const BED_GAP = 16;
export const BED_H = 182;
export function gardenRect() { return { ...GARDEN }; }
export function sidebarRect() { return { ...SIDEBAR }; }
export function calendarRect() { return { ...CALENDAR }; }
export function bedRect(bed) {
  return { x: GARDEN.x, y: GARDEN.y + bed * (BED_H + BED_GAP), w: GARDEN.w, h: BED_H };
}
export function plotRect(i) {
  const bed = Math.floor(i / PLOTS_PER_BED);
  const slot = i % PLOTS_PER_BED;
  const b = bedRect(bed);
  const pad = 14;
  const gap = 10;
  const w = (b.w - pad * 2 - gap * (PLOTS_PER_BED - 1)) / PLOTS_PER_BED;
  return { x: b.x + pad + slot * (w + gap), y: b.y + 16, w, h: b.h - 32 };
}
export function seedCardRect(i) {
  const s = sidebarRect();
  return { x: s.x + 10, y: 190 + i * 62, w: s.w - 20, h: 54 };
}
export function canButtonRect() {
  const s = sidebarRect();
  return { x: s.x + 10, y: s.y + 32, w: s.w - 20, h: 56 };
}
export function endDayButtonRect() {
  return { x: 1108, y: 10, w: 152, h: 40 };
}
export function pointInRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
