// What a Prismell design gives the battle: its skeleton (where each piece
// hangs in each view), its temper, and the pieces to paint.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { PrismellBuild } from "./skeleton";

export interface PrismellDesign {
  /** Names its texture. */
  name: string;
  build: PrismellBuild;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
  /** The page it ships as a picture. */
  picture?: PagePicture;
}
