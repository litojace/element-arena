// What a Tidelotl design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type Phaser from "phaser";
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
  /** How long it readies itself before it starts to sink (s). */
  readies?: number;
  /** What of it still cuts the water at a point while it is under. */
  tip?(
    g: Phaser.GameObjects.Graphics,
    at: { x: number; y: number },
    time: number,
    alpha: number,
  ): void;
  /** The pages it ships as pictures. */
  pictures?: Partial<Record<LotlLook, PagePicture>>;
}
