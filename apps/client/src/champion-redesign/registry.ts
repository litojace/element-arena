import type { BackWeapon } from "./back-weapon";
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { AnyMood, CreaturePart } from "../creature-design";
import type { Palette } from "../creature-palette";
import { REAR_ARMS_MIRRORED } from "../creature-profile";
import { designInUse } from "./in-use";
import { POLISHED } from "./plush";

/**
 * What a champion's design is, and which one is drawn: the one in-use.ts
 * names, unless a page asks for another with `useRedesign` (the review
 * scripts, scripts/champion-redesign/, and the visual harness,
 * tests/visual/harness/redesign.ts).
 */
export type RedesignView = "down" | "left" | "up";
/** A point a cast's light starts from (art units), on the part that carries it. */
export interface CastHand {
  part: CreaturePart;
  at: readonly [x: number, y: number];
  /** The same hand in the arm's raised drawing, if it is elsewhere there. */
  raised?: readonly [x: number, y: number];
  /** Both hands rise, the other mirroring this one: it starts between them. */
  both?: true;
  /**
   * From behind, the body, shell and tail are in front of the light, and only
   * what reaches past their outline shows. `out`: how far from the midline
   * (rig units) the hand is clear of them, and its light lies over it.
   */
  out?: number;
}
/** Arms are drawn as they rest, or straight with the paw open to be raised. */
export type ArmPose = "rest" | "raised";

/** What a design is given to draw one view with. */
export interface RedesignContext {
  /** Right views are the left drawing mirrored, by the renderer. */
  dir: RedesignView;
  palette: Palette;
  /** Prefix for every gradient and clip id the drawing defines. */
  prefix: string;
  mood: AnyMood;
  /** An eye in the champion's own style, centered on (x, 93). */
  eye: (x: number, ring: string, w: number, h: number) => string;
  /** The brow of a fighting face (mood "focus"): `eye` draws its own. */
  brow: (x: number, w: number, h: number, ink?: string) => string;
  /** An eye of light as it fights, or with a story face (art/story-faces.ts):
   *  cut along a lid, a brow of light over it. */
  lidded: (
    open: string,
    x: number,
    w: number,
    h: number,
    glow: string,
  ) => string;
  /** An eye's place in a mood other than those two, for eyes of its own ink. */
  feeling: (x: number, w: number, h: number, ink?: string) => string;
  /**
   * The catchlight of an eye of light, `w` by `h` about (x, y): the
   * champion's own, or what a Legendary or Mythical lights the eye with
   * (skins/mythic-eyes.ts). `eye` draws its own.
   */
  glint: (x: number, y: number, w: number, h: number, own: string) => string;
  /** The skin draws a see-through champion solid (SkinArt.solid). */
  solid: boolean;
  /** The skin worn, for a mark the skin has a version of its own of. */
  skin: string | null;
  /** The champion's own pieces a skin takes off (SkinArt.replaces). */
  replaced: readonly CreaturePart[];
  /** A skin's crown sits where the champion's own brow gem does. */
  crowned: boolean;
  /** In profile the near ear is drawn over the hat too (skins/ear-and-hat.ts). */
  nearEarInFront: boolean;
  /** False in a right view, which shows the champion's right side, and in a
   * costume that hides what tells the two apart (TailoredCostume.sidesAlike). */
  leftNear: boolean;
  arms: ArmPose;
  /** Its arms lie across its own body, over what a paw holds: whole at the
   *  shoulder, line and all, where one that reaches out grows from the torso. */
  across: boolean;
  /** What the costume worn puts on the arms (skins/sleeves.ts). */
  sleeve: Sleeve | null;
  /** The cloth its bare arms come out of: a jersey's. Null on the bare body. */
  sleeveless: string | null;
  /** Its tailored costume draws its arms: their sleeves and their paws. */
  tailoredArms: boolean;
  /** Its tailored costume's own touch on what it holds. */
  heldTouch?: HeldTouch;
}
/**
 * A costume's own small touch on the thing its champion holds, drawn round the
 * middle of that thing, in no group of its own (art/held-piece.ts).
 */
