// Keyboard and mouse input: held keys plus one-frame pressed edges.
export const keys = new Set();
export const pressed = new Set();
export const pointer = { x: 0, y: 0, clicked: false };

export function installInput(canvas) {
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * canvas.width;
    pointer.y = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener("pointerdown", () => { pointer.clicked = true; });
}
export function moveVector() {
  let x = 0, y = 0;
  if (keys.has("arrowleft") || keys.has("a")) x -= 1;
  if (keys.has("arrowright") || keys.has("d")) x += 1;
  if (keys.has("arrowup") || keys.has("w")) y -= 1;
  // S is the slide tackle, so downward movement is the Down arrow.
  if (keys.has("arrowdown")) y += 1;
  const m = Math.hypot(x, y) || 1;
  return { x: x / m, y: y / m, active: x !== 0 || y !== 0 };
}
export function endFrame() {
  pressed.clear();
  pointer.clicked = false;
}
