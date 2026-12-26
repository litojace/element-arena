import type { VoidKnight } from "../mythic-art";

/** What sets one Void Knight's moments apart: its colours and its crest. */
export interface VoidTone {
  rune: number;
  hot: number;
  crest: VoidKnight["crest"];
}
