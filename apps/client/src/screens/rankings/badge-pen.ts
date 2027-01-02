import { INK, type Material } from "../../art/rarity-materials";

/** The strokes every badge is drawn with. */
export interface Pen {
  m: Material;
  /** The lit face's gradient. */
  face: string;
}
/** A solid: an ink rim, the material, and what is drawn on it. */
export const solid = (d: string, fill: string, on = "") =>
  `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="4.600" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/>${on}`;
export const at = (d: string, fill: string, o = 1) =>
  `<path d="${d}" fill="${fill}"${o < 1 ? ` fill-opacity="${o}"` : ""}/>`;
export const line = (d: string, c: string, w: number) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
