import { proportion } from "../art/creature-scale";
import { groupsWith } from "../art/marks";
import type { Kit } from "./plush/soft";
import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
/** Marks the end of a strap that crosses a shoulder, once more (`overShoulder`). */
const OVER_ARMS = 'data-over="arms"';
/**
 * Marks a layer that is the torso's own picture again, over a raised arm: with
 * both arms down it shows nothing new, and the rig leaves it out.
 */
export const ONLY_RAISED = 'data-over="raised-arm"';
export const isOnlyRaised = (svg: string) => svg.includes(ONLY_RAISED);
/** What a costume draws on a layer (skins/tailored/wear.ts). */
const DRESSED = "skin-tailored";

/**
 * A strap on the torso from the front. A raised arm lies over the torso and
 * would cut it, so its end over the shoulder (inside the path `end`) is there
 * once more, for `overRaisedArms`, with no outline of its own, as on the torso.
 */
export const overShoulder = (k: Kit, strap: string, end: string) =>
  `${strap}<g ${OVER_ARMS} stroke="none">${k.cut(strap, end)}</g>`;

const without = (art: string, pieces: readonly string[]) =>
  pieces.reduce((left, piece) => left.replace(piece, () => ""), art);

/**
 * Its own pieces back on top of the body, at its scale, once the costume is on.
 */
export function liftOverClothes(layers: Layers) {
  const body = layers.body ?? "",
    pieces = groupsWith(body, OVER_CLOTHES);
  if (pieces.length)
    layers.body = `${without(body, pieces)}<g transform="${proportion("body")}">${pieces.join("")}</g>`;
}

const drawsSomething = (art: string) =>
  art.replace(/<\/?g\b[^>]*>/g, "") !== "";
/**
 * From the front, lays what a champion has on its shoulders on the layer over
 * the arms too, at the torso's scale and under what a costume lays there. What
 * it wears covers a strap.
 */
export function overRaisedArms(layers: Layers) {
  const body = layers.body ?? "",
    dressed = body.includes(DRESSED),
    straps = groupsWith(body, OVER_ARMS),
    pieces = [...(dressed ? [] : straps), ...groupsWith(body, OVER_CLOTHES)];
  if (straps.length) layers.body = without(body, straps);
  if (!pieces.length) return;
  const worn = layers.shoulder ?? "",
    stays = !drawsSomething(worn),
    only = stays ? `${ONLY_RAISED} ` : "";
  // (A layer with a garment on it is always shown: the stones are on it alone.)
  if (!stays) layers.body = without(layers.body ?? "", pieces);
  layers.shoulder = `<g ${only}transform="${proportion("body")}">${pieces.join("")}</g>${worn}`;
}
