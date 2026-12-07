// Passing lanes, charged shooting, slide tackles and player switching.
import { PITCH, GOAL_H, TUNING, clamp, dist } from "./config.js";
import { nearestOutfield } from "./players.js";
import { sfx } from "./audio.js";

export function bestPassTarget(G, from) {
  const dir = from.team === 0 ? G.attackDir : -G.attackDir;
  let best = null, bestScore = -1e9;
  for (const p of G.players) {
    if (p.team !== from.team || p === from || p.slot === 0) continue;
    const d = dist(from, p);
    if (d < 60 || d > 560) continue;
    const advance = (p.x - from.x) * dir;
    let openness = 400;
    for (const q of G.players) {
      if (q.team !== from.team) openness = Math.min(openness, dist(q, p));
    }
    // Reward forward, open receivers; a through-ball beats the press.
    const score = advance * 1.4 + openness * 1.1 - d * 0.32 +
      (p.slot >= 5 ? 70 : 0);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best;
}
export function passLane(G, from) {
  const target = bestPassTarget(G, from);
  return target ? { from, to: target } : null;
}
export function pass(G, from, to) {
  if (!to || G.ball.owner !== from) return false;
  const dir = from.team === 0 ? G.attackDir : -G.attackDir;
  // Lead the runner: the ball travels to where the receiver will be.
  const lead = clamp(dist(from, to) / TUNING.passSpeed, 0, 1);
  const tx = to.x + to.vx * lead * 0.7 + dir * 14;
  const ty = to.y + to.vy * lead * 0.7;
  const d = Math.hypot(tx - G.ball.x, ty - G.ball.y) || 1;
  const speed = clamp(d * 1.55, 330, TUNING.passSpeed + 130);
  G.ball.vx = ((tx - G.ball.x) / d) * speed;
  G.ball.vy = ((ty - G.ball.y) / d) * speed;
  G.ball.z = 0; G.ball.vz = 0;
  G.ball.owner = null; G.ball.receiver = to; G.ball.shotBy = null;
  G.ball.lastTouch = from;
  from.kickCd = 0.35;
  G.stats.passes[from.team]++;
  G.message = `${from.name} slips it to ${to.name}`;
  G.messageT = 1.6;
  if (from.team === 0) G.controlled = to;
  sfx.pass();
  return true;
}
export function shoot(G, from, power) {
  if (G.ball.owner !== from) return false;
  const dir = from.team === 0 ? G.attackDir : -G.attackDir;
  const goalX = dir > 0 ? PITCH.x + PITCH.w + 16 : PITCH.x - 16;
  const cy = PITCH.y + PITCH.h / 2;
  // Aim at the far corner from the keeper, wider with more charge.
  const corner = (from.y < cy ? 1 : -1) * (GOAL_H / 2 - 9);
  const aimY = cy + corner * (0.82 + power * 0.18);
  const d = Math.hypot(goalX - G.ball.x, aimY - G.ball.y) || 1;
  const speed = TUNING.shotBase + (TUNING.shotTop - TUNING.shotBase) * power;
  G.ball.vx = ((goalX - G.ball.x) / d) * speed;
  G.ball.vy = ((aimY - G.ball.y) / d) * speed;
  G.ball.z = 2;
  G.ball.vz = 34 + power * 128; // rises, but stays under the bar in the box
  G.ball.owner = null; G.ball.receiver = null;
  G.ball.shotBy = from; G.ball.lastTouch = from;
  from.kickCd = 0.4;
  G.stats.shots[from.team]++;
  G.message = power > 0.72 ? `${from.name} unleashes one!` :
    `${from.name} shoots`;
  G.messageT = 1.6;
  sfx.kick(power);
  return true;
}
export function slideTackle(G, p) {
  if (p.slide > 0) return false;
  p.slide = 0.5;
  p.x += p.face * 26;
  const owner = G.ball.owner;
  sfx.tackle();
  G.fx.push({ kind: "dust", x: p.x, y: p.y + 10, t: 0, life: 0.5 });
  if (owner && owner.team !== p.team && dist(p, owner) < TUNING.tackleRange) {
    G.ball.owner = null; G.ball.receiver = null; G.ball.shotBy = null;
    G.ball.vx = p.face * 190;
    G.ball.vy = (G.ball.y < owner.y ? -1 : 1) * 90;
    owner.kickCd = 0.6;
    G.message = `${p.name} wins it with a slide tackle!`;
    G.messageT = 1.8;
    return true;
  }
  G.message = `${p.name} slides in`;
  G.messageT = 1.0;
  return false;
}
export function switchPlayer(G) {
  const next = nearestOutfield(G, 0, G.ball, G.controlled);
  if (next) {
    G.controlled = next;
    G.message = `You are ${next.name} (#${next.num} ${next.role})`;
    G.messageT = 1.2;
  }
}
export function stealCheck(G, dt) {
  // A presser who reaches the carrier shoulder-to-shoulder can nick it.
  const owner = G.ball.owner;
  if (!owner) return;
  for (const p of G.players) {
    if (p.team === owner.team || p.slot === 0 || p.kickCd > 0) continue;
    if (dist(p, owner) < 21 && owner.kickCd <= 0) {
      G.ball.owner = p;
      G.ball.lastTouch = p;
      owner.kickCd = 0.7;
      G.message = `${p.name} steals possession`;
      G.messageT = 1.4;
      if (p.team === 0) G.controlled = p;
      return;
    }
  }
}
