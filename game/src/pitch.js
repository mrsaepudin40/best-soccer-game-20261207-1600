// Lantern Park at night: floodlit pitch, marked areas, goals and stands.
import { PITCH, GOAL_H, W, clamp } from "./config.js";
import { crowdRng } from "./rng.js";

const CROWD = [];
{
  const cols = ["#c81e3a", "#ffffff", "#1479d6", "#f2b705", "#9fd8ff", "#e8e3d5"];
  for (let i = 0; i < 900; i++) {
    CROWD.push({
      x: crowdRng(), y: crowdRng(), c: cols[(crowdRng() * cols.length) | 0],
      p: crowdRng() * 6.28,
    });
  }
}
export function drawStands(ctx, excitement, time) {
  ctx.fillStyle = "#0b1626";
  ctx.fillRect(0, 0, W, 800);
  // Stands ring the pitch: top strip under the scoreboard and side banks.
  const banks = [
    { x: 0, y: 62, w: W, h: 34 }, { x: 0, y: 700, w: W, h: 34 },
    { x: 0, y: 96, w: 84, h: 608 }, { x: W - 84, y: 96, w: 84, h: 608 },
  ];
  for (const b of banks) {
    ctx.fillStyle = "#13253f";
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }
  for (const fan of CROWD) {
    const bank = banks[(fan.p * 10 | 0) % banks.length];
    const bounce = Math.sin(time * (2 + excitement * 7) + fan.p * 9) *
      (0.6 + excitement * 3.2);
    ctx.fillStyle = fan.c;
    ctx.globalAlpha = 0.55 + excitement * 0.45;
    ctx.beginPath();
    ctx.arc(bank.x + 6 + fan.x * (bank.w - 12),
      bank.y + 6 + fan.y * (bank.h - 12) + bounce, 2.6, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Advertising boards name the ground and the derby.
  ctx.fillStyle = "rgba(8,20,36,0.92)";
  ctx.fillRect(210, 68, W - 420, 26);
  ctx.fillRect(210, 706, W - 420, 26);
  ctx.strokeStyle = "#f2b705";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(210, 68, W - 420, 26);
  ctx.strokeRect(210, 706, W - 420, 26);
  ctx.fillStyle = "#f5f0df";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LANTERN PARK  •  EMBER DERBY  •  NIGHT MATCH UNDER FLOODLIGHTS",
    W / 2, 88);
  ctx.fillText("EMBER ROVERS  v  AZURE TIDE  •  TWO HALVES  •  WINNER TAKES THE LANTERN",
    W / 2, 724);
}
export function drawPitch(ctx) {
  const p = PITCH;
  // Mowing stripes.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "#1d7a3d" : "#228544";
    ctx.fillRect(p.x + (p.w / 12) * i, p.y, p.w / 12 + 1, p.h);
  }
  // Floodlight glow pools.
  for (const gx of [p.x + 140, p.x + p.w / 2, p.x + p.w - 140]) {
    const g = ctx.createRadialGradient(gx, p.y + p.h / 2, 40, gx, p.y + p.h / 2, 430);
    g.addColorStop(0, "rgba(255,246,200,0.20)");
    g.addColorStop(1, "rgba(255,246,200,0)");
    ctx.fillStyle = g;
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.beginPath();
  ctx.moveTo(p.x + p.w / 2, p.y);
  ctx.lineTo(p.x + p.w / 2, p.y + p.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 86, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 5, 0, 6.29);
  ctx.fill();
  for (const side of [0, 1]) {
    const gx = side ? p.x + p.w : p.x;
    const dir = side ? -1 : 1;
    // Penalty box, six-yard box, penalty spot and arc.
    ctx.strokeRect(Math.min(gx, gx + dir * 168), p.y + p.h / 2 - 170, 168, 340);
    ctx.strokeRect(Math.min(gx, gx + dir * 62), p.y + p.h / 2 - 84, 62, 168);
    ctx.beginPath();
    ctx.arc(gx + dir * 118, p.y + p.h / 2, 4, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + dir * 118, p.y + p.h / 2, 72,
      side ? 2.25 : -0.89, side ? 4.03 : 0.89);
    ctx.stroke();
    drawGoal(ctx, gx, dir);
  }
  // Corner arcs: quarter circles inside the pitch only.
  const corners = [
    [p.x, p.y, 0], [p.x + p.w, p.y, Math.PI / 2],
    [p.x + p.w, p.y + p.h, Math.PI], [p.x, p.y + p.h, Math.PI * 1.5],
  ];
  for (const [cx, cy, start] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 16, start, start + Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = "#f2b705";
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, 6.29);
    ctx.fill();
  }
}
function drawGoal(ctx, gx, dir) {
  const cy = PITCH.y + PITCH.h / 2;
  const depth = 34;
  const x0 = Math.min(gx, gx - dir * depth);
  ctx.fillStyle = "rgba(240,248,255,0.30)";
  ctx.fillRect(x0, cy - GOAL_H / 2, depth, GOAL_H);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x0 + (depth / 4) * i, cy - GOAL_H / 2);
    ctx.lineTo(x0 + (depth / 4) * i, cy + GOAL_H / 2);
    ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x0, cy - GOAL_H / 2 + (GOAL_H / 6) * i);
    ctx.lineTo(x0 + depth, cy - GOAL_H / 2 + (GOAL_H / 6) * i);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.strokeRect(x0, cy - GOAL_H / 2, depth, GOAL_H);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(gx, cy - GOAL_H / 2, 5, 0, 6.29);
  ctx.arc(gx, cy + GOAL_H / 2, 5, 0, 6.29);
  ctx.fill();
}
export const pitchClamp = (v, axis) => axis === "x"
  ? clamp(v, PITCH.x - 30, PITCH.x + PITCH.w + 30)
  : clamp(v, PITCH.y - 20, PITCH.y + PITCH.h + 20);
