// What a Tidelotl design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { LotlLook } from "./palette";
import type { LotlBuild, LotlOwnBody } from "./skeleton";

export interface TidelotlDesign {
  /** Names its texture. */
  name: string;
  build: LotlBuild | LotlOwnBody;
  /** Every piece on a look's page, painted once before the fight. */
  pieces(look: LotlLook): PieceSpec[];
  /** The pages it ships as pictures. */
  pictures?: Partial<Record<LotlLook, PagePicture>>;
}
