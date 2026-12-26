/**
 * How a convex shape is cut into triangles. A fan from one corner sends every
 * triangle right across the shape, and a renderer pays for each triangle's
 * edges, seen or not (docs/network-performance.md). Here one large triangle
 * takes the middle, and what is left along each side is halved, and halved
 * again: as many triangles over the same corners, with about half the length
 * of edges inside a round shape of 32 points, and less the more points it has.
 */
const cuts = new Map<number, Uint16Array>();

/** The corners of each triangle in turn, for a convex shape of `n` points. */
export function roundCut(n: number): Uint16Array {
  let cut = cuts.get(n);
  if (!cut) {
    cut = Uint16Array.from(cornersOf(n));
    cuts.set(n, cut);
  }
  return cut;
}

function cornersOf(n: number) {
  const corners: number[] = [];
  if (n < 3) return corners;
  /** What lies between the line from i to j and the points between them. */
  const side = (i: number, j: number) => {
    if (j - i < 2) return;
    const middle = (i + j) >> 1;
    corners.push(i, middle, j % n);
    side(i, middle);
    side(middle, j);
  };
  const a = Math.round(n / 3),
    b = Math.round((n * 2) / 3);
  corners.push(0, a, b);
  side(0, a);
  side(a, b);
  side(b, n);
  return corners;
}
