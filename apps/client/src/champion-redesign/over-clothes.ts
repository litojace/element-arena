import { proportion } from "../art/creature-scale";
import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders. It holds no
 * group of its own.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
const PIECES = new RegExp(`<g ${OVER_CLOTHES}>.*?</g>`, "gs");
/** The same with the thing it hugs before its body (Redesign.hugsHeld). */
const PIECES_AND_HELD = new RegExp(
  `<g (?:${OVER_CLOTHES}|data-held="1")>.*?</g>`,
  "gs",
);

/**
 * Those pieces back on top of the body, at its scale, once the costume is on.
 * `hugsHeld`: with what its paws hug there, Pyranda's chestnut. Left under the
 * coat, the paws held nothing from the front.
 */
export function liftOverClothes(layers: Layers, hugsHeld = false) {
  const over = hugsHeld ? PIECES_AND_HELD : PIECES,
    body = layers.body ?? "",
    pieces = body.match(over);
  if (pieces)
    layers.body = `${body.replace(over, "")}<g transform="${proportion("body")}">${pieces.join("")}</g>`;
}
