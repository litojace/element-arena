/**
 * Who can stand in a comic besides the champions: a Keeper, a villager
 * (03-chapter-1.md). Each is a file of its own in this folder and one line
 * in index.ts, as the comics, backdrops and cues are.
 *
 * A guest draws itself with the art the game already has for it (a raid
 * boss's rig, a pet's), posed by the same data as a champion: a move, a
 * way to look, a face, and how brightly its lights burn.
 */
import type Phaser from "phaser";
import type { Acting } from "../../../animation/acting";
import type {
  AnimationPose,
  AnimationState,
} from "../../../animation/controller";
import { LID_DOWN } from "../../../animation/closed-lids";
import type { Gaze } from "../../../art/story-faces";
import type { AnyMood } from "../../../creature-design";
import type { MessageKey } from "../../../i18n";
import type { PoseOrder } from "../comic-actors";
import type { Arms } from "../comic-timing";
import type { Room } from "../figure-room";
import type { Carried } from "./carried";
import type { CrownPlace } from "./seeing-stars";
import type { GlassesPlace } from "./sunglasses";

/** What a figure does this frame. */
export interface RigFrame {
  order: PoseOrder;
  /** The move held now (a trigger plays over it, then gives way). */
  held: AnimationState;
  /** Rig units a second, 0 standing. */
  speed: number;
  /** AnimationPose.treads (champions). */
  treads?: AnimationPose["treads"];
  /** Its face, or undefined for the one its move brings. */
  mood: AnyMood | undefined;
  /** Where its eyes look on the reader's screen, if not where its face does. */
  gaze?: Gaze;
  /** How far open its eyes are, 0 to 1, as its head turns. */
  lids?: number;
  /** How far it has changed into its next look, 0 to 1. */
  changed: number;
  /** How far it leans, degrees (champions and villagers). */
  lean?: number;
  /** How far its crest leans, radians (champions; a guest has none). */
  crest?: number;
  /** How strongly its tail glows, 0 to 1 (champions). */
  tailCharge?: number;
  /** It rocks `by` radians about the ground, `foot` rig units under its anchor
   *  (champions). */
  rocks?: { by: number; foot: number };
  /** How far its arms are held out (champions). */
  arms?: Arms;
  /** What its gestures have its body do (champions). */
  acting?: Acting;
  /** How far into its panel, ms; none in a still, which shows the end. */
  ms?: number;
  /** How far the sunglasses it wears have come into view, 0 to 1 (all). */
  worn?: number;
  /** How many times its own width it is drawn (PanelSpot.width), if not 1. */
  wide?: number;
  /** How far down it is under what it bears up, 0 to 1 (Cragmuff). */
  bears?: number;
  /** How high it is over the ground on its way, percent of the panel. */
  aloft?: number;
  /** How much is left of the shadow a Keeper's own drawing has under it, 0
   *  to 1 (comic-timing.ts ownShadeAt). */
  ownShade?: number;
  /** Its eyes closed in sleep (champions, pets, Fawnfare). */
  asleep?: boolean;
  /** Nothing flies off it at random (AnimationPose.noSparks, champions). */
  noSparks?: boolean;
}

/** Whether a guest's eyes are shut as its head turns: it has no lid to lower,
 *  but a closed eye to show (closed-lids.ts has a champion's). */
export const shutToTurn = ({ lids = 1 }: Pick<RigFrame, "lids">) =>
  lids < LID_DOWN;

