// Seeded randomness so staged screenshots render identically every time.
export function makeRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export const crowdRng = makeRng(20261207);
export const fxRng = makeRng(987654321);
