// Sunnypatch Garden: tiny synthesized sounds.
let audioCtx = null;
function ctx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
export function tone(freq, durMs, type, vol) {
  try {
    const ac = ctx();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.value = vol || 0.08;
    o.connect(g); g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + durMs / 1000);
  } catch (e) { /* sound is optional */ }
}
export function blipPlant() { tone(520, 90, "triangle", 0.07); }
export function blipWater() { tone(880, 70, "sine", 0.05); tone(660, 90, "sine", 0.05); }
export function blipHarvest() { tone(392, 80, "triangle", 0.08); tone(523, 110, "triangle", 0.08); }
export function blipCoin() { tone(1046, 70, "square", 0.04); tone(1318, 120, "square", 0.04); }
export function blipDay() { tone(330, 120, "triangle", 0.06); tone(440, 160, "triangle", 0.06); }
export function blipError() { tone(180, 120, "sawtooth", 0.04); }