/** A figure in the comic's rig game: a champion's rig, or a guest's. */
export interface ComicRig {
  /** Play a move once, `ms` long, from `now`. */
  trigger(move: AnimationState, now: number, ms: number): void;
  /** Draw it with its anchor at (x, y), `scale` canvas px a rig unit. */
  render(
    frame: RigFrame,
    x: number,
    y: number,
    now: number,
    scale: number,
    alpha: number,
  ): void;
  /**
   * What it is drawn from, seen from where `order` faces: each texture, the
   * px a rig unit it was painted at, and how to draw it from less
   * (`share` of its size): the comic shrinks them to the figure's size, or
   * a small figure's outlines come out in steps. A figure that has none
   * is drawn from its art as it is.
   */
  parts?: readonly RigPart[];
  /**
   * Where sunglasses lie on it, just rendered: over its eyes, or at each
   * edge of its head seen from behind.
   */
  glassesOn?(): readonly GlassesPlace[];
  /** The top of its head, just rendered, in the container it draws in. */
  crownOn?(): CrownPlace | undefined;
  /** What grows on its head, just rendered, if anything does. */
  crestOn?(): Phaser.GameObjects.Image | undefined;
  /**
   * How far its move has it off the ground just now, rig units (a cheer's
   * bounce): its shadow draws in with it. A figure that never hops has none.
   */
  readonly lift?: number;
  /** From the front, whether its own things leave only its paw on the reader's
   *  left to act with. */
  leadsLeft?(): boolean;
  /**
   * Puts `image` under its near arm, over its body, and returns true (a
   * figure with no such arm: false). An image under the arm is placed from
   * its anchor, in rig units, and goes where the body goes.
   */
  underArm?(image: Phaser.GameObjects.Image): boolean;
  destroy(): void;
}

/** A champion's rig draws its art at half size (rig.ts): art units a rig unit. */
export const ART_PER_RIG_UNIT = 2;

/** A figure's middle over its feet, in rig units: what it turns about. */
export const FIGURE_MIDDLE = 45;
/** An order's tilt in radians. */
export const tiltOf = (order: PoseOrder) => ((order.tilt ?? 0) * Math.PI) / 180;

export interface RigPart {
  key: string;
  painted: number;
  setShare(share: number): void;
}

/** Makes a figure in a scene, over those of a lower `depth`. */
export type RigMaker = (
  scene: Phaser.Scene,
  depth: number,
  order: PoseOrder,
) => ComicRig;

/** A box on a figure, in shares of its width and height from its top left. */
export interface FaceSpot {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Guest {
  /**
   * Its name on its bubbles: a proper name, the same in every language, or
   * the line it is written by ("Copy": what it is, not what it's called).
   */
  name: string | { line: MessageKey };
  /** The element whose colour its name tag takes (lowercase, --el-*). */
  element: string;
  /**
   * Where its face is, seen from the front and looking left, when that
   * isn't at its top: a bubble's tail goes there (bubbles/panel-map.ts).
   */
  face?: { front: FaceSpot; side: FaceSpot };
  /**
   * And what it wears there, the same way: a pearl, a nightcap. Words keep
   * off it as off a champion's ears. (Only with a `face`.)
   */
  crown?: { front: FaceSpot; side: FaceSpot };
  /** A thing, with no face to keep clear (the Storm Twins' ribbon). */
  faceless?: true;
  /** A Keeper: its lines are grand unless they say otherwise (BubbleVoice). */
  keeper?: true;
  /**
   * How tall it is drawn at its flattest, in rig units, where that is under
   * a figure's least (painted-size.ts): a ribbon stretched tight.
   */
  shortest?: number;
  /**
   * The room it needs round its feet where a champion's (ROOM) is too small:
   * a long shadow, a wide body.
   */
  room?: Partial<Room>;
  /**
   * In a `light` it draws its shadow itself: it is sized and stood by its
   * body, measured in none (comic-actors.ts inOwnLook).
   */
  ownShadow?: true;
  /** The painted pictures it always has with it (carried.ts). */
  pictures?: readonly string[];
  /** What it carries, and where on it (carried.ts). */
  carries?: readonly Carried[];
  /**
   * Fetch and paint its art, before the comic opens: what the poses `seen`
   * show of it (all of it, if none are named). `rest` is asked before each
   * small piece of work (pace.ts). `sharp`: px a unit it fills at its
   * biggest, if it is to be painted for that and not as usual (sharpness.ts).
   */
  prepare(
    seen?: readonly PoseOrder[],
    rest?: () => Promise<void>,
    sharp?: number,
  ): Promise<RigMaker>;
}
