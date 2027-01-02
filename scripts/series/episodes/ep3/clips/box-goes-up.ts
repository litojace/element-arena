/** Shot 25, its first pictures: from where the box hung before the cut, both
 *  mitts swing it up past its face and on to its head. From the side, to the
 *  left. */
import { arm, turning } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import { clamp, ease, mix } from "../../../engine/time";
import { HEAD_TURNS } from "../../../props/on-crown";
import type { ArmPose } from "../../../engine/arms";
import type { Actor } from "../cast/roof-actors";
import { BOX_UP } from "../plan/moments";
import { BOX, GRIPS, HITCHED } from "./hangs-by-the-coat";

/** The middle of its foot from its holder's feet, in cm, and its tip: low in
 *  its arms, before its face, over its brow, on its crown. */
const WAY = [
  { x: BOX.x, up: HITCHED.up + 5, tip: HITCHED.tip },
  { x: -42, up: 30, tip: 0 },
  { x: -36, up: 66, tip: 12 },
  { x: -4, up: 86, tip: 4 },
] as const;
/** As high as its mitts go. */
const UP = { upper: 122, fore: 158 } as const;

export function swingsUp(t: number): Pick<Actor, "box" | "arms" | "earsAside"> {
  const k = clamp(t / BOX_UP),
    along = k * (WAY.length - 1),
    i = Math.min(WAY.length - 2, Math.floor(along)),
    at = (key: keyof (typeof WAY)[number]) =>
      mix(WAY[i][key], WAY[i + 1][key], along - i),
    bones = between(GRIPS, UP, clamp(k * 1.4));
  return {
    box: {
      ...{ x: at("x"), up: at("up"), tip: at("tip") },
      view: { ...BOX.view, turn: mix(BOX.view.turn, HEAD_TURNS.left, k) },
    },
    // (They go aside as it comes down between them.)
    earsAside: ease(k, 0.55, 1),
    arms: [arm("armL", bones), { ...arm("armR", bones), layer: "over" }],
  };
}
/** So long its mitts take from there to what they do next, in seconds. */
const LETS_GO = 0.16;
/** Its mitts from the box on its head to where its run has them, `arms`. */
export const letsGoOfIt = (arms: ArmPose[], t: number): ArmPose[] =>
  turning(
    [arm("armL", UP), arm("armR", UP)],
    arms,
    ease(t, BOX_UP, BOX_UP + LETS_GO),
  );
