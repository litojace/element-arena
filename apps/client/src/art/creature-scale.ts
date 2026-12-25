import type { CreaturePart } from "../creature-design";
/**
 * Chibi proportions baked into every part: the face (head, ears, eyes, crest)
 * grows from just above the chin while the body and limbs shrink toward the
 * feet so they stay planted. The rig maps its crop boxes and pivots through
 * the same transform (see animation/assets.ts).
 */
export const FACE = { s: 1.17, cx: 100, cy: 118 },
  FRAME = { s: 0.86, cx: 100, cy: 172 };
/** How each part is scaled into the finished picture. */
export const PROPORTIONS: Record<CreaturePart, typeof FACE> = {
  tail: FRAME,
  wings: FRAME,
  backpiece: FRAME,
  legL: FRAME,
  legR: FRAME,
  body: FRAME,
  armL: FRAME,
  armR: FRAME,
  head: FACE,
  earFar: FACE,
  ears: FACE,
  eyes: FACE,
  scarf: FRAME,
  flame: FACE,
  hat: FACE,
};
/** Where a point of part `part` lands once its proportion transform is applied. */
export function proportioned(part: CreaturePart, x: number, y: number) {
  const { s, cx, cy } = PROPORTIONS[part];
  return [cx + (x - cx) * s, cy + (y - cy) * s];
}
/** The same as an SVG transform: part `part`'s art into the finished picture. */
export function proportionMatrix(part: CreaturePart) {
  const { s, cx, cy } = PROPORTIONS[part];
  return `matrix(${s} 0 0 ${s} ${+(cx - s * cx).toFixed(3)} ${+(cy - s * cy).toFixed(3)})`;
}
