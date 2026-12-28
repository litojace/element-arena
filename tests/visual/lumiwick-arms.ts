import { CLASSIC } from "./cast";

type Pose = "rest" | "up" | "wrap" | "point" | "sweep" | "slump";
/**
 * What Lumiwick's two ribbons are drawn as in a pose, the left one first.
 * Version 1 has a drawing for each pose; 2.0's left ribbon holds its comb, so
 * at rest it combs, and it holds its hair down with both to wind up.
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
      rest: /^arm_comb_root arm_hang_root$/,
      up: /^arm_comb_root arm_comb_root$/,
      wrap: /^arm_comb_root arm_comb_root$/,
      point: /^arm_reach_root /,
      sweep: /^arm_reach_root arm_reach_root$/,
      slump: /^arm_hang_root arm_hang_root$/,
    };
export const ribbonsIn = (pose: Pose) => DRAWN[pose];

/** Its ribbons' drawings in a frame, for `ribbonsIn`. */
export const ribbonsOf = (parts: Record<string, { frame: string }>) =>
  `${parts.armL.frame} ${parts.armR.frame}`;
