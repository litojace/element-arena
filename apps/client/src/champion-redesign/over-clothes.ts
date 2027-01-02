import { proportion } from "../art/creature-scale";
import { groupsWith } from "../art/marks";
import { comingOut, type Kit } from "./plush/soft";
import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
/** Marks the end of a strap that crosses a shoulder, once more (`overShoulder`). */
const OVER_ARMS = 'data-over="arms"';
/**
 * Marks a layer that carries on the torso's own picture over a raised arm: with
 * both arms down the rig leaves it out, and so does a whole picture
 * (creatureSvgRenderer).
 */
export const ONLY_RAISED = 'data-over="raised-arm"';
export const isOnlyRaised = (svg: string) => svg.includes(ONLY_RAISED);
/** What a costume draws on a layer (skins/tailored/wear.ts). */
const DRESSED = "skin-tailored";

/** Over how much of its length (art units) that end comes out of the strap. */
const STRAP_MELTS = 5;
/**
 * A strap on the torso from the front. A raised arm lies over the torso and
 * would cut it, so its end over the shoulder, above `foot`, is there once more,
 * for `overRaisedArms`, with no outline of its own, as on the torso. It comes
 * softly out of the strap below it: a cut edge showed as a line across.
 */
export const overShoulder = (k: Kit, strap: string, foot: number) =>
  strap +
  overArms(
    comingOut(k, "strapEnd", strap, [100, foot], [100, foot - STRAP_MELTS]),
  );
/** Art of a strap's end that is there over a raised arm alone. */
export const overArms = (end: string) =>
  `<g ${OVER_ARMS} stroke="none">${end}</g>`;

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
 * Lays what a champion has on its shoulders on the layer over the arms too, at
 * the torso's scale and under what a costume lays there: a strap, and from the
 * front its stones. What it wears covers a strap.
 */
export function overRaisedArms(layers: Layers, dir: "down" | "up") {
  const body = layers.body ?? "",
    dressed = body.includes(DRESSED),
    straps = groupsWith(body, OVER_ARMS),
    stones = dir === "down" ? groupsWith(body, OVER_CLOTHES) : [],
    pieces = [...(dressed ? [] : straps), ...stones];
  if (straps.length) layers.body = without(body, straps);
  if (!pieces.length) return;
  const worn = layers.shoulder ?? "",
    stays = !drawsSomething(worn),
    only = stays ? ` ${ONLY_RAISED}` : "";
  // (A layer with a garment on it is always shown: the stones are on it alone.)
  if (!stays) layers.body = without(layers.body ?? "", pieces);
  layers.shoulder = `<g transform="${proportion("body")}"${only}>${pieces.join("")}</g>${worn}`;
}
