/** Cuts a shape (x and y of each of its points in turn) into triangles: the
 * numbers of their corners. */
export type Cutter = (flat: ArrayLike<number>) => ArrayLike<number>;

/** How many cuts are kept for shapes of so many points: a few of each move. */
const KEPT = 8;

/** How many points a shape has before it comes back to its first. */
function openPoints(flat: ArrayLike<number>) {
  let n = flat.length / 2;
  while (n > 1 && flat[n * 2 - 2] === flat[0] && flat[n * 2 - 1] === flat[1])
    n--;
  return n;
}

/**
 * Whether these triangles cover the shape and nothing twice. They were cut
 * from a shape of as many points, with all of them for corners, so their
 * signed areas always add up to this one's too: they lie side by side for as
 * long as they all turn the same way, and none has gone flat.
 */
function fits(cut: ArrayLike<number>, flat: ArrayLike<number>) {
  let way = 0;
  for (let i = 0; i < cut.length; i += 3) {
    const a = cut[i] * 2,
      b = cut[i + 1] * 2,
      c = cut[i + 2] * 2,
      turn =
        (flat[b] - flat[a]) * (flat[c + 1] - flat[a + 1]) -
        (flat[b + 1] - flat[a + 1]) * (flat[c] - flat[a]);
    if (i === 0) way = turn;
    if (!(turn * way > 0)) return false;
  }
  return true;
}

/**
 * `earcut`, asked once for a shape that moves, turns, grows or bends a little
 * from frame to frame: its cut is kept, and used for as long as it fits. The
 * shape covered is the same; which corners each triangle has may not be, so
 * it is for fills of one color.
 */
export function keptCuts(earcut: Cutter): Cutter {
  /** By how many points, with and without the ones that close the shape. */
  const kept = new Map<string, Uint16Array[]>();
  return (flat) => {
    const open = openPoints(flat),
      name = `${flat.length} ${open}`;
    let cuts = kept.get(name);
    if (!cuts) kept.set(name, (cuts = []));
    for (let k = 0; k < cuts.length; k++) {
      const cut = cuts[k];
      if (!fits(cut, flat)) continue;
      // The last used first.
      for (let i = k; i > 0; i--) cuts[i] = cuts[i - 1];
      return (cuts[0] = cut);
    }
    const cut = earcut(flat);
    // Fewer triangles: it left points out, which may matter to the next.
    if (cut.length === (open - 2) * 3) {
      cuts.unshift(Uint16Array.from(cut));
      if (cuts.length > KEPT) cuts.pop();
    }
    return cut;
  };
}
