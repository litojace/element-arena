/**
 * Mossloth's arms at rest in this film. Its claws are long: hanging as the
 * others' do, or on the lap, they end lower than its own soles and its seat, and
 * the figure would stand on them. So its elbows go a little further out here,
 * and the claws are clear of the floor in every pose. (Episodes 1 and 2 are
 * filmed with what engine/arm-poses.ts has.)
 */
import { both, strides } from "../../../engine/arm-poses";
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
/** The two ends of a step's swing, near and far: elbows bent, so that claws and
 *  feet never meet. Low ones seemed to grow out of the foot that comes forward
 *  under them. */
const NEAR = {
    ahead: { upper: 2, fore: 97 },
    behind: { upper: -46, fore: 72 },
  },
  FAR = {
    ahead: { upper: 62, fore: 112 },
    behind: { upper: 50, fore: 108 },
  };
/** Its arms on its way, from the side (`strides` of engine/arm-poses.ts). */
export function stridesClear(
  who: Parameters<typeof strides>[0],
  swing: number,
): ReturnType<typeof strides> {
  if (who !== "mossloth") return strides(who, swing);
  const k = 0.5 + 0.5 * swing;
  return both(
    between(FAR.behind, FAR.ahead, k),
    between(NEAR.ahead, NEAR.behind, k),
  );
}