export type HeldTouch = (x: number, y: number) => string;
/**
 * A costume's sleeve: its cloth, its cuff's color (none where the champion's
 * own bracelet closes it), how it is cut.
 */
export interface Sleeve {
  /** The garment's front: the sleeve's color at the shoulder. */
  front: string;
  /** Its own farther down: a dark one is lighter there, so it reads. */
  cloth: string;
  /** Its garment has a seam at the armhole: what is on its front ends there. */
  seam?: boolean;
  /** The champion's line, for where the sleeve's thins to nothing. */
  ink: string;
  trim: string | null;
  /** A line of trim round the whole cloth, where no cuff closes it. */
  piping?: string | null;
  cut: "fitted" | "wide";
}
type Point = readonly [x: number, y: number];
/** Where a skin's piece sits on the right arm (skins/arm-seat.ts). */
export interface ArmSeat {
  /** The paw or wrist it is made for as the arm rests, and as it is raised. */
  rest: readonly [number, number];
  raised: readonly [number, number];
  /** How far a raised piece is turned back, to stand upright (degrees). */
  turn: number;
}
/** Where a plate goes round the right wrist, and its turn from an arm that hangs. */
export interface WristSeat {
  at: readonly [number, number];
  /** Degrees. */
  turn: number;
}
/** The outer top of the right shoulder, and how far the arm slopes there. */
export interface ShoulderSeat {
  at: readonly [number, number];
  /** Degrees from lying level, going down to the viewer's right. */
  turn: number;
}
export type Layers = Partial<Record<CreaturePart, string>>;
export type RestingHold = "grips" | "on-top";
export interface Redesign {
  palette: Palette;
  draw: (ctx: RedesignContext) => { layers: Layers; defs: string };
  /** Joints that moved (art units, facing left for the side). */
  pivots?: Partial<
    Record<RedesignView, Partial<Record<CreaturePart, [number, number]>>>
  >;
  /**
   * The turn a limb gives for the game's arm pose (rig-limbs.ts). `up` is the
   * sign that raises it outward in this view. `raise` is there side on in a
   * greeting or a victory, whose moves are told from the front: how far the
   * move lifts this arm (radians; below 0 it is drawn in over the belly).
   */
  limbSwing?: (
    turn: number,
    pose: { up: 1 | -1; casting: boolean; lateral: boolean; raise?: number },
  ) => number;
  /** A raised arm: how far its shoulder slides (rig units), and its length. */
  armReach?: { slide: number; length: number };
  /**
   * In profile, how far forward and down the near shoulder moves as that arm
   * strikes (rig units), for one hidden by a ruff or a scarf: the paw comes
   * out below it.
   */
  strikeOut?: readonly [forward: number, down: number];
  /**
   * The design draws its arms a second time for when they are raised
   * (RedesignContext.arms); the rig changes over by the arm's angle.
   * In these views: in the others the resting arm serves, however it swings.
   */
  raisedArms?: readonly RedesignView[];
  /**
   * That drawing is the resting one, only open at the shoulder: it lies and
   * grows as the resting one does, with all it has on. "bare": a costume's
   * sleeve covers the shoulder, so there the resting one serves. "worn": its
   * costumes' sleeves open at the shoulder too.
   */
  raisedAsResting?: "bare" | "worn";
  /** The turn that drawing takes over at (radians), for limbs that never swing
   *  as far as the others' (rig-limbs.ts, RAISED_AT). */
  raisedAt?: number;
  /**
   * How much longer that drawing is than the shared build's, from the shoulder
   * to the wrist, for one with long arms (art units): a costume's sleeve on it
   * is cut as much longer (skins/tailored, `TailorView`).
   */
  raisedLonger?: number;
  /**
   * How long that drawing grows from the front, times itself, where not as the
   * others' (rig-limbs.ts, RAISED_TO).
   */
  raisedGrows?: number;
  /**
   * The most a tail turns down toward the floor (radians), for a fat tail that
   * lies low and would sink into it.
   */
  tailDrop?: number;
  /** How much lower the brow of a closed or glowing eye sits in a fight (art units). */
  lowBrow?: number;
  /** How much lower its fighting lid comes, and the brow with it, under a strap (art units). */
  lowLid?: number;
  /**
   * What it wears lies right over its brow (goggles, a lens, a brow gem), or
   * does so seen from the side: a story face's brow keeps under it
   * (art/story-eye.ts).
   */
  overBrow?: "always" | "side";
  /** Where it casts from, if not a soft build's paw: its fin, wing or grip. */
  castHand?: Record<RedesignView, CastHand>;
  /** The most it swings up (radians), for one whose end would hide behind the wings. */
  tailLift?: number;
  /** The widest its wings open in a move (1: as at rest), short of the tail's end. */
  wingSpread?: number;
  /**
   * How much taller its crest grows in a move (1: not at all), for a crest
   * rooted low behind the head, which a tall stretch would pull out.
   */
  crestStretch?: number;
  /** In profile, how far forward a skin's crest stands, clear of its horns (art units). */
  crestForward?: number;
  /** How the arm with an upright prop is held (rig.ts, UPRIGHT_PROP_ARM). */
  propArm?: {
    front: number;
    side: number;
    swing: number;
    sideSwing?: number;
    /**
     * In profile what it holds stands out in front: how far the arm turns
     * (radians) up before that meets the face, and down.
     */
    sideRange?: readonly [up: number, down: number];
    /** In profile, how far a strike raises it toward the target (radians). */
    sideStrike?: number;
  };
  /**
   * The middle of the head of what it holds, in the finished picture's units,
   * for the skins that put their own emblem there (skins/legend-details.ts).
   */
  propHead?: Record<RedesignView, readonly [number, number]>;
  /** The other end of it: the foot of its handle. */
  propFoot?: Record<RedesignView, readonly [number, number]>;
  /**
   * What it wears on its brow is set in the head: it turns with the head, never
   * on a spring of its own, which would lift it off the brow's edge in profile.
   */
  browGearSet?: true;
  /** Its arms come out from under its torso: from behind only, or in front too. */
  armsUnder?: true | "behind";
  /** Both its ears stand behind the head: side on, the near one may cross a hat. */
  earsBehind?: true;
  /**
   * It hugs what it holds before its body, drawn on the body's own layer from
   * the front: that goes to a paw, over what is worn (hugged.ts). Tidefin's
   * sword belt is marked as held on that layer too, and stays under the coat.
   * How a resting paw has a costume's thing as its arm starts to rise
   * (animation/hugged-pose.ts): "grips" it from in front, or, where a wide
   * sleeve would hide it, has it "on-top".
   */
  hugsHeld?: RestingHold;
  /** Its arms are fins: wide fans no sleeve goes on, over a mantle's hem. */
  finArms?: true;
  /**
   * Something lies on its near shoulder in profile, on a layer of its own over
   * the arm (`shoulder`): how much of the arm's turn it takes.
   */
  shoulderPiece?: { share: number };
  /**
   * Its shell in profile when it has pulled into it (Shell Up): the middle of
   * its foot, in the finished picture's units, which goes where the champion
   * stood, and how much larger it is drawn, to be as large as from the front.
   */
  tuckedShell?: { foot: Point; size: number };
  /** A weapon on its back, which its paw takes for a strike. */
  backWeapon?: BackWeapon;
  /**
   * Where the skins' cuffs or small held things go, in the finished picture's
   * units: the right arm's, which the left one mirrors.
   */
  armSeat?: Partial<Record<RedesignView, ArmSeat>>;
  /**
   * The paw that carries nothing of its own, on the viewer's left from the
   * front, in the same units: a costume's thing goes in it (skins/free-paw.ts).
   * In profile it is the far one, where that shows.
   */
  freePaw?: { down: Point; left?: Point };
  /** Where a skin's plate goes on the right wrist, in the same units. */
  wrists?: Record<RedesignView, WristSeat>;
  /** Where a skin's shoulder pads sit, at rest and on a raised arm. */
  shoulders?: Partial<
    Record<RedesignView, Record<"rest" | "raised", ShoulderSeat>>
  >;
  /** The body's own garment pattern, where the old cut no longer fits it. */
  garmentCut?: Record<RedesignView, string>;
  /** The same for a robe or a gown, down to the feet (skins/long-garments.ts). */
  longCut?: Record<RedesignView, string>;
  /**
   * Half the width of its body, where that is more than the garment pattern
   * says: an Epic coat's back is hung by it.
   */
  girth?: number;
  /** How far the art reaches below the standard feet line (ground.ts). */
  groundDrop?: number;
}

