// Drawing players in readable kits, the ball with trail and shadow, FX.
import { CLUBS, clamp } from "./config.js";

export function drawPassLane(ctx, lane) {
  if (!lane) return;
  ctx.save();
  ctx.strokeStyle = "rgba(255,207,63,0.9)";
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(lane.from.x, lane.from.y);
  ctx.lineTo(lane.to.x, lane.to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ffcf3f";
  ctx.beginPath();
  ctx.arc(lane.to.x, lane.to.y, 24, 0, 6.29);
  ctx.stroke();
  ctx.fillStyle = "#ffcf3f";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`PASS → ${lane.to.name}`, lane.to.x, lane.to.y - 34);
  ctx.restore();
}
export function drawPlayer(ctx, G, p) {
  const club = CLUBS[p.team];
  const shirt = p.slot === 0 ? club.keeper : club.shirt;
  const sliding = p.slide > 0.18;
  const diving = p.dive > 0;
  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 15, 15, 5, 0, 0, 6.29);
  ctx.fill();
  if (p === G.controlled && p.team === 0) {
    ctx.strokeStyle = "#ffcf3f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22 + Math.sin(G.time * 6) * 2, 0, 6.29);
    ctx.stroke();
    ctx.fillStyle = "#ffcf3f";
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y - 38);
    ctx.lineTo(p.x + 8, p.y - 38);
    ctx.lineTo(p.x, p.y - 27);
    ctx.closePath(); ctx.fill();
  }
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.28, 1.28); // shirts and numbers read at contact-sheet size
  if (sliding) ctx.rotate(p.face * 0.85);
  if (diving) ctx.rotate(p.face * 1.15);
  // Legs and socks.
  ctx.strokeStyle = club.socks;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const stride = Math.sin(G.time * 11 + p.slot * 2 + p.team * 5) *
    (Math.hypot(p.vx, p.vy) > 24 ? 7 : 1.5);
  ctx.beginPath();
  ctx.moveTo(-4, 8); ctx.lineTo(-6 + stride, 19);
  ctx.moveTo(4, 8); ctx.lineTo(6 - stride, 19);
  ctx.stroke();
  // Shorts.
  ctx.fillStyle = club.shorts;
  ctx.fillRect(-10, 2, 20, 10);
  // Shirt body with a contrasting sash so kits read at speed.
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.arc(0, -4, 14, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(0, -4, 14, 0, 6.29); ctx.clip();
  ctx.fillStyle = club.shirt2;
  ctx.fillRect(-14, -8, 28, 6);
  ctx.restore();
  // Arms.
  ctx.strokeStyle = club.skin;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -6); ctx.lineTo(-18, 3 - stride * 0.5);
  ctx.moveTo(12, -6); ctx.lineTo(18, 3 + stride * 0.5);
  ctx.stroke();
  // Head.
  ctx.fillStyle = club.skin;
  ctx.beginPath();
  ctx.arc(0, -19, 7.5, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = "#1c1410";
  ctx.beginPath();
  ctx.arc(0, -22, 7.5, 3.4, 6.0);
  ctx.fill();
  // Shirt number.
  ctx.fillStyle = p.team === 0 ? "#c81e3a" : "#ffffff";
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(p.num), 0, 1);
  ctx.restore();
  // Stamina bar under every player.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(p.x - 15, p.y + 23, 30, 5);
  ctx.fillStyle = p.stamina > 0.45 ? "#54e07a" :
    p.stamina > 0.22 ? "#ffcf3f" : "#ff4747";
  ctx.fillRect(p.x - 15, p.y + 23, 30 * clamp(p.stamina, 0, 1), 5);
  if (G.ball.owner === p || p === G.controlled) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${p.name} #${p.num}`, p.x, p.y - 44);
  }
}
export function drawBall(ctx, G) {
  const b = G.ball;
  // Motion trail: a pass visibly travels.
  b.trail.forEach((t, i) => {
    ctx.globalAlpha = (i / b.trail.length) * 0.4;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(t.x, t.y - t.z * 0.55, 3 + i * 0.35, 0, 6.29);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  // Shadow shrinks as a charged shot rises.
  const lift = clamp(b.z / 60, 0, 1);
  ctx.fillStyle = `rgba(0,0,0,${0.4 - lift * 0.22})`;
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 7, 10 - lift * 4, 4 - lift * 1.5, 0, 0, 6.29);
  ctx.fill();
  const r = 9 + lift * 5;
  const by = b.y - b.z * 0.55;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(b.x, by, r, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = "#18222e";
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#18222e";
  for (let i = 0; i < 5; i++) {
    const a = b.spin + (i / 5) * 6.29;
    ctx.beginPath();
    ctx.arc(b.x + Math.cos(a) * r * 0.58, by + Math.sin(a) * r * 0.58,
      r * 0.24, 0, 6.29);
    ctx.fill();
  }
  if (b.receiver) {
    ctx.strokeStyle = "#ffcf3f";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.receiver.x, b.receiver.y, 26, 0, 6.29);
    ctx.stroke();
  }
}
export function drawFx(ctx, G) {
  for (const f of G.fx) {
    const t = f.t / f.life;
    if (f.kind === "confetti") {
      ctx.save();
      ctx.translate(f.x + f.vx * f.t, f.y + f.vy * f.t + 190 * f.t * f.t);
      ctx.rotate(f.spin + f.t * 7);
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = f.c;
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    } else if (f.kind === "dust") {
      ctx.globalAlpha = (1 - t) * 0.6;
      ctx.fillStyle = "#e8e3d5";
      ctx.beginPath();
      ctx.arc(f.x, f.y, 8 + t * 22, 0, 6.29);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (f.kind === "ring") {
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = "#ffcf3f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 16 + t * 90, 0, 6.29);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}
