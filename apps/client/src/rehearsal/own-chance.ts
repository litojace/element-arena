/**
 * Runs code on chances of its own: what it draws at random doesn't move the
 * page's own order of random numbers on, so nothing after it turns out any
 * other way for having been preceded by it.
 */
export function ownChance(seed = 1) {
  let last = seed;
  const own = () => {
    last = (Math.imul(last, 1664525) + 1013904223) >>> 0;
    return last / 2 ** 32;
  };
  return (run: () => void) => {
    const { random } = Math;
    Math.random = own;
    try {
      run();
    } finally {
      Math.random = random;
    }
  };
}
