// random.js — one job: the game's seeded random numbers, so a screenshot
// staged with a fixed seed always draws the same rain and the same flicker.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A deterministic value in [0, 1) for a drop index at a frozen time t, so
// rain looks the same in every screenshot taken at the same staged time.
export function dropAt(rng, index, t, speed, height) {
  const x = rng();
  const y0 = rng();
  const y = ((y0 * height + t * speed) % height + height) % height;
  return { x, y, index };
}
