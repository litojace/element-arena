import type { CharacterId } from "@arena/shared";
import type { AnimationState } from "./controller";
import { ENTRANCES, VICTORIES, type Move } from "./champion-moves";
import { bodyAt } from "./move-measure";
import { pileHeight } from "../skins/signature/rockslide";

/**
 * How high a champion's entrance or victory carries its head: what stands
 * over it (the Lobby's speech bubble) waits until it has come down.
 */

/** A head this far over its place at rest is up in the air (rig units). */
export const UP = 12;
/** How tall a fighter stands: what a stretch about the feet lifts the head. */
const TALL = 60;
const STEP = 1 / 60;

/** How far over its place at rest the head is, `t` seconds into a move. */
function headRise(move: Move, t: number) {
  const { dy, tall } = bodyAt(move, t);
  return -dy + (tall - 1) * TALL;
}

/**
 * When a move of `seconds` has brought the head down for good, and how far
 * over its place at rest it still goes after that (rig units). A pose held
 * high to the end comes down as the move ends.
 */
export function landing(
  state: AnimationState,
  character: CharacterId,
  victory: string | null | undefined,
  seconds: number,
): { at: number; rise: number } {
  const move =
      state === "wave"
        ? ENTRANCES[character]
        : state === "victory"
          ? VICTORIES[character]
          : undefined,
    // Rockslide Flex stands its winner on a pile (rig.ts).
    rise =
      state === "victory" && victory === "rockslide-flex"
        ? pileHeight
        : move && ((t: number) => headRise(move, t));
  if (!rise) return { at: 0, rise: 0 };
  let at = 0,
    after = 0;
  for (let t = 0; t < seconds; t += STEP) {
    const up = rise(t);
    if (up > UP) {
      at = t + STEP;
      after = 0;
    } else after = Math.max(after, up);
  }
  return at >= seconds - STEP ? { at: seconds, rise: 0 } : { at, rise: after };
}
