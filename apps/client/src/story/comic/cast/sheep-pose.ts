/**
 * How the sheep holds its head (sheep-rig.ts draws it): where a pose and a
 * way to look put it, and how it gets there. Units and joints are
 * sheep-art.ts's, its chest to the right.
 */
import type { AnimationState } from "../../../animation/controller";
import type { AnyMood } from "../../../creature-design";
import type { Facing } from "../comic-types";
import { everydayMood, type EverydayMood } from "./everyday-mood";
import type { SheepFace } from "./sheep-art";

export interface HeadPose {
  x: number;
  y: number;
  /** Degrees, its nose down over 0. */
  tilt: number;
  /** Where it is turned: 1 as its chest, 0 to us, -1 back over itself. */
  turn: number;
}

const STANDS = { x: 25, y: -43, tilt: 0 },
  GRAZES = { x: 37, y: -18, tilt: 34 },
  SINGS = { x: 26, y: -47, tilt: -15 };

/** How tall one is that grazes, of one that stands: a panel sizes a figure by
 *  the pose it ends in. */
export const GRAZING_TALL = 0.65;

/** Where its head goes: `held` is the comic's pose, `facing` the reader's
 *  way, `chest` the side its body is turned to. */
export function headFor(
  held: AnimationState,
  facing: Facing,
  chest: "left" | "right",
): HeadPose {
  const turn =
    facing === "down" || facing === "up" ? 0 : facing === chest ? 1 : -1;
  const at = held === "sit" ? GRAZES : held === "victory" ? SINGS : STANDS;
  // (Turned back over itself, it stands a little further in.)
  return { ...at, x: at.x - (1 - turn) * 2.5, turn };
}

/** Where its bell hangs: at its throat, under its chin. */
export const bellAt = ({ x, y }: HeadPose) => ({
  x: 16 + (x - 16) * 0.7,
  y: -38 + (y + 38) * 0.55 + 12.1,
});

/** Its head is down, as only a grazing one's is: the bell's cord comes out
 *  from behind its chest, not from its wool in front. */
export const cordBehind = (pose: HeadPose) => bellAt(pose).y > -20;

/** How fast its head gets there: most of the way in this many ms. */
const SETTLE_MS = 130;
/** `from` a moment (`ms`) later on its way to `to`. */
export function towards(from: HeadPose, to: HeadPose, ms: number): HeadPose {
  const k = 1 - Math.exp(-ms / SETTLE_MS);
  const go = (key: keyof HeadPose) => from[key] + (to[key] - from[key]) * k;
  return { x: go("x"), y: go("y"), tilt: go("tilt"), turn: go("turn") };
}

const FACES: Record<EverydayMood, SheepFace> = {
  normal: "calm",
  happy: "happy",
  hurt: "calm",
  dizzy: "wide",
  focus: "calm",
};
/** Blinks: this often, this long. Grazing, its lids are down most of it. */
const BLINK = { every: 3100, ms: 130 };

export function faceFor(
  held: AnimationState,
  mood: AnyMood | undefined,
  asleep: boolean,
  now: number,
): SheepFace {
  if (held === "victory") return "sings";
  if (asleep || held === "sit") return "shut";
  const face = FACES[everydayMood(mood)];
  const open = face === "calm" || face === "wide";
  return open && now % BLINK.every < BLINK.ms ? "shut" : face;
}
