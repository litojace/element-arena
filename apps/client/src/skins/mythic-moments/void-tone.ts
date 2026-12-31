import type { VoidKnight } from "../mythic-art";
import type { Metal } from "./void-stone";

/** What sets one Void Knight's moments apart: its colours, its
 *  crest and its metal. */
export interface VoidTone {
  rune: number;
  hot: number;
  crest: VoidKnight["crest"];
  metal: Metal;
}
