// Ball physics: dribble glue, travelling passes, rising shots, goals.
import { PITCH, GOAL_H, TUNING, clamp, dist } from "./config.js";

export function makeBall() {
  return {
    x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2,
    vx: 0, vy: 0, z: 0, vz: 0, owner: null, receiver: null,
    shotBy: null, lastTouch: null, trail: [], spin: 0,
  };
}
export function updateBall(G, dt, events) {
  const b = G.ball;
  b.trail.push({ x: b.x, y: b.y, z: b.z });
  if (b.trail.length > 16) b.trail.shift();
  if (b.owner) {
    const o = b.owner;
    const lead = 20;
    const tx = o.x + (o.vx ? (o.vx / 220) * lead : o.face * lead);
    const ty = o.y + (o.vy ? (o.vy / 220) * lead : 0) + 8;
    b.x += (tx - b.x) * Math.min(1, dt * 14);
    b.y += (ty - b.y) * Math.min(1, dt * 14);
    b.vx = o.vx; b.vy = o.vy; b.z = 0;
    b.spin += dt * 6;
    return;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z = Math.max(0, b.z + b.vz * dt);
  b.vz -= 520 * dt;
  if (b.z === 0) b.vz = 0;
  const fr = Math.pow(TUNING.ballFriction, dt);
  b.vx *= fr; b.vy *= fr;
  b.spin += dt * Math.hypot(b.vx, b.vy) * 0.04;
  const cy = PITCH.y + PITCH.h / 2;
  const inMouth = Math.abs(b.y - cy) < GOAL_H / 2 && b.z < 46;
  if ((b.x < PITCH.x - 12 || b.x > PITCH.x + PITCH.w + 12) && inMouth) {
    events.goal(b.x < PITCH.x ? 1 : 0);
    return;
  }
  // Posts bounce the ball back into play.
  for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [cy - GOAL_H / 2, cy + GOAL_H / 2]) {
      if (Math.hypot(b.x - gx, b.y - py) < 11) {
        b.vx = -b.vx * 0.72; b.vy += (b.y < py ? -90 : 90);
        events.post();
      }
    }
  }
  // Keeper save: a diving keeper parries shots that come within reach.
  if (b.shotBy) {
    for (const p of G.players) {
      if (p.slot !== 0 || p.team === b.shotBy.team) continue;
      const pace = Math.hypot(b.vx, b.vy);
      const reach = pace > 540 && b.z > 16 ? 13 : TUNING.keeperReach;
      if (dist(p, b) < reach && b.z < 52) {
        p.dive = 0.55;
        b.vx = -b.vx * 0.34;
        b.vy = (b.y < cy ? -1 : 1) * (150 + Math.abs(b.vy) * 0.3);
        b.shotBy = null; b.receiver = null;
        events.save(p);
        return;
      }
    }
  }
  // Reception: the named receiver (or any close player) collects it.
  const speed = Math.hypot(b.vx, b.vy);
  for (const p of G.players) {
    if (p.kickCd > 0) continue;
    const range = p === b.receiver ? 30 : TUNING.pickupRange;
    if (dist(p, b) < range && b.z < 30 && speed < 640) {
      if (b.shotBy && p.team !== b.shotBy.team && p.slot !== 0) continue;
      b.owner = p; b.receiver = null; b.shotBy = null;
      b.lastTouch = p;
      events.collect(p);
      return;
    }
  }
  // Out of play: throw-in or goal kick, possession to the other side.
  if (b.y < PITCH.y - 16 || b.y > PITCH.y + PITCH.h + 16 ||
      b.x < PITCH.x - 44 || b.x > PITCH.x + PITCH.w + 44) {
    events.outOfPlay();
  }
  b.x = clamp(b.x, PITCH.x - 60, PITCH.x + PITCH.w + 60);
  b.y = clamp(b.y, PITCH.y - 40, PITCH.y + PITCH.h + 40);
}
