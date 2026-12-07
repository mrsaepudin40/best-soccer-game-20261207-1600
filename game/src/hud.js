// Scoreboard, match clock, crowd meter, banners and summary screens.
import { CLUBS, W, HALF_SECONDS, clamp } from "./config.js";

export function clockText(G) {
  const played = HALF_SECONDS - Math.max(0, G.clock);
  const base = G.half === 1 ? 0 : 45;
  const mins = base + (played / HALF_SECONDS) * 45;
  const mm = Math.floor(mins);
  const ss = Math.floor((mins - mm) * 60);
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
export function halfText(G) {
  if (G.mode === "full") return "FULL TIME";
  if (G.mode === "half") return "HALF TIME";
  return G.half === 1 ? "1st HALF" : "2nd HALF";
}
function badge(ctx, x, y, club) {
  ctx.fillStyle = club.shirt;
  ctx.beginPath();
  ctx.moveTo(x, y - 17); ctx.lineTo(x + 15, y - 11);
  ctx.lineTo(x + 13, y + 10); ctx.lineTo(x, y + 19);
  ctx.lineTo(x - 13, y + 10); ctx.lineTo(x - 15, y - 11);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(club.badge, x, y + 4);
}
export function drawScoreboard(ctx, G) {
  ctx.fillStyle = "rgba(5,14,24,0.94)";
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = "#f2b705";
  ctx.fillRect(0, 62, W, 3);
  badge(ctx, 44, 31, CLUBS[0]);
  badge(ctx, W - 44, 31, CLUBS[1]);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px system-ui, sans-serif";
  ctx.fillText(`${CLUBS[0].name}  ${G.score[0]}`, 72, 41);
  ctx.textAlign = "right";
  ctx.fillText(`${G.score[1]}  ${CLUBS[1].name}`, W - 72, 41);
  // Centre clock block: half, match clock, time left in the half.
  ctx.fillStyle = "#f2b705";
  ctx.fillRect(W / 2 - 124, 6, 248, 50);
  ctx.fillStyle = "#101820";
  ctx.textAlign = "center";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText(`${halfText(G)}  ${clockText(G)}`, W / 2, 34);
  ctx.font = "bold 13px system-ui, sans-serif";
  const left = Math.max(0, Math.ceil(G.clock));
  ctx.fillText(G.mode === "full" ? "MATCH OVER — PRESS R" :
    `${left}s LEFT • ENDS AT 90:00`, W / 2, 52);
  // Crowd meter: spikes when the ball crosses the line.
  ctx.textAlign = "left";
  ctx.fillStyle = "#9fd8ff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.fillText("CROWD", 372, 20);
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(372, 26, 110, 10);
  ctx.fillStyle = "#ffcf3f";
  ctx.fillRect(372, 26, 110 * clamp(G.excitement, 0, 1), 10);
  ctx.textAlign = "right";
  ctx.fillStyle = "#9fd8ff";
  ctx.fillText("LANTERN PARK", W - 372, 20);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(`SHOTS ${G.stats.shots[0]}–${G.stats.shots[1]}`, W - 372, 46);
}
export function drawBottomBar(ctx, G) {
  ctx.fillStyle = "rgba(5,14,24,0.94)";
  ctx.fillRect(0, 736, W, 64);
  ctx.fillStyle = "#f2b705";
  ctx.fillRect(0, 736, W, 3);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.fillText("ARROWS/WASD move  •  SHIFT sprint  •  X pass (lane shown)  •  " +
    "HOLD Z/SPACE shoot  •  C switch  •  S slide tackle  •  P pause  •  R restart",
    W / 2, 762);
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillStyle = "#cfe6ff";
  const msg = G.messageT > 0 ? G.message :
    "Shape the move: pass through the press, save stamina, shoot late.";
  ctx.fillText(msg, W / 2, 786);
  if (G.charge > 0) {
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(W / 2 - 130, 742, 260, 9);
    ctx.fillStyle = G.charge > 0.8 ? "#ff4747" : "#ffcf3f";
    ctx.fillRect(W / 2 - 130, 742, 260 * clamp(G.charge, 0, 1), 9);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText("SHOT POWER", W / 2, 741);
  }
}
export function drawBanner(ctx, title, sub, color = "#f2b705") {
  ctx.fillStyle = "rgba(4,10,18,0.55)";
  ctx.fillRect(0, 300, W, 190);
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = "900 84px system-ui, sans-serif";
  ctx.fillText(title, W / 2, 392);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText(sub, W / 2, 442);
}
export function drawTitle(ctx, G) {
  ctx.fillStyle = "rgba(4,10,18,0.62)";
  ctx.fillRect(0, 96, W, 612);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2b705";
  ctx.font = "900 96px system-ui, sans-serif";
  ctx.fillText("EMBER DERBY", W / 2, 252);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("EMBER ROVERS  v  AZURE TIDE  •  LANTERN PARK  •  NIGHT MATCH",
    W / 2, 302);
  badge(ctx, W / 2 - 190, 372, CLUBS[0]);
  badge(ctx, W / 2 + 190, 372, CLUBS[1]);
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("crimson & white", W / 2 - 190, 424);
  ctx.fillText("azure & navy", W / 2 + 190, 424);
  ctx.font = "21px system-ui, sans-serif";
  ctx.fillStyle = "#cfe6ff";
  ctx.fillText("Two 3-minute halves. Pass through the press, manage stamina,",
    W / 2, 478);
  ctx.fillText("charge a rising shot and beat the keeper before full time.",
    W / 2, 508);
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("PRESS ENTER OR CLICK TO KICK OFF", W / 2, 578);
  if (G.best) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText(`Best result: ${G.best}`, W / 2, 622);
  }
}
export function drawSummary(ctx, G) {
  ctx.fillStyle = "rgba(4,10,18,0.72)";
  ctx.fillRect(190, 150, W - 380, 500);
  ctx.strokeStyle = "#f2b705"; ctx.lineWidth = 3;
  ctx.strokeRect(190, 150, W - 380, 500);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2b705";
  ctx.font = "900 58px system-ui, sans-serif";
  ctx.fillText("FULL TIME", W / 2, 232);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 38px system-ui, sans-serif";
  ctx.fillText(`${CLUBS[0].name} ${G.score[0]}–${G.score[1]} ${CLUBS[1].name}`,
    W / 2, 292);
  const verdict = G.score[0] > G.score[1] ? "Ember Rovers take the Lantern!" :
    G.score[0] < G.score[1] ? "Azure Tide take the Lantern." :
    "Honours even under the floodlights.";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillStyle = "#ffcf3f";
  ctx.fillText(verdict, W / 2, 334);
  ctx.fillStyle = "#ffffff";
  ctx.font = "21px system-ui, sans-serif";
  const scorers = G.scorers.length ? G.scorers.join("   •   ") : "No goals";
  ctx.fillText(`Scorers: ${scorers}`, W / 2, 384);
  const poss = G.stats.possession;
  const total = Math.max(1, poss[0] + poss[1]);
  ctx.fillText(`Possession ${Math.round(poss[0] / total * 100)}% – ` +
    `${Math.round(poss[1] / total * 100)}%    Shots ${G.stats.shots[0]}–` +
    `${G.stats.shots[1]}    Passes ${G.stats.passes[0]}–${G.stats.passes[1]}`,
    W / 2, 428);
  ctx.fillText("The match ended at 90:00 — every derby can finish.",
    W / 2, 472);
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("PRESS R TO PLAY AGAIN", W / 2, 548);
}
