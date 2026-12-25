import type { CharacterId } from "@arena/shared";
import type Phaser from "phaser";
import { wornWeapon, type BackWeapon } from "../champion-redesign/back-weapon";
import { SKIN_ART } from "../skins/skin-art";
import type { Facing } from "./controller";
import { approach, eased } from "./presence-fade";

type Point = readonly [x: number, y: number];
export interface Pose {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
}
/** A weapon in its picture: from the picture's joint, in rig units. */
export interface WeaponInImage {
  grip: Point;
  tip: Point;
}
/** The paw that takes it, and which way it then points (radians). */
export interface Paw {
  x: number;
  y: number;
  angle: number;
}

/** A layer's picture is drawn at twice the rig's units. */
const PICTURE = 0.5;
/** How long the paw takes to draw it, and to put it back (ms). */
const DRAW = 90,
  PUT_BACK = 160;

/**
 * A champion's weapon in the picture of its back in this view, `joint` being
 * where that picture turns (rig units), and what a costume carries there.
 */
export function weaponInImage(
  id: CharacterId,
  dir: Facing,
  joint: { x: number; y: number },
  skin?: string,
): WeaponInImage | undefined {
  const line = wornWeapon(
    id,
    dir,
    skin && SKIN_ART[skin]?.onPole ? "pole" : "worn",
  );
  if (!line) return undefined;
  const at = ([x, y]: Point) =>
    [(x - 100) * PICTURE - joint.x, (y - 130) * PICTURE - joint.y] as const;
  return { grip: at(line.grip), tip: at(line.tip) };
}

/**
 * Which way it points from a paw at the end of an arm: on from the arm, its
 * tip a little higher (BackWeapon.raise).
 */
export function pointedFrom(
  { raise }: BackWeapon,
  dir: Facing,
  shoulder: Pick<Pose, "x" | "y">,
  paw: Omit<Paw, "angle">,
) {
  const out = paw.x - shoulder.x,
    up = (raise[dir === "right" ? "left" : dir] * Math.PI) / 180;
  return Math.atan2(paw.y - shoulder.y, out) + (out < 0 ? up : -up);
}

const angleOf = ([x0, y0]: Point, [x1, y1]: Point) =>
  Math.atan2(y1 - y0, x1 - x0);
const between = (from: number, to: number, k: number) => from + (to - from) * k;
/** The same turn, less than half a round either way. */
const shortWay = (turn: number) => Math.atan2(Math.sin(turn), Math.cos(turn));

/**
 * Where a weapon is on its way from the back (`level` 0: `worn`, as the body
 * carries it) to the paw (1): its grip goes over in a line as it turns.
 */
export function carriedWeapon(
  worn: Pose,
  { grip, tip }: WeaponInImage,
  paw: Paw,
  level: number,
): Pose {
  const scale = [worn.scaleX / PICTURE, worn.scaleY / PICTURE] as const;
  /** The grip from the joint, with the picture turned so. */
  const reach = (rotation: number): Point => {
    const [x, y] = [grip[0] * scale[0], grip[1] * scale[1]],
      cos = Math.cos(rotation),
      sin = Math.sin(rotation);
    return [x * cos - y * sin, x * sin + y * cos];
  };
  const rotation =
    worn.rotation +
    shortWay(paw.angle - angleOf(grip, tip) - worn.rotation) * level;
  const [wx, wy] = reach(worn.rotation),
    [x, y] = reach(rotation);
  return {
    rotation,
    // By name: a Phaser picture's scale isn't in a copy of it.
    scaleX: worn.scaleX,
    scaleY: worn.scaleY,
    x: between(worn.x + wx, paw.x, level) - x,
    y: between(worn.y + wy, paw.y, level) - y,
  };
}

/** `list` with `item` moved right before `other`, in place. */
export function moveUnder<T>(list: T[], item: T, other: T) {
  list.splice(list.indexOf(item), 1);
  list.splice(list.indexOf(other), 0, item);
}

/**
 * The weapon a champion wears on its back (Redesign.backWeapon): one picture,
 * which its paw takes for a strike and puts back after.
 */
export class DrawnWeapon {
  /** How much of the way to the paw, 0 to 1. */
  private level = 0;

  /**
   * Nearer the paw than the back: it is then drawn right under the arm, whose
   * fingers close over it.
   */
  get inPaw() {
    return this.level > 0.5;
  }

  /** Where it is, or would be, once it is all the way in the paw. */
  private held?: Pose;

  /** Once the body and the arms are posed. */
  carry(
    image: Phaser.GameObjects.Image,
    weapon: WeaponInImage,
    paw: Paw,
    drawn: boolean,
    dtMs: number,
  ) {
    this.level = approach(this.level, drawn, dtMs, DRAW, PUT_BACK);
    this.held = carriedWeapon(image, weapon, paw, 1);
    if (!this.level) return;
    const at = carriedWeapon(image, weapon, paw, eased(this.level));
    image.setPosition(at.x, at.y).setRotation(at.rotation);
  }

  /**
   * How a point of it is posed for what leaves it: a strike's effect starts in
   * its first frame, with the weapon on its way, and leaves where it goes.
   */
  poseOf(image: Phaser.GameObjects.Image): Pose {
    return this.held ?? image;
  }
}
