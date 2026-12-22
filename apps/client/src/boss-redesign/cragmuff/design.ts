// What a Cragmuff design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { CragmuffBuild } from "./skeleton";
import type { PieceSpec } from "../kit/atlas";

export interface CragmuffDesign {
  /** Names its texture. */
  name: string;
  build: CragmuffBuild;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
}
