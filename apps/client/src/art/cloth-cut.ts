import { groups, maskWithout } from "./costume-cut";
import { inked } from "./face";

/** How far a print stays off the cloth's own ink. */
const MARGIN = 0.6;
/** A part drawn at a champion's proportions is one group round it all. */
const PROPORTIONS = /^(?:<g transform="matrix\([^)]*\)">)*/;
/**
 * A mask (`id`) that keeps a print off the cloth a champion wears on that part
 * (`wornCloth`, champion-redesign/kit.ts). Empty when it wears none.
 */
export function clothCut(id: string, layer: string): string {
  const cloth = groups(layer, '<g data-cloth="1">').join("");
  if (!cloth) return "";
  const open = PROPORTIONS.exec(layer)![0],
    close = "</g>".repeat(open.split("<g ").length - 1);
  return maskWithout(id, open + inked(cloth, MARGIN) + close);
}
