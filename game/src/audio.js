// Generated WebAudio: kick thump, whistle and a crowd swell. No files.
let ctx = null;
function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  kick(power = 0.5) { tone(120 + power * 60, 0.12, "sine", 0.25, 45); },
  pass() { tone(180, 0.08, "sine", 0.14, 80); },
  tackle() { tone(90, 0.16, "triangle", 0.2, 50); },
  save() { tone(320, 0.14, "triangle", 0.16, 180); },
  whistle(long = false) {
    tone(2350, long ? 0.7 : 0.22, "square", 0.045);
    if (long) setTimeout(() => tone(2350, 0.5, "square", 0.045), 260);
  },
  goal() {
    const a = ac(); if (!a) return;
    const len = a.sampleRate * 1.4;
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      d[i] = (Math.sin(i * 0.11) * 0.3 + Math.sin(i * 0.013) * 0.4) *
        Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.5;
    }
    const src = a.createBufferSource(), g = a.createGain();
    const f = a.createBiquadFilter();
    f.type = "bandpass"; f.frequency.value = 900;
    src.buffer = buf; g.gain.value = 0.5;
    src.connect(f).connect(g).connect(a.destination);
    src.start();
    tone(523, 0.3, "triangle", 0.12);
    setTimeout(() => tone(784, 0.45, "triangle", 0.12), 160);
  },
};
