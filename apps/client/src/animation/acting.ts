/**
 * What a body does over its pose as it talks (AnimationPose.acting, a story
 * comic's): its arms, and how its torso, shoulders, head, ears and tail go
 * along. Its feet stay where they are. Unset everywhere but in a comic.
 */
import type Phaser from "phaser";
import type { ArmBend } from "./arm-bend";
import type { CharacterId } from "@arena/shared";
import type { Facing } from "./controller";
import { backTurn, tailTurn } from "./tail-act";

/** A bent arm; `palm`: its open palm to the reader, where it has one drawn;
 *  `stretched`: from the side its shoulder goes ahead with it, 0 to 1. */
export type ActedArm = ArmBend & { palm?: boolean; stretched?: number };

/** What the body does besides its arms: 0 is as its pose has it. */
export interface BodyActing {
  /** Radians the torso leans: ahead from the side, to the viewer's right from
   *  the front. */
  lean: number;
  /** Rig units the shoulders are drawn up. */
  shoulders: number;
  /** Rig units all of it over the legs sinks. */
  sink: number;
  /** Radians the head turns on its neck: its face down from the side,
   *  clockwise from the front. */
  nod: number;
  /** Rig units the head sinks between the shoulders. */
  tuck: number;
  /** How far its ears droop, 1 all the way; under 0 they prick up. */
  ears: number;
  /** Radians its tail lifts. */
  tail: number;
  /** Radians its ears stream ahead, over its brow (from the side). */
  streams?: number;
  /** Radians its tail is drawn out behind it (from the side): over the
   *  ground, which lifts it (on-ground.ts). */
  trails?: number;
  /** All of it is pressed together from behind, by this share. */
  squeeze?: number;
  /** On its seat from the side, rig units each foot goes ahead. */
  feet?: { near: number; far: number };
}
export interface Acting extends BodyActing {
  /** The paw that acts: the near one from the side, the one on the viewer's
   *  right from the front, or the other if that one has its hands full. */
  lead?: ActedArm;
  /** The other paw. */
  other?: ActedArm;
  /** From the side, one paw held out: the far one, which shows past the body,
   *  or the near one where there is no far one free. */
  reach?: ActedArm;
  /** The other one of the front's two arms leads. */
  swapped?: boolean;
  /** Its near arm holds something against its side, and stays there. */
  nearFull?: boolean;
}

export type Arm = "armL" | "armR";
type Picture = Phaser.GameObjects.Image;

/** The near paw held out side on goes no higher than this, radians: its arm
 *  lies under the head, which would cover it. */
const NEAR_UP = { upper: 1.16, fore: 1.68 } as const;
const underHead = (arm: ActedArm): ActedArm => ({
  ...arm,
  upper: Math.min(arm.upper, NEAR_UP.upper),
  fore: Math.min(arm.fore, NEAR_UP.fore),
});

/** Which arm does what: an arm that holds something stays as it is. */
export function armsOf(
  acting: Acting,
  dir: Facing,
  holds: (arm: Arm) => boolean,
): Partial<Record<Arm, ActedArm>> {
  if (!acting.lead && !acting.other && !acting.reach) return {};
  const profile = dir === "left" || dir === "right",
    first: Arm = acting.swapped && !profile ? "armL" : "armR",
    second: Arm = first === "armR" ? "armL" : "armR",
    free = (arm: Arm) => !(arm === "armR" && acting.nearFull) && !holds(arm),
    told = { [first]: acting.lead, [second]: acting.other };
  if (profile && acting.reach) {
    if (free(second)) told[second] = acting.reach;
    else told[first] = underHead(acting.reach);
  }
  // From the front either paw can lead.
  if (!profile && !free(first)) told[second] = acting.lead ?? acting.other;
  return {
    armL: free("armL") ? told.armL : undefined,
    armR: free("armR") ? told.armR : undefined,
  };
}

/** Where the torso leans from, rig units under the rig's middle: the hips. */
const HIPS = 15;
/** How much smaller drooping ears look, and how much further back they lie. */
const DROOP = { less: 0.14, back: 0.16 } as const;
const LEGS: ReadonlySet<string> = new Set(["legL", "legR"]);
/** What reaches the ground behind it (tail-act.ts). */
const LOW: ReadonlySet<string> = new Set(["tail", "backpiece"]);

/** From the side, ahead is the reader's left or right; from the front an angle
 *  over 0 is clockwise. */
const sideOf = (dir: Facing) => (dir === "left" ? -1 : 1);

/** Turns the head on its neck, before what it carries is laid on it: how far,
 *  radians. */
export function actHead(
  { nod, tuck }: Acting,
  dir: Facing,
  head: Picture,
): number {
  const turned = sideOf(dir) * nod;
  head.rotation += turned;
  head.y += tuck;
  return turned;
}
/** Its ears, once they lie on the head: how far they turn on it, radians. */
export function actEars(
  { ears, streams = 0 }: Acting,
  dir: Facing,
  picture: Picture,
): number {
  picture.scaleY *= 1 - DROOP.less * ears;
  if (dir !== "left" && dir !== "right") return 0;
  const turned = sideOf(dir) * (streams - DROOP.back * ears);
  picture.rotation += turned;
  return turned;
}

/** A figure's scale, pressed together from behind: narrower, and a little
 *  taller. */
export const squeezed = (by: number, x: number, y: number) =>
  [x * (1 - by), y * (1 + by / 2)] as const;

/** How far the torso turns on the reader's screen, radians. */
export const leanOf = ({ lean }: Pick<BodyActing, "lean">, dir: Facing) =>
  sideOf(dir) * lean;
/** Where `at` comes to as the torso leans and sinks. */
export function leant({ lean, sink }: BodyActing, dir: Facing, at: Place) {
  const by = leanOf({ lean }, dir),
    [cos, sin] = [Math.cos(by), Math.sin(by)],
    [x, y] = [at.x, at.y - HIPS];
  return {
    x: x * cos - y * sin,
    y: HIPS + x * sin + y * cos + sink,
    turned: by,
  };
}
interface Place {
  x: number;
  y: number;
}
/** Leans all of it but its legs, and draws up its shoulders: how far each part
 *  turned, radians. */
export function actBody<P extends string>(
  acting: Acting,
  who: CharacterId,
  dir: Facing,
  parts: ReadonlyMap<P, Picture>,
): Map<P, number> {
  const turns = new Map<P, number>();
  for (const [part, picture] of parts) {
    if (LEGS.has(part)) continue;
    if (part === "armL" || part === "armR") picture.y -= acting.shoulders;
    const { x, y, turned } = leant(acting, dir, picture),
      by =
        part === "tail"
          ? tailTurn(who, dir, turned, acting.tail) -
            sideOf(dir) * (acting.trails ?? 0)
          : part === "backpiece"
            ? backTurn(dir, turned)
            : turned;
    // (Nor does what lies on the ground go into it as the body sinks.)
    picture.setPosition(x, LOW.has(part) ? Math.min(y, picture.y) : y);
    picture.rotation += by;
    turns.set(part, by);
  }
  return turns;
}
