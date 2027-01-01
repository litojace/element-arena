import { proportion } from "../art/creature-scale";
import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders. It holds no
 * group of its own.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
const PIECES = new RegExp(`<g ${OVER_CLOTHES}>.*?</g>`, "gs");

/**
 * Those pieces back on top of the body, at its scale, once the costume is on.
 */
export function liftOverClothes(layers: Layers) {
  const body = layers.body ?? "",
    pieces = body.match(PIECES);
  if (pieces)
    layers.body = `${body.replace(PIECES, "")}<g transform="${proportion("body")}">${pieces.join("")}</g>`;
}
