// What a Snoozaku design gives the battle: its skeleton (where each piece
// hangs in each view), its joints, and the pieces to paint.
import type { PieceSpec } from "../kit/atlas";
import type { PagePicture } from "../kit/page";
import type { Placement, SnoozakuCue, SnoozakuPose } from "../../boss-snoozaku";
import type { CapSeat } from "../../boss-lent-parts";
import type { SnoozakuBuild } from "./skeleton";

type Pt = { x: number; y: number };
/** The pieces of one frame, and where its parts are for the battle. */
export interface SnoozakuStand {
  images: Placement[];
  glows: Placement[];
  head: Pt;
  eyes: Pt[];
  /** Where its breath comes out, and where version 1's slam grows from. */
  tip: Pt;
  trunk: Pt;
  /** The nightcap its slam swings: its brim's middle and half its width, and how its horn stands there. */
  cap?: CapSeat;
  /** Over the net its dreams lie in. */
  net?: Pt;
  /** Where it can be hurt. */
  heart: Pt;
  view: number;
  mirrored: boolean;
  /** Its eyes' name, and how far its color has gone (0-1). */
  expr: string;
  dim: number;
}

export interface SnoozakuDesign {
  /** Names its texture. */
  name: string;
  /** The baku's skeleton, for a design that is still the baku. */
  build?: SnoozakuBuild;
  /** A body of its own: how it stands each frame; `told`, what a story comic
   *  has the baku do, over the fight's. */
  stand?(
    cue: SnoozakuCue & { gilded?: boolean },
    facing: number,
    told?: Partial<SnoozakuPose>,
  ): SnoozakuStand;
  /** Its gilded one wears gold of its own: no gold light is laid over it. */
  ownGold?: boolean;
  /** Its page has its shade on the floor. */
  shade?: boolean;
  /** Every piece on its page, painted once before the fight. */
  pieces(): PieceSpec[];
  /** The page it ships as a picture. */
  picture?: PagePicture;
}
