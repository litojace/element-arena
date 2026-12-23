// What an Inkpurr design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { InkBuild } from "./skeleton";

export interface InkpurrDesign {
  /** Names its texture. */
  name: string;
  build: InkBuild;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
  /** Its page, shipped as a picture. */
  picture?: PagePicture;
}
