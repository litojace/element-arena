// What a Storm Twins design gives the battle: their skeleton (how each piece
// is laid), their temper, and the pieces to paint, both twins on one page.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { TwinBuild } from "./skeleton";

export interface TwinsDesign {
  /** Names its texture. */
  name: string;
  build: TwinBuild;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
  /** The page it ships as a picture. */
  picture?: PagePicture;
}
