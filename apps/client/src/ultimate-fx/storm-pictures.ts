import { TAU, hash, type G } from "../fx-kits";
import { PictureSheet, type Picture } from "../graphics-list/picture-sheet";
import type { Pt } from "./solids";
import { drift, flowerTint, iceFlower } from "./storm-shapes";

/**
 * What stands still in Glacelle's blizzard (whiteout.ts), as pictures: every
 * drift round its edge and its ice flowers. Each is painted from the drawing
 * the storm grows and melts with, at its own size, so one takes the other's
 * place unseen. Drawn anew they were 2,500 triangles a frame on Low.
 */

/** The size of storm the drifts are painted for. */
const RADIUS = 180;
const HERE: Pt = { x: 0, y: 0 };
const times = <T>(n: number, make: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => make(i));

/** How rich a storm is drawn: on Low, `sparse`. */
export type Richness = "lush" | "sparse";
/** How many drifts, and as round as each level's sharpness shows. */
const DRIFTS = {
  lush: { count: 26, steps: 12 },
  sparse: { count: 19, steps: 8 },
};
/** One drift's size in a storm of RADIUS. */
interface DriftSize {
  w: number;
  h: number;
  steps: number;
}
const sizes = ({ count, steps }: (typeof DRIFTS)[Richness]): DriftSize[] =>
  times(count, (i) => {
    // Deepest on the far side, where the wind drops it.
    const lee = 0.5 + 0.5 * Math.cos((i / count) * TAU);
    return {
      w: ((RADIUS * TAU) / DRIFTS.lush.count) * (1.05 + 0.5 * hash(i * 7 + 3)),
      h: 8 + 15 * lee + 5 * hash(i * 5),
      steps,
    };
  });
/** The drifts round a storm, in order: no two of a size. */
export const DRIFT_SIZES: Record<Richness, DriftSize[]> = {
  lush: sizes(DRIFTS.lush),
  sparse: sizes(DRIFTS.sparse),
};

/** Ice flowers on the edge, and the low ones round whoever it was aimed at:
 * how tall each is, and which way its blades lean. */
interface FlowerShape {
  size: number;
  seed: number;
}
export const FLOWERS: Record<"edge" | "middle", FlowerShape[]> = {
  edge: times(11, (n) => ({ size: 34 + 13 * hash(n * 4 + 1), seed: n })),
  middle: times(6, (n) => ({ size: 15 + 6 * hash(n + 2), seed: n * 3 })),
};
export type FlowerPlace = keyof typeof FLOWERS;

type Name =
  | `drift ${Richness} ${number}`
  | `flower ${FlowerPlace} ${number}`
  | `tint ${FlowerPlace} ${number}`;
/** As sharp as the battle's screen: they stand by the crisp drawing they
 * grew from. */
const sharp = (draw: Picture["draw"]): Picture => ({ draw, density: "screen" });
const each = <Kind extends string, Shape>(
  of: Record<Kind, Shape[]>,
  picture: (kind: Kind, shape: Shape, n: number) => [Name, Picture][],
) =>
  (Object.entries(of) as [Kind, Shape[]][]).flatMap(([kind, shapes]) =>
    shapes.flatMap((shape, n) => picture(kind, shape, n)),
  );
export const stormPictures = new PictureSheet<Name>(
  "fx-storm",
  new Map<Name, Picture>([
    ...each(DRIFT_SIZES, (rich, { w, h, steps }, n) => [
      [`drift ${rich} ${n}`, sharp((g) => drift(g, HERE, w, h, 1, steps))],
    ]),
    ...each(FLOWERS, (place, { size, seed }, n) => [
      [`flower ${place} ${n}`, sharp((g) => iceFlower(g, HERE, size, seed))],
      [
        `tint ${place} ${n}`,
        sharp((g, erase) => flowerTint(g, erase, HERE, size, seed)),
      ],
    ]),
  ]),
);

/** How much wider a storm of radius `r` has its drifts. */
export const driftStretch = (r: number) => r / RADIUS;
/** Drift `n` of a storm of radius `r`, `share` of its height piled up. */
export function putDrift(
  g: G,
  foot: Pt,
  rich: Richness,
  n: number,
  r: number,
  share: number,
) {
  stormPictures.put(g, `drift ${rich} ${n}`, foot.x, foot.y, {
    wider: driftStretch(r),
    higher: share,
  });
}
/** Flower `n`, `share` of its size grown, in its caster's colour. */
export function putFlower(
  g: G,
  foot: Pt,
  place: FlowerPlace,
  n: number,
  share: number,
  color: number,
) {
  const grown = { wider: share, higher: share };
  stormPictures.put(g, `flower ${place} ${n}`, foot.x, foot.y, grown);
  stormPictures.put(g, `tint ${place} ${n}`, foot.x, foot.y, {
    ...grown,
    color,
  });
}
