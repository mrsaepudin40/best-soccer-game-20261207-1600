// Staged screenshot scenes (?shot=cover|title|goal|full), fixed and seeded.
// Every frame shows pitch, two goals, two teams, ball, scoreboard, clock.
import { PITCH } from "./config.js";
import { resetKickoff } from "./players.js";
import { fxRng } from "./rng.js";

function spread(G) {
  // A believable mid-match shape instead of kickoff lines.
  const spots = [
    [150, 400], [330, 250], [330, 550], [520, 320], [540, 500],
    [760, 300], [880, 470],
    [1130, 400], [950, 240], [950, 560], [760, 520], [720, 260],
    [560, 430], [470, 610],
  ];
  G.players.forEach((p, i) => {
    p.x = spots[i][0]; p.y = spots[i][1];
    p.face = p.team === 0 ? 1 : -1;
    p.stamina = 0.55 + ((i * 29) % 40) / 100;
  });
}
function confetti(G, x, y) {
  const cols = ["#c81e3a", "#ffffff", "#f2b705", "#1479d6", "#54e07a"];
  for (let i = 0; i < 90; i++) {
    G.fx.push({
      kind: "confetti", x: x + (fxRng() - 0.5) * 260,
      y: y - fxRng() * 130, vx: (fxRng() - 0.5) * 130,
      vy: -40 - fxRng() * 90, spin: fxRng() * 6.28,
      c: cols[i % cols.length], t: 0.35 + fxRng() * 0.4, life: 1.6,
    });
  }
}
export function stageShot(G, name) {
  G.mode = "play";
  G.half = 2;
  G.attackDir = 1;
  G.score = [2, 1];
  G.clock = 91; // 2nd half, about 67:15 on the match clock
  G.stats.shots = [9, 6];
  G.stats.passes = [84, 71];
  G.stats.possession = [312, 248];
  G.scorers = ["Solace 23'", "Wade 41'", "Renn 58'"];
  G.excitement = 0.72;
  resetKickoff(G, 0);
  spread(G);
  const striker = G.players.find((p) => p.team === 0 && p.slot === 6);
  const winger = G.players.find((p) => p.team === 0 && p.slot === 5);
  G.controlled = striker;
  if (name === "title") {
    G.mode = "title";
    G.half = 1; G.clock = 180; G.score = [0, 0];
    G.stats.shots = [0, 0];
    G.best = "EMBER 3–1 AZURE";
    G.ball.owner = striker;
    G.ball.x = striker.x + 20; G.ball.y = striker.y + 8;
    G.message = "Kick off when ready";
    G.messageT = 9;
  } else if (name === "goal") {
    G.score = [3, 1];
    G.mode = "goal";
    G.bannerT = 2.4;
    G.excitement = 1;
    striker.x = 1010; striker.y = 430;
    const keeper = G.players.find((p) => p.team === 1 && p.slot === 0);
    keeper.x = 1148; keeper.y = 452; keeper.dive = 0.5; keeper.face = -1;
    G.ball.owner = null;
    G.ball.x = PITCH.x + PITCH.w + 6;
    G.ball.y = PITCH.y + PITCH.h / 2 - 18;
    G.ball.z = 22;
    G.ball.trail = Array.from({ length: 14 }, (_, i) => ({
      x: 1010 + i * 13, y: 438 - i * 2.4, z: i * 1.6,
    }));
    confetti(G, 1080, 380);
    G.message = "GOAL! Solace finishes the move — crowd erupts";
    G.messageT = 9;
  } else if (name === "full") {
    G.mode = "full";
    G.score = [3, 1];
    G.clock = 0;
    G.excitement = 0.9;
    G.ball.owner = striker;
    G.ball.x = striker.x + 20; G.ball.y = striker.y + 8;
    confetti(G, 640, 330);
    G.message = "Full time at Lantern Park";
    G.messageT = 9;
  } else {
    // Cover: striker in the box, pass lane open, ball at his feet.
    striker.x = 930; striker.y = 470;
    winger.x = 790; winger.y = 300;
    const presser = G.players.find((p) => p.team === 1 && p.slot === 4);
    presser.x = 985; presser.y = 535;
    const keeper = G.players.find((p) => p.team === 1 && p.slot === 0);
    keeper.x = 1146; keeper.y = 392;
    G.ball.owner = striker;
    G.ball.x = striker.x + 21; G.ball.y = striker.y + 9;
    G.ball.trail = Array.from({ length: 12 }, (_, i) => ({
      x: 830 + i * 10, y: 512 - i * 3, z: 0,
    }));
    G.charge = 0.62;
    G.message = "Solace in the box — hold Z to charge, X for the pass lane";
    G.messageT = 9;
  }
  G.frozen = true;
}
