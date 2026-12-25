import type { CreaturePart } from "../../creature-design";
import type { ArmPose, RedesignView } from "../../champion-redesign/registry";
import type { RaisedArms } from "../../champion-redesign/rig-limbs";
import type { Kit } from "../../champion-redesign/plush/soft";

/**
 * A tailored costume: a garment drawn on the 2.0 body itself, in the body's
 * own art units (before the chibi proportions), so its lines, its light and
 * its scale are the champion's own. The kit beside this file holds what every
 * garment is made of; a costume (costumes/) only says how it is cut.
 */
export type { Kit };
export interface TailorView {
  /** Right views are the left drawing mirrored. */
  dir: RedesignView;
  /** Only an arm's own layer may differ by this (wear.ts). */
  arms: ArmPose;
  /**
   * Painted for a fight, where the whole champion is some 40 to 80 pixels
   * tall: a small prop keeps its shape and its colors, and leaves out what
   * would only turn to noise there.
   */
  small: boolean;
}
/** Draws one piece; its gradients and clips go in the kit it is handed. */
export type Piece = (k: Kit) => string;
export interface TailoredLayer {
  /** Behind the champion's own part. */
  under?: Piece;
  over?: Piece;
  /**
   * What stays of the champion's own part, as a path in the body's art units:
   * a sleeve leaves only the paw, so no fur shows at its armhole.
   */
  keep?: string;
}
export type TailoredLayers = Partial<Record<CreaturePart, TailoredLayer>>;
export interface Candle {
  part: CreaturePart;
  x: number;
  y: number;
}
export interface TailoredCostume {
  /**
   * Where its lamp's candle burns, in the picture's own units (as the rig's
   * mounts take them), for the living flame the rig draws over it
   * (legend-props.ts). `raised`: the arms that show their raised drawing now.
   */
  candle?: (dir: "down" | "left", raised?: RaisedArms) => Candle;
  /**
   * The arm that carries something to be kept level (a lamp on an open palm):
   * in fights and on the stages it only sways, whatever the pose
   * (rig-limbs.ts, `carryLevel`), and needs no raised drawing there. The other
   * arm does the greeting and the casting.
   */
  carries?: "armL";
  /** Takes off what the champion itself holds (SkinArt.heldOff). */
  heldOff?: boolean;
  dress: (view: TailorView) => TailoredLayers;
}
