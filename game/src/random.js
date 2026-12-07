// A tiny seeded random source (mulberry32), so the painted details that use
// randomness — gull positions, star twinkles, grass tufts — come out the
// same on every load and in every screenshot.

/** Returns a function that yields the same sequence of [0, 1) values for the same seed. */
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

/** A seeded pick from a list, stable for a given seed. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

/** A seeded integer in [min, max], inclusive. */
export function intBetween(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
