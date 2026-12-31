/** How shut somebody's eyes are, asked of what its body does without a rig. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import type { Actor } from "../cast/actors";

/** Moods, and a way to look, in which no open eye is seen. */
const NO_EYES: ReadonlySet<Actor["mood"]> = new Set(["happy"]);
/** Moods whose eyes are drawn shut: a blink would turn their arcs over, or put
 *  a lowered lid in place of a squeeze. */
export const DRAWN_SHUT: ReadonlySet<Actor["mood"]> = new Set([
  ...NO_EYES,
  "hurt",
]);

const part = () => ({
  ...{ x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, alpha: 1 },
});
/** A stage nobody stands on: it only hears how shut the eyes are. */
function deafStage(facing: Actor["facing"], hears: (shut: number) => void) {
  const parts = new Map<string | symbol, ReturnType<typeof part>>(),
    nothing = () => {};
  return {
    ...{ t: 0, calm: false, facing, side: facing === "left" ? -1 : 1 },
    p: new Proxy(
      {},
      {
        get: (_, name) => parts.get(name) ?? parts.set(name, part()).get(name),
      },
    ),
    ...{ move: nothing, squash: nothing, spin: nothing, mood: nothing },
    ...{ fade: nothing, accent: nothing, sway: () => 0, passed: () => false },
    shut: hears,
  } as unknown as MoveStage;
}
export function eyesShut(it: Actor): number {
  if (NO_EYES.has(it.mood)) return 1;
  let shut = 0;
  it.act?.(deafStage(it.facing, (now) => (shut = now)));
  return shut;
}