export const isLateral = (dir: Facing) => dir === "left" || dir === "right";

const asked = new Map<CharacterId, Redesign | null>();

/** Draw `id` in this design from now on (null: the classic drawing). */
export function useRedesign(id: CharacterId, design: Redesign | null) {
  asked.set(id, design);
}
/** The design a champion is drawn in, if not the classic drawing. */
export const redesignOf = (id: CharacterId): Redesign | undefined =>
  asked.has(id) ? (asked.get(id) ?? undefined) : designInUse(id);
/**
 * The arms a champion has a raised drawing of in a view: one that holds
 * something stays.
 */
export function raisedArmsOf(
  id: CharacterId,
  dir: Facing,
): ("armL" | "armR")[] {
  const design = redesignOf(id);
  const view = dir === "right" ? "left" : dir;
  if (!design?.raisedArms?.includes(view)) return [];
  return design.propArm ? ["armL"] : ["armL", "armR"];
}
/**
 * The raised drawings its own look needs in one view: the left arm is the
 * right one mirrored, and in profile only the near arm, the right, is raised.
 * (One that hugs something has the left arm's too, holding it: hugged.ts.)
 */
export function raisedDrawingsOf(id: CharacterId, dir: Facing) {
  const arms = raisedArmsOf(id, dir);
  return arms.filter(
    (arm) => arm === "armR" || (!isLateral(dir) && !arms.includes("armR")),
  );
}

