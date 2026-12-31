import type { CosmeticTier } from "../../../../packages/shared/src/cosmetic-tier";

/**
 * How large an Entrance's or a Victory's picture is in its tile, by its tier:
 * a rank reads at a glance down a page of tiles, before a word of it is read
 * (owner, 25 Dec: grander by rank). One size for all made a Mythical aurora no
 * larger than a Rare gift box.
 *
 * `side`: the most of the tile it fills one way. `room`: the most of the
 * tile's whole room it takes, as a box round it; a thing of the tile's own
 * shape (a bank of dust) fills it both ways, and would outgrow a grander one
 * that is tall or thin.
 */
export const TILE_FILL: Record<CosmeticTier, { side: number; room: number }> = {
  common: { side: 0.56, room: 0.24 },
  rare: { side: 0.66, room: 0.35 },
  epic: { side: 0.76, room: 0.47 },
  legendary: { side: 0.86, room: 0.6 },
  mythic: { side: 0.94, room: 0.9 },
};

/** The scale at which a thing `w` by `h` takes its tier's part of a tile
 *  `width` by `height`. */
export function tileScale(
  tier: CosmeticTier,
  { w, h }: { w: number; h: number },
  { width, height }: { width: number; height: number },
) {
  const { side, room } = TILE_FILL[tier];
  return Math.min(
    (side * width) / w,
    (side * height) / h,
    Math.sqrt((room * width * height) / (w * h)),
  );
}
