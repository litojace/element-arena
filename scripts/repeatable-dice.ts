/** A small repeatable PRNG (mulberry32). */
export function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
/**
 * A match draws on Math.random, and seeds itself through Web Crypto: from here
 * on both give the same numbers for the same `seed`. Call what it returns to
 * have chance back.
 */
export function repeatDice(seed: number) {
  const rand = prng(seed),
    chance = Math.random,
    c = globalThis.crypto as Crypto,
    own = Object.getOwnPropertyDescriptor(c, "getRandomValues");
  Object.defineProperty(c, "getRandomValues", {
    configurable: true,
    value: <T extends ArrayBufferView | null>(array: T): T => {
      if (array instanceof Uint32Array)
        for (let i = 0; i < array.length; i++)
          array[i] = Math.floor(rand() * 2 ** 32);
      else if (array instanceof Uint8Array)
        for (let i = 0; i < array.length; i++)
          array[i] = Math.floor(rand() * 256);
      return array;
    },
  });
  Math.random = prng(seed ^ 0x5bd1e995);
  return () => {
    Math.random = chance;
    if (own) Object.defineProperty(c, "getRandomValues", own);
    else delete (c as { getRandomValues?: unknown }).getRandomValues;
  };
}
