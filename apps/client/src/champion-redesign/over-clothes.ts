import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders. It holds no
 * group of its own.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
const PIECES = new RegExp(`<g ${OVER_CLOTHES}>.*?</g>`, "gs");

/** A layer's drawing without those pieces, and the pieces. */
export const apartFromClothes = (svg: string) => ({
  rest: svg.replace(PIECES, ""),
  pieces: (svg.match(PIECES) ?? []).join(""),
});

/** Those pieces back on top of the body, once the costume is on. */
export function liftOverClothes(layers: Layers) {
  const { rest, pieces } = apartFromClothes(layers.body ?? "");
  if (pieces) layers.body = rest + pieces;
}
