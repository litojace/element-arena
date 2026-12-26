import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import { PictureSheet, type Picture } from "../graphics-list/picture-sheet";
import { bedOfTurf } from "./garden-bed";
import { hedge, hedgeEdge } from "./garden-hedge";
import { flowerHead, flowerWidth } from "./garden-plants";
import type { Pt } from "./solids";

/**
 * What stands still in Mossloth's garden (overgrowth.ts), as pictures: its
 * bed, each clump of its hedge, and its flowers shut and open. Drawn anew they
 * were 5,000 triangles a frame, two thirds of what they paint hidden under
 * their own leaves (docs/network-performance.md).
 */

/** How many flowers open, one after another. */
export const BLOOMS = 11;
/** Clumps in the hedge, and on Low and with Reduce motion. */
export const HEDGE = { lush: 54, sparse: 40 };

/** The sizes they are painted at: about those they are put at. */
const BED = 230,
  CLUMP = 24;
const HERE: Pt = { x: 0, y: 0 };

type Name = "bed" | "edge" | `clump ${number}` | `flower ${number} ${number}`;
const times = <T>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));
export const gardenPictures = new PictureSheet<Name>(
  "fx-garden",
  new Map<Name, Picture>([
    // All soft greens inside, and its rim lies under the area's own edge.
    [
      "bed",
      { draw: (g) => bedOfTurf(g, HERE, BED, 1), density: 1.25, sides: 24 },
    ],
    ["edge", { draw: (g) => hedgeEdge(g, CLUMP) }],
    ...times(HEDGE.lush, (n): [Name, Picture] => [
      `clump ${n}`,
      { draw: (g) => hedge(g, n, CLUMP) },
    ]),
    ...times(BLOOMS * 2, (i): [Name, Picture] => {
      const n = i >> 1,
        open = i % 2;
      return [
        `flower ${n} ${open}`,
        { draw: (g) => flowerHead(g, HERE, n, flowerWidth(open), open, 1) },
      ];
    }),
  ]),
);

/** The bed, `r` out from its middle. */
export function putBed(fx: Fx, at: Pt, r: number) {
  const share = r / BED;
  gardenPictures.put(fx.ground, "bed", at.x, at.y, {
    wider: share,
    higher: share,
  });
}

/** Clump `n` of a hedge of clumps `size` large, and its ink edge behind it:
 * `wide` and `high` of its full size on its way up, `high` and `alpha` on its
 * way down. */
export function putHedge(
  fx: Fx,
  foot: Pt,
  n: number,
  size: number,
  { wide, high, alpha }: { wide: number; high: number; alpha: number },
) {
  const share = size / CLUMP,
    how = { wider: wide * share, higher: high * share, alpha };
  gardenPictures.put(fx.stand(foot.y - 16), "edge", foot.x, foot.y, how);
  gardenPictures.put(fx.stand(foot.y), `clump ${n}`, foot.x, foot.y, how);
}

/** Flower `n`, its middle at `top`: shut (0) or open (1). */
export function putFlower(g: G, top: Pt, n: number, open: 0 | 1) {
  gardenPictures.put(g, `flower ${n} ${open}`, top.x, top.y);
}
