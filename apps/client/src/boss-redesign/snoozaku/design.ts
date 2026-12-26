// What a Snoozaku design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { SnoozakuBuild } from "./skeleton";

export interface SnoozakuDesign {
  /** Names its texture. */
  name: string;
  build: SnoozakuBuild;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
  /** The page it ships as a picture. */
  picture?: PagePicture;
}
