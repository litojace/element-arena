import type { CreaturePart } from "../../creature-design";
import type { Facing } from "../../animation/controller";
import type { Pt } from "../../champion-redesign/kit";
import type {
  ArmPose,
  HeldTouch,
  RedesignView,
} from "../../champion-redesign/registry";
import type { Kit as SoftKit } from "../../champion-redesign/plush/soft";
import type { Wearer } from "./hand-size";
import type { OverTail } from "./over-tail";

/**
 * A tailored costume: a garment drawn on the 2.0 body itself, in the body's
 * own art units (before the chibi proportions), so its lines, its light and
 * its scale are the champion's own. The kit beside this file holds what every
 * garment is made of; a costume (costumes/) only says how it is cut.
 */
export interface Kit extends SoftKit {
  /** Who wears it: what is drawn of its hands takes its size (hand-size.ts). */
  wearer: Wearer;
  /** The view it is drawn in (TailorView.dir). */
  view: RedesignView;
  /** For what a paw holds: where its sleeve ends (TailoredLayer.cuffEnds). */
  cuffEnds?: Pt;
}
export interface TailorView {
  /** Right views are the left drawing mirrored. */
  dir: RedesignView;
  /**
   * The way it truly faces. "right" only reaches a costume that asks for it
   * (`ownRight`): it is drawn facing left and mirrored all the same, with the
   * wearer's right side toward the viewer.
   */
  facing: Facing;
  /**
   * The view its arms are drawn in: a champion whose arms are turned over from
   * behind (REAR_ARMS_MIRRORED) has them drawn there as from the front, with
   * all they hold.
   */
  armsDir: RedesignView;
  /** Only an arm's own layer may differ by this (wear.ts). */
  arms: ArmPose;
  /** They lie across its own body (RedesignContext.across). */
  across?: boolean;
  /** How much longer its raised arms are than the shared build's
   *  (Redesign.raisedLonger). */
  raisedLonger?: number;
  /** The Awakening stage of a Mythical, 1 to 3; 1 for every other costume. */
  stage: number;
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
   * Over all that, what the champion wears on its left side alone (Pyranda's
   * bead of worry): the right view, else the left one mirrored, leaves it out.
   */
  leftSide?: Piece;
  /** On the head: light falling on the champion's own face, under its mouth. */
  faceLight?: Piece;
  /**
   * What stays of the champion's own part, as a path in the body's art units:
   * a sleeve leaves only the paw, so no fur shows at its armhole. An empty path
   * leaves nothing: what a closed helm hides is not painted either.
   */
  keep?: string;
  /**
   * On a sleeve: the middle of its open end's lip. Bare fur between it and a
   * paw that holds something shows one arm, with no line across it
   * (closed-paw.ts).
   */
  cuffEnds?: Pt;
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
   * (legend-props.ts).
   */
  candle?: (dir: "down" | "left") => Candle;
  /** Takes off what the champion itself holds (SkinArt.heldOff). */
  heldOff?: boolean;
  /** Its own small touch on what the champion holds: rain on the chestnut. */
  heldTouch?: HeldTouch;
  /** Leaves the champion its own bare arms, and the way they hold things. */
  bareArms?: boolean;
  /** Its raised arms come bare out of armholes in this cloth
   *  (RedesignContext.sleeveless). */
  armholes?: string;
  /** Takes off what it wears on its wrists, under long sleeves (older-look.ts). */
  bareWrists?: boolean;
  /**
   * The whole look is its own: the pattern and the stage pieces the skin had
   * before (a Mythical's: mythic-art.ts, goldmend-angel.ts) are left out.
   */
  whole?: boolean;
  /**
   * What it wears on the head goes round it (a helm, a hood, a veil): in
   * profile that may lie on the cheek behind the eye, as from no other piece
   * (tests/visual/face-clear.spec.ts).
   */
  headdress?: boolean;
  /**
   * What closes on one side of it differs from the right (a kimono crosses
   * left over right, crossed-front.ts). The layers it draws otherwise there
   * get a picture of their own; the others still share the left one's.
   */
  ownRight?: boolean;
  /** In profile the near ear comes out through its helm (ear-and-hat.ts). */
  earThrough?: boolean;
  /** Keeps the champion's own crest, which the skin's older drawing takes off. */
  ownCrest?: boolean;
  /**
   * More of the champion's own pieces that come off for it, by their layer
   * (SkinArt.replaces): Halcyra's lens and gem, not its beak.
   */
  takesOff?: readonly CreaturePart[];
  /**
   * In profile it covers what only one side of the champion has (Pyranda's
   * sweat drop on its left temple, Halcyra's lens). That is left out, and one
   * picture serves both sides (animation/mirrored-art.ts).
   */
  sidesAlike?: boolean;
  /**
   * Lays something on the shoulders, over the arms and under the head, from the
   * front and the side (from behind it goes on the body's layer). The rig
   * gives only the champions that need it that layer (animation/assets.ts
   * partsFor).
   */
  onShoulders?: boolean;
  /**
   * How it lies over the root of its champion's tail, from behind; without it
   * nothing covers the root, and fur runs on into fur (over-tail/). By stage
   * where what lies over it grows with the Awakening.
   */
  overTail?: OverTail | ((stage: TailorView["stage"]) => OverTail);
  dress: (view: TailorView) => TailoredLayers;
}
