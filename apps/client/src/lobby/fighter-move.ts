import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import { QUIP_MOVE_MS, type QuipMove } from "../lobby-quips";
import { sceneSeconds } from "../skins/collection-fx";

/** The entrance or victory a move brings with it, for a fighter in `look`. */
export const playedEffect = (move: QuipMove, look: RaidLoadout | undefined) =>
  move === "wave"
    ? look?.entrance
    : move === "victory"
      ? look?.victory
      : undefined;

/**
 * How long a tapped fighter's move plays (ms): long enough for the entrance
 * or victory it brings to leave with its own fade, never cut off mid-scene.
 */
export const fighterMoveMs = (move: QuipMove, effect?: string | null) =>
  Math.max(QUIP_MOVE_MS[move], sceneSeconds(effect) * 1000);
