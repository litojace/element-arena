import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import { QUIP_MOVE_MS, type QuipMove } from "../lobby-quips";
import { sceneSeconds } from "../skins/collection-fx";
import { ownScene } from "../skins/own-scene";
import {
  heldMoment,
  STILL_PIECE_S,
  type PieceSlot,
} from "../skins/still-piece";
import type { HeldMoment } from "../skins/effect-spread";

/** Which of the fighter's pieces a move brings with it. */
export const playedSlot = (move: QuipMove): PieceSlot | undefined =>
  move === "wave" ? "entrance" : move === "victory" ? "victory" : undefined;
/** The entrance or victory a move brings with it, for a fighter in `look`. */
export const playedEffect = (move: QuipMove, look: RaidLoadout | undefined) => {
  const slot = playedSlot(move);
  return slot && look?.[slot];
};

/** One scene that plays round a fighter: its name in the table of spreads
 *  (effect-spreads.ts), and what its still version shows. */
export interface PlayedScene {
  id: string;
  held: HeldMoment;
}
/** Every scene a fighter plays in `slot`: the piece it wears, or the one its
 *  skin brings of its own. */
export function playedScenes(
  slot: PieceSlot,
  worn?: string | null,
  skin?: string | null,
): PlayedScene[] {
  const own = ownScene(slot, skin, worn),
    scenes: PlayedScene[] = [];
  if (worn) scenes.push({ id: worn, held: heldMoment(slot, worn) });
  if (own)
    scenes.push({
      id: own.id,
      held: { at: own.still, seconds: STILL_PIECE_S[slot] },
    });
  return scenes;
}

/**
 * How long a tapped fighter's move plays (ms): long enough for the entrance
 * or victory it brings, or its skin's `own` scene, to leave with its own fade,
 * never cut off mid-scene.
 */
export const fighterMoveMs = (
  move: QuipMove,
  effect?: string | null,
  own?: { length: number },
) =>
  Math.max(
    QUIP_MOVE_MS[move],
    sceneSeconds(effect) * 1000,
    (own?.length ?? 0) * 1000,
  );
