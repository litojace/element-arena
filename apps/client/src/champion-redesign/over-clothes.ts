import { proportion } from "../art/creature-scale";
import type { Layers } from "./registry";

/**
 * Marks a piece of a champion's own that lies over what it wears, on a layer
 * a costume is drawn on: the mossy stones on Terradon's shoulders. It holds no
 * group of its own.
 */
export const OVER_CLOTHES = 'data-over="clothes"';
/**
 * Marks a piece of its own on the torso that crosses a shoulder, under what it
 * wears: a strap. It may hold one group.
 */
export const OVER_ARMS = 'data-over="arms"';
const STONES = new RegExp(`<g ${OVER_CLOTHES}>.*?</g>`, "gs"),
  STRAPS = new RegExp(`<g ${OVER_ARMS}>(?:<g\\b[^>]*>.*?</g>|.*?)</g>`, "gs");
/** What a costume draws on a layer (skins/tailored/wear.ts). */
const DRESSED = "skin-tailored";

/**
 * From the front, lays what a champion has on its shoulders on the layer over
 * the arms, at the torso's scale and under what a costume lays there, or a
 * raised arm would cover it. Under clothes a strap stays on the torso.
 */
export function liftOntoShoulders(layers: Layers) {
  const body = layers.body ?? "",
    stones = body.match(STONES) ?? [],
    straps = body.includes(DRESSED) ? [] : (body.match(STRAPS) ?? []),
    pieces = [...straps, ...stones];
  if (!pieces.length) return;
  layers.body = pieces.reduce((art, piece) => art.replace(piece, ""), body);
  layers.shoulder = `<g transform="${proportion("body")}">${pieces.join("")}</g>${layers.shoulder ?? ""}`;
}
