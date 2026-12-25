/**
 * Chibi proportions baked into every part: the face (head, ears, eyes, crest)
 * grows from just above the chin while the body and limbs shrink toward the
 * feet so they stay planted. The rig maps its crop boxes and pivots through
 * the same transform (see animation/assets.ts).
 */
export const FACE = { s: 1.17, cx: 100, cy: 118 },
  FRAME = { s: 0.86, cx: 100, cy: 172 };
