// EMBER DERBY — a night soccer derby at Lantern Park.
// Ember Rovers (you, crimson) v Azure Tide (azure), two 3-minute halves.
import { W, H, PITCH, HALF_SECONDS, TUNING, clamp, dist } from "./config.js";
import { installInput, keys, pressed, pointer, moveVector, endFrame } from "./input.js";
import { drawStands, drawPitch } from "./pitch.js";
import { makeBall, updateBall } from "./ball.js";
import { makeTeams, resetKickoff, updateAI, updateBodies, nearestOutfield } from "./players.js";
import { pass, shoot, slideTackle, switchPlayer, stealCheck, bestPassTarget, passLane } from "./actions.js";
import { drawScoreboard, drawBottomBar, drawBanner, drawTitle, drawSummary, clockText } from "./hud.js";
import { drawPlayer, drawBall, drawFx, drawPassLane } from "./render.js";
import { stageShot } from "./shots.js";
import { sfx } from "./audio.js";
import { fxRng } from "./rng.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
installInput(canvas);

export const G = {
  mode: "title", time: 0, half: 1, clock: HALF_SECONDS, attackDir: 1,
  score: [0, 0], players: [], ball: makeBall(), controlled: null,
  charge: 0, charging: false, excitement: 0.35, message: "", messageT: 0,
  bannerT: 0, countT: 0, fx: [], scorers: [], frozen: false, autoplay: false,
  stats: { shots: [0, 0], passes: [0, 0], possession: [0, 0] },
  best: localStorage.getItem("ember-derby-best") || "",
};
G.players = makeTeams(1);
resetKickoff(G, 0);
G.mode = "title";

