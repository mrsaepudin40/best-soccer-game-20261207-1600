// EMBER DERBY tuning, palette, clubs and formations.
export const W = 1280;
export const H = 800;
export const PITCH = { x: 92, y: 104, w: 1096, h: 592 };
export const GOAL_H = 132;
export const HALF_SECONDS = 180;
export const CLUBS = [
  {
    name: "EMBER ROVERS", short: "EMBER", badge: "ER",
    shirt: "#c81e3a", shirt2: "#ffffff", shorts: "#ffffff",
    socks: "#c81e3a", skin: "#8a5a3b", keeper: "#f2b705",
    names: ["Vale", "Osei", "Marsh", "Ivers", "Kade", "Renn", "Solace"],
  },
  {
    name: "AZURE TIDE", short: "AZURE", badge: "AT",
    shirt: "#1479d6", shirt2: "#0b2a5b", shorts: "#0b2a5b",
    socks: "#7fd0ff", skin: "#c98d5f", keeper: "#19c37d",
    names: ["Brine", "Costa", "Harbor", "Moss", "Quill", "Tern", "Wade"],
  },
];
// 7-a-side shape: goalkeeper, two defenders, two midfielders, two forwards.
// x is depth from own goal (0..1), y is width across the pitch (0..1).
export const FORMATION = [
  { role: "GK", x: 0.045, y: 0.50, num: 1 },
  { role: "DF", x: 0.22, y: 0.26, num: 4 },
  { role: "DF", x: 0.22, y: 0.74, num: 5 },
  { role: "MF", x: 0.42, y: 0.34, num: 8 },
  { role: "MF", x: 0.42, y: 0.66, num: 10 },
  { role: "FW", x: 0.64, y: 0.30, num: 9 },
  { role: "FW", x: 0.64, y: 0.70, num: 11 },
];
export const TUNING = {
  walk: 168, sprint: 252, aiSpeed: 158, pressSpeed: 196,
  ballFriction: 0.55, passSpeed: 520, shotBase: 430, shotTop: 860,
  tackleRange: 46, pickupRange: 24, staminaDrain: 0.16,
  staminaRecover: 0.07, keeperReach: 27,
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a, b, t) => a + (b - a) * t;
