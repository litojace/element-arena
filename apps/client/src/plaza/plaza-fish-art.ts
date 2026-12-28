/**
 * The pond's fish, drawn for the Fish book, the catch card and the leap
 * (SVG; the leap paints it once, plaza-leap-picture.ts). Every fish has a
 * drawing of its own, by its id (fish-art/), in its two colours from
 * PLAZA_FISH. Head to the right, in a 64 × 40 box. A fish not caught yet is
 * its shape alone, in shadow.
 */
import type { PlazaFish } from "../../../../packages/shared/src/plaza";
import { FISH_DRAWINGS } from "./fish-art/index";
import { FishPen } from "./fish-art/kit";

/** How many fish were drawn: each drawing's ids are its own. The same fish
 * can be on the page twice (the book, the catch card, the guide), and a
 * gradient shared with a hidden one paints black. */
let drawn = 0;

/** One fish, as SVG: its colours if caught, a shadow of its shape if not. */
export function fishArt(f: PlazaFish, known: boolean) {
  const draw = FISH_DRAWINGS[f.id];
  if (!draw) throw new Error(`No drawing for the fish "${f.id}" (fish-art/)`);
  const pen = new FishPen(`pzf-${f.id}-${drawn++}`),
    body = draw(pen, f.color, f.fin);
  return known ? pen.picture(body) : pen.shadow();
}
