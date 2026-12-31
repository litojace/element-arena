import { flat, group, line } from "../../../../champion-redesign/kit";
import { sewn, type Drape } from "../../drape";
import { blossom, ROSE, SCARLET, SUN, VIOLET } from "./flowers";

/** Satin-stitch flowers and leaves, as sewn round the yoke of a huipil. */
const LEAF = "M0 0Q3 -3.6 7 -2.4Q4.4 1.6 0 0Z";
const TONES = [ROSE, SUN, VIOLET, SCARLET];
/** A garland round the garment at one height. */
export const garland = (
  on: Drape,
  v: number,
  {
    count = 9,
    size = 1,
    leaf = "#2f9a5c",
    from = -0.9,
    to = 0.9,
  }: {
    count?: number;
    size?: number;
    leaf?: string;
    from?: number;
    to?: number;
  } = {},
) =>
  Array.from({ length: count }, (_, i) => {
    const u = from + ((to - from) * i) / (count - 1);
    return sewn(
      group(flat(LEAF, leaf), "translate(2 1)") +
        group(flat(LEAF, leaf), "translate(-2 1) scale(-1 1)") +
        blossom(TONES[i % TONES.length], i % 2 ? 2.2 : 2.9),
      on.spot(u, v + (i % 2 ? 0.9 : -0.6)),
      size,
    );
  }).join("");
/** Satin ribbons sewn round, one under the other. */
export const ribbons = (
  on: Drape,
  from: number,
  colors: readonly string[],
  wide = 2.4,
) =>
  colors
    .map((color, i) => line(on.level(from + i * wide), color, wide))
    .join("");
