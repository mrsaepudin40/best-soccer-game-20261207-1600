// Players: formation homes, movement, stamina, pressing and support runs.
import { CLUBS, FORMATION, PITCH, TUNING, clamp, dist } from "./config.js";

export function homeOf(player, attackDir) {
  const f = FORMATION[player.slot];
  const depth = attackDir > 0 ? f.x : 1 - f.x;
  return {
    x: PITCH.x + depth * PITCH.w,
    y: PITCH.y + f.y * PITCH.h,
  };
}
export function makeTeams(attackDir) {
  const players = [];
  for (let team = 0; team < 2; team++) {
    const dir = team === 0 ? attackDir : -attackDir;
    FORMATION.forEach((f, slot) => {
      const p = {
        team, slot, role: f.role, num: f.num,
        name: CLUBS[team].names[slot],
        x: 0, y: 0, vx: 0, vy: 0, face: dir, stamina: 1,
        slide: 0, dive: 0, kickCd: 0, aiCd: slot * 0.13,
      };
      const home = homeOf(p, dir);
      p.x = home.x; p.y = home.y;
      players.push(p);
    });
  }
  return players;
}
export function resetKickoff(G, kickTeam) {
  G.players = makeTeams(G.attackDir);
  const fw = G.players.find((p) => p.team === kickTeam && p.slot === 5);
  fw.x = PITCH.x + PITCH.w / 2 - (kickTeam === 0 ? G.attackDir : -G.attackDir) * 18;
  fw.y = PITCH.y + PITCH.h / 2;
  G.ball.x = PITCH.x + PITCH.w / 2;
  G.ball.y = PITCH.y + PITCH.h / 2;
  G.ball.vx = 0; G.ball.vy = 0; G.ball.z = 0; G.ball.owner = fw;
  G.ball.receiver = null; G.ball.shotBy = null; G.ball.trail = [];
  G.controlled = G.players.find((p) => p.team === 0 && p.slot === 5);
  if (kickTeam !== 0) {
    G.controlled = nearestOutfield(G, 0, G.ball);
  }
}
export function nearestOutfield(G, team, point, exclude) {
  let best = null, bd = 1e9;
  for (const p of G.players) {
    if (p.team !== team || p.slot === 0 || p === exclude) continue;
    const d = dist(p, point);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
export function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) { p.vx *= 0.8; p.vy *= 0.8; return d; }
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  p.vx = (dx / d) * s; p.vy = (dy / d) * s;
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (Math.abs(dx) > 2) p.face = dx > 0 ? 1 : -1;
  return d;
}
// One AI brain for both teams: shape, press, support, keeper positioning.
export function updateAI(G, dt, actions) {
  const ball = G.ball;
  const ownerTeam = ball.owner ? ball.owner.team : -1;
  for (const p of G.players) {
    if (p === G.controlled && p.team === 0 && !G.autoplay) continue;
    if (ball.owner === p) { carrierAI(G, p, dt, actions); continue; }
    const dir = p.team === 0 ? G.attackDir : -G.attackDir;
    const home = homeOf(p, dir);
    // The whole shape slides toward the ball: holding shape, not chasing.
    const shiftX = (ball.x - (PITCH.x + PITCH.w / 2)) * 0.34;
    const shiftY = (ball.y - (PITCH.y + PITCH.h / 2)) * 0.22;
    let tx = home.x + shiftX, ty = home.y + shiftY;
    let speed = TUNING.aiSpeed * (0.72 + p.stamina * 0.38);
    if (p.slot === 0) {
      // Keeper guards the line, tracking the ball across the goal mouth.
      const gx = dir > 0 ? PITCH.x + 26 : PITCH.x + PITCH.w - 26;
      tx = gx;
      ty = PITCH.y + PITCH.h / 2 +
        clamp((ball.y - (PITCH.y + PITCH.h / 2)) * 0.24, -40, 40);
      speed = 215;
    } else if (ownerTeam !== p.team && ownerTeam !== -1) {
      // Pressing: nearest two close the carrier, the rest hold shape.
      const mates = G.players
        .filter((q) => q.team === p.team && q.slot !== 0)
        .sort((a, b) => dist(a, ball) - dist(b, ball));
      const rank = mates.indexOf(p);
      if (rank === 0) { tx = ball.x; ty = ball.y; speed = TUNING.pressSpeed; }
      else if (rank === 1) {
        tx = (ball.x + home.x) / 2; ty = (ball.y + home.y) / 2;
        speed = TUNING.pressSpeed * 0.86;
      }
    } else if (ownerTeam === p.team) {
      // Support run: forwards stretch beyond the ball, midfield offers.
      if (p.slot >= 5) tx += dir * 120;
      else if (p.slot >= 3) tx += dir * 46;
    }
    const tired = p.stamina < 0.3 ? 0.78 : 1;
    moveToward(p, tx, ty, speed * tired, dt);
    p.stamina = clamp(p.stamina + TUNING.staminaRecover * dt * 0.55, 0, 1);
  }
}
function carrierAI(G, p, dt, actions) {
  const dir = p.team === 0 ? G.attackDir : -G.attackDir;
  const goalX = dir > 0 ? PITCH.x + PITCH.w : PITCH.x;
  const goal = { x: goalX, y: PITCH.y + PITCH.h / 2 };
  p.aiCd -= dt;
  const dGoal = dist(p, goal);
  const pressure = G.players.some((q) =>
    q.team !== p.team && q.slot !== 0 && dist(q, p) < 74);
  if (p.aiCd <= 0) {
    p.aiCd = 0.55 + ((p.slot * 37) % 10) / 22;
    if (dGoal < 300 && (p.team === 1 || G.autoplay)) {
      actions.shoot(G, p, clamp(1.15 - dGoal / 380, 0.35, 0.95));
      return;
    }
    if (pressure || dGoal > 560) {
      const mate = actions.bestPassTarget(G, p);
      if (mate && (pressure || mate.x * dir > p.x * dir)) {
        actions.pass(G, p, mate);
        return;
      }
    }
  }
  // Dribble at goal, veering away from the nearest presser.
  let ty = goal.y + Math.sin(G.time * 1.7 + p.slot) * 60;
  const near = nearestOutfield(G, 1 - p.team, p);
  if (near && dist(near, p) < 90) ty += p.y < near.y ? -120 : 120;
  ty = clamp(ty, PITCH.y + 36, PITCH.y + PITCH.h - 36);
  moveToward(p, goal.x, ty, TUNING.aiSpeed * 0.94, dt);
  p.stamina = clamp(p.stamina - TUNING.staminaDrain * dt * 0.4, 0, 1);
}
export function updateBodies(G, dt) {
  for (const p of G.players) {
    p.kickCd = Math.max(0, p.kickCd - dt);
    p.slide = Math.max(0, p.slide - dt);
    p.dive = Math.max(0, p.dive - dt);
    p.x = clamp(p.x, PITCH.x - 26, PITCH.x + PITCH.w + 26);
    p.y = clamp(p.y, PITCH.y - 14, PITCH.y + PITCH.h + 14);
  }
  // Gentle separation so shirts never stack into one blob.
  for (let i = 0; i < G.players.length; i++) {
    for (let j = i + 1; j < G.players.length; j++) {
      const a = G.players[i], b = G.players[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < 25) {
        const push = (25 - d) / 2;
        a.x -= (dx / d) * push; a.y -= (dy / d) * push;
        b.x += (dx / d) * push; b.y += (dy / d) * push;
      }
    }
  }
}
