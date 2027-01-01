/**
 * Sunbara afloat in the lily pond, the same in every shot of it
 * (chapter-5-dojo.ts, chapter-5-pond.ts). The camera looks down at the water
 * by some thirty degrees (a round lily pad is drawn half as high as it is
 * wide), so who lies on its back there is seen from its side: its face and
 * belly to the sky, its back in the water. From the front it would be a
 * picture taken from straight above.
 */
import type { ComicActor, ComicProp } from "../comic-types";

/** The two looks at the pond, each with its own light on the water. */
export type PondView = "above" | "bank";
const LAPS = {
  above: "mirror-garden-float-lap",
  bank: "mirror-garden-bank-float-lap",
} as const satisfies Record<PondView, string>;

/** Clear water over the feet of whoever wades there, or lies on it. */
export const lap = (
  view: PondView,
  x: number,
  bottom: number,
  height: number,
): ComicProp => ({
  picture: LAPS[view],
  front: true,
  spot: { x, bottom, height },
});
const rings = (x: number, bottom: number, height: number): ComicProp => ({
  picture: "mirror-garden-float-rings",
  spot: { x, bottom, height },
});

/** Everything below is for a floater this high as it lies, percent of the
 *  panel, and grows with it. */
const DRAWN_AT = 29;
/** How far under its lowest point each picture's own lowest point is. The
 *  rings lie round where the water meets it, clear of the pond's far edge. */
const RINGS = { under: 12, height: 44.4 } as const;
/** Its middle is left of the floater's: the yuzu and its leaf are in the
 *  water too. */
const LAP = { under: 3.4, height: 12.2, left: 1.4 } as const;

/** On its back at `x`, its head to the left, eyes shut, going up and down;
 *  `height` as it lies, `bottom` the back that is under water. */
export function sunbaraAfloat(
  view: PondView,
  x: number,
  bottom: number,
  height: number,
) {
  const by = height / DRAWN_AT;
  const sunbara: ComicActor = {
    who: "sunbara",
    pose: "idle",
    facing: "right",
    mood: "happy",
    tilt: -95,
    afloat: true,
    noShadow: "in the water",
    spot: { x, bottom, height },
  };
  /** Its shade and rings, and the water over its back. */
  const water: ComicProp[] = [
    rings(x, bottom - RINGS.under * by, RINGS.height * by),
    lap(view, x - LAP.left * by, bottom - LAP.under * by, LAP.height * by),
  ];
  return { sunbara, water };
}
