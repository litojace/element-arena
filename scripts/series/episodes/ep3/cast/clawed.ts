/**
 * Mossloth's arms at rest in this film. Its claws are long: hanging as the
 * others' do, or on the lap, they end lower than its own soles and its seat, and
 * the figure would stand on them. So its elbows go a little further out here,
 * and the claws are clear of the floor in every pose. (Episodes 1 and 2 are
 * filmed with what engine/arm-poses.ts has.)
 */
import { both, posesOf, strides } from "../../../engine/arm-poses";
import { between } from "../../../engine/skeleton";
import type { Actor } from "./roof-actors";

const HANGS = { upper: 38, fore: 24 },
  LAP = { upper: 64, fore: -58 };
/** The arms its scene tells, or how they are when it tells none; nothing where
 *  the engine's own way is right. */
export function armsClear({
  id,
  facing,
  sits = 0,
  arms,
  box,
}: Pick<Actor, "id" | "facing" | "sits" | "arms" | "box">): Actor["arms"] {
  if (arms || box || id !== "mossloth" || facing !== "down") return arms;
  return both(between(HANGS, LAP, sits));
}
/** The end of a step's swing behind it, near and far, the paw further up than
 *  the rest have it. */
const BEHIND = { upper: -40, fore: 46 },
  FAR_BEHIND = { upper: 14, fore: 62 };
/** Its arms on its way, from the side (`strides` of engine/arm-poses.ts). */
export function stridesClear(
  who: Parameters<typeof strides>[0],
  swing: number,
): ReturnType<typeof strides> {
  if (who !== "mossloth") return strides(who, swing);
  const { ahead, farAhead } = posesOf(who).side,
    k = 0.5 + 0.5 * swing;
  return both(between(FAR_BEHIND, farAhead, k), between(ahead, BEHIND, k));
}
