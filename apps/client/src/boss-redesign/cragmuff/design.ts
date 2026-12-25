// What a Cragmuff design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { CragmuffLookId } from "../../boss-cragmuff-art";
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { CragmuffBuild } from "./skeleton";

export interface CragmuffDesign {
  /** Names its texture. */
  name: string;
  build: CragmuffBuild;
  /** Every piece on a look's page, painted once before the fight. */
  pieces(look: CragmuffLookId): PieceSpec[];
  /** The pages it ships as pictures. */
  pictures?: Partial<Record<CragmuffLookId, PagePicture>>;
}
