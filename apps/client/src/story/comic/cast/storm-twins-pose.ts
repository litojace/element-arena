/**
 * How Fizz and Crackle hold themselves in a comic, whatever draws them: at
 * rest in the raid's first phase, and where the wires' gold ends at their
 * hems are, which their ribbon is tied to (storm-ribbon-rig.ts).
 */
import {
  twinPlacements,
  twinPose,
  TWINS_SCALE,
  type TwinCue,
  type TwinIndex,
} from "../../../boss-vector-twins";
import { bossRedesignOf } from "../../../boss-redesign/registry";
import type { RibbonPoint } from "./storm-ribbon-stroke";

/**
 * Where the floor under a twin is, below its anchor: its feet and its cloth
 * stay in its cell, tilted too (tests/visual/story-comic-rig-game.spec.ts).
 */
export const FLOOR = 52;

/** A fight with nothing going on. */
export const AT_EASE = {
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  down: false,
  downAge: 0,
  dead: false,
  deadAge: 0,
} satisfies Omit<TwinCue, "twin" | "clock">;

/**
 * Where the end of the wire nearest the other twin is at `clock` (s), from
 * the twin's anchor, rig units: Fizz's on its right, Crackle's on its left.
 * `yaw`: which way it faces, 0 towards us; `reduced`: it doesn't bob.
 */
export function hemEnd(
  twin: TwinIndex,
  clock: number,
  { yaw = 0, reduced = false } = {},
): RibbonPoint {
  const cue = { ...AT_EASE, twin, clock, reduced };
  const pose = { ...twinPose(cue), aloft: true };
  const build = bossRedesignOf("storm-twins")?.build;
  build?.temper?.settle(pose, cue);
  const way = twin ? -1 : 1;
  const [end] = twinPlacements(pose, yaw, twin, undefined, build)
    .placements.filter(({ key }) => /^wire\d+$/.test(key))
    .sort((a, b) => way * (b.x - a.x));
  if (!end) throw new Error(`storm-twins-pose: twin ${twin} has no wires`);
  return { x: end.x * TWINS_SCALE, y: FLOOR + end.y * TWINS_SCALE };
}