type Box = readonly [x: number, y: number, w: number, h: number];
/**
 * Every part of a design that isn't the game's is cropped to the whole canvas:
 * a sketch needs no measured crops, except to compare its frame cost.
 */
const REDESIGN_BOX: Box = [-14, -30, 228, 236];
/** View → part → where its drawings reach, or null where it draws nothing. */
export type Crops = Partial<
  Record<Facing, Partial<Record<CreaturePart, Box | null>>>
>;
const measured = new Map<string, Crops>();
/** Crop a sketch's look (its key: animation/rig-drawings.ts) to these measured boxes. */
export function useRedesignCrops(look: string, crops: Crops) {
  measured.set(look, crops);
}
/**
 * A sketch's crop for a part, in the look with that key; undefined for the
 * game's own drawings, whose crops are measured (animation/rig-bounds.ts).
 */
export function sketchBox(
  id: CharacterId,
  look: string,
  dir: Facing,
  part: CreaturePart,
): Box | null | undefined {
  const own = measured.get(look)?.[dir]?.[part];
  if (own !== undefined) return own;
  const design = redesignOf(id);
  return design && design !== POLISHED[id] ? REDESIGN_BOX : undefined;
}

const OTHER_ARM: Partial<Record<CreaturePart, CreaturePart>> = {
  armL: "armR",
  armR: "armL",
};
/** In profile the arm toward the viewer, which a shoulder piece lies on. */
const NEAR_ARM = "armR";
/**
 * A redesigned champion's own joint for a part, if it moved. Arms that change
 * sides from behind (REAR_ARMS_MIRRORED) take the other shoulder there.
 */
export function redesignPivot(
  id: CharacterId,
  dir: Facing,
  part: CreaturePart,
): [number, number] | undefined {
  const shoulder =
    dir === "up" && REAR_ARMS_MIRRORED.has(id) ? OTHER_ARM[part] : undefined;
  const joint =
    redesignOf(id)?.pivots?.[dir === "right" ? "left" : dir]?.[
      shoulder ?? (part === "shoulder" ? NEAR_ARM : part)
    ];
  if (!joint) return undefined;
  return dir === "right" ? [200 - joint[0], joint[1]] : [...joint];
}
