import { CLASSIC } from "./cast";

type Pose = "rest" | "up" | "wrap" | "point" | "sweep" | "slump";
/**
 * What Lumiwick's two ribbons are drawn as in a pose, the left one first.
 * Version 1 has a drawing for each pose. 2.0's left ribbon holds its skewer:
 * over the fire at rest, or up to admire what is on it.
 */
const DRAWN: Record<Pose, RegExp> = CLASSIC
  ? {
      rest: /_rest_/,
      up: /_up_/,
      wrap: /_wrap_/,
      point: /_point_/,
      sweep: /_sweep_/,
      slump: /_slump_/,
    }
  : {
      rest: /^hold_(toast|admire)\S* trail_trail$/,
      up: /^hold_up trail_up$/,
      wrap: /^hold_wrap trail_wrap$/,
      point: /^hold_sweep trail_/,
      sweep: /^hold_sweep trail_sweep$/,
      slump: /^hold_slump trail_slump$/,
    };
export const ribbonsIn = (pose: Pose) => DRAWN[pose];

/** Its ribbons' drawings in a frame, for `ribbonsIn`. */
export const ribbonsOf = (parts: Record<string, { frame: string }>) =>
  (CLASSIC ? ["armL", "armR"] : ["hold", "trail"])
    .map((name) => parts[name].frame)
    .join(" ");

/** The names its body goes by: 2.0's paper is full, or slack on the floor. */
export const BODIES = CLASSIC ? ["body"] : ["cloth_full", "cloth_slack"];
/** Its body as it is laid in a frame. */
export const bodyOf = (parts: Record<string, any>) =>
  parts[BODIES.find((name) => parts[name])!];
/** Its body's drawing in a view, up in the air. */
export const bodyIn = (view: number) =>
  CLASSIC ? `body_${view}` : `cloth_${view}_full`;