const actions = { pass, shoot, bestPassTarget };
function burst(x, y, n = 70) {
  const cols = ["#c81e3a", "#ffffff", "#f2b705", "#1479d6", "#54e07a"];
  for (let i = 0; i < n; i++) {
    G.fx.push({
      kind: "confetti", x, y, vx: (fxRng() - 0.5) * 340,
      vy: -120 - fxRng() * 220, spin: fxRng() * 6.28,
      c: cols[i % cols.length], t: 0, life: 1.7,
    });
  }
  G.fx.push({ kind: "ring", x, y, t: 0, life: 0.8 });
}
function startMatch() {
  G.score = [0, 0]; G.half = 1; G.clock = HALF_SECONDS; G.attackDir = 1;
  G.scorers = [];
  G.stats = { shots: [0, 0], passes: [0, 0], possession: [0, 0] };
  G.excitement = 0.5; G.charge = 0; G.charging = false;
  resetKickoff(G, 0);
  G.mode = "count"; G.countT = 2.4;
  G.message = "Kick off — Ember Rovers ball";
  G.messageT = 2.4;
  sfx.whistle();
}
const events = {
  goal(scoringTeam) {
    const scorer = G.ball.shotBy || G.ball.lastTouch;
    G.score[scoringTeam]++;
    if (scorer) {
      G.scorers.push(`${scorer.name} ${clockText(G).slice(0, 2)}'`);
    }
    G.mode = "goal"; G.bannerT = 2.6;
    G.excitement = 1;
    G.ball.owner = null;
    burst(G.ball.x, G.ball.y);
    G.message = scoringTeam === 0 ?
      "GOAL! Ember Rovers score — crowd erupts" :
      "Goal for Azure Tide — win it back";
    G.messageT = 2.6;
    sfx.goal(); sfx.whistle();
    G.pendingKickoff = 1 - scoringTeam;
  },
  post() {
    G.message = "Off the post! So close";
    G.messageT = 1.6;
    G.excitement = Math.min(1, G.excitement + 0.25);
  },
  save(keeper) {
    G.message = `${keeper.name} dives and parries it away!`;
    G.messageT = 1.8;
    G.excitement = Math.min(1, G.excitement + 0.3);
    sfx.save();
  },
  collect(p) {
    if (p.team === 0 && p.slot !== 0) G.controlled = p;
  },
  outOfPlay() {
    const last = G.ball.lastTouch;
    const team = last ? 1 - last.team : 0;
    const holder = nearestOutfield(G, team, {
      x: clamp(G.ball.x, PITCH.x + 40, PITCH.x + PITCH.w - 40),
      y: clamp(G.ball.y, PITCH.y + 40, PITCH.y + PITCH.h - 40),
    });
    if (holder) {
      holder.x = clamp(G.ball.x, PITCH.x + 36, PITCH.x + PITCH.w - 36);
      holder.y = clamp(G.ball.y, PITCH.y + 36, PITCH.y + PITCH.h - 36);
      G.ball.owner = holder; G.ball.receiver = null; G.ball.shotBy = null;
      G.ball.x = holder.x + holder.face * 20; G.ball.y = holder.y + 8;
      G.ball.vx = 0; G.ball.vy = 0; G.ball.z = 0;
      if (team === 0) G.controlled = holder;
      G.message = team === 0 ? "Throw-in to Ember Rovers" :
        "Throw-in to Azure Tide";
      G.messageT = 1.4;
    }
  },
};
function controlledUpdate(dt) {
  const p = G.controlled;
  if (!p) return;
  const mv = moveVector();
  const sprinting = (keys.has("shift")) && mv.active && p.stamina > 0.04;
  const speed = sprinting ? TUNING.sprint :
    TUNING.walk * (0.78 + p.stamina * 0.3);
  if (mv.active) {
    p.vx = mv.x * speed; p.vy = mv.y * speed;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (mv.x !== 0) p.face = mv.x > 0 ? 1 : -1;
    p.stamina = clamp(p.stamina +
      (sprinting ? -TUNING.staminaDrain : TUNING.staminaRecover * 0.4) * dt,
      0, 1);
  } else {
    p.vx *= 0.8; p.vy *= 0.8;
    p.stamina = clamp(p.stamina + TUNING.staminaRecover * dt, 0, 1);
  }
  if (pressed.has("x") && G.ball.owner === p) {
    pass(G, p, bestPassTarget(G, p));
  }
  if (pressed.has("c")) switchPlayer(G);
  if (pressed.has("s") && G.ball.owner !== p) slideTackle(G, p);
  const shootHeld = keys.has("z") || keys.has(" ");
  if (shootHeld && G.ball.owner === p) {
    G.charging = true;
    G.charge = clamp(G.charge + dt * 1.25, 0, 1);
  } else if (G.charging) {
    shoot(G, p, Math.max(0.22, G.charge));
    G.charging = false; G.charge = 0;
  }
}
function endHalf() {
  if (G.half === 1) {
    G.mode = "half"; G.bannerT = 3;
    G.message = "Half time — teams swap ends";
    G.messageT = 3;
    sfx.whistle(true);
  } else {
    G.mode = "full";
    G.excitement = 1;
    burst(W / 2, 360, 110);
    const result = `EMBER ${G.score[0]}–${G.score[1]} AZURE`;
    try { localStorage.setItem("ember-derby-best", result); } catch (e) { /* hosted copy */ }
    G.best = result;
    sfx.whistle(true); sfx.goal();
  }
}
function update(dt) {
  G.time += dt;
  G.messageT = Math.max(0, G.messageT - dt);
  G.excitement = clamp(G.excitement - dt * 0.09, 0.3, 1);
  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter((f) => f.t < f.life);
  if (pressed.has("r") && G.mode !== "title") startMatch();
  if (G.mode === "title") {
    if (pressed.has("enter") || pointer.clicked) startMatch();
    return;
  }
  if (G.mode === "full") return;
  if (pressed.has("p")) {
    G.paused = !G.paused;
    G.message = G.paused ? "Paused — press P to resume" : "Play on";
    G.messageT = 1.4;
  }
  if (G.paused) return;
  if (G.mode === "count") {
    G.countT -= dt;
    if (G.countT <= 0) { G.mode = "play"; sfx.whistle(); }
    return;
  }
  if (G.mode === "goal" || G.mode === "half") {
    G.bannerT -= dt;
    updateBallFxOnly(dt);
    if (G.bannerT <= 0) {
      if (G.mode === "half") {
        G.half = 2; G.clock = HALF_SECONDS; G.attackDir = -G.attackDir;
        resetKickoff(G, 1);
        G.mode = "count"; G.countT = 1.6;
      } else {
        resetKickoff(G, G.pendingKickoff ?? 1);
        G.mode = "count"; G.countT = 1.4;
      }
    }
    return;
  }
  // Live play.
  G.clock -= dt;
  if (G.ball.owner) G.stats.possession[G.ball.owner.team] += dt;
  controlledUpdate(dt);
  updateAI(G, dt, actions);
  updateBodies(G, dt);
  updateBall(G, dt, events);
  stealCheck(G, dt);
  if (G.clock <= 0 && G.mode === "play") endHalf();
}
function updateBallFxOnly(dt) {
  if (G.ball.owner) return;
  G.ball.x += G.ball.vx * dt * 0.25;
  G.ball.y += G.ball.vy * dt * 0.25;
  G.ball.vx *= 0.94; G.ball.vy *= 0.94;
}
function draw() {
  drawStands(ctx, G.excitement, G.time);
  drawPitch(ctx);
  const owner = G.ball.owner;
  if (G.mode === "play" && owner && owner.team === 0 && owner === G.controlled) {
    drawPassLane(ctx, passLane(G, owner));
  }
  const sorted = [...G.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, G, p);
  drawBall(ctx, G);
  drawFx(ctx, G);
  // Attack direction is always labelled so the frame reads instantly.
  ctx.fillStyle = "rgba(5,14,24,0.78)";
  ctx.fillRect(G.attackDir > 0 ? 1010 : 92, 112, 178, 26);
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(G.attackDir > 0 ? "EMBER ATTACK →" : "← EMBER ATTACK",
    (G.attackDir > 0 ? 1010 : 92) + 89, 130);
  drawScoreboard(ctx, G);
  drawBottomBar(ctx, G);
  if (G.mode === "title") drawTitle(ctx, G);
  if (G.mode === "count") {
    const n = Math.ceil(G.countT);
    drawBanner(ctx, n > 0 ? String(n) : "PLAY!",
      G.half === 1 ? "EMBER ROVERS v AZURE TIDE — KICK OFF" :
        "SECOND HALF — ENDS SWAPPED");
  }
  if (G.mode === "goal") {
    drawBanner(ctx, "GOAL!",
      `EMBER ROVERS ${G.score[0]}–${G.score[1]} AZURE TIDE  •  ${clockText(G)}`,
      "#ffcf3f");
  }
  if (G.mode === "half") {
    drawBanner(ctx, "HALF TIME",
      `EMBER ROVERS ${G.score[0]}–${G.score[1]} AZURE TIDE  •  SWAP ENDS`);
  }
  if (G.mode === "full") drawSummary(ctx, G);
  if (G.paused) drawBanner(ctx, "PAUSED", "PRESS P TO RESUME");
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(G, shot);
window.__emberDerby = { G, startMatch, pass, shoot, bestPassTarget };
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!G.frozen) update(dt);
  draw();
  endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
