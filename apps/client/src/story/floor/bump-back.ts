/**
 * Your bump back in First Tussle (docs/story/finale.md, "T5"): your
 * champion leans down to Fawnfare once, gently, holds while the note rings
 * and stands up again. Numbers only: the battle scene adds them to where
 * it draws your champion.
 */
import type {
  Fighter,
  Snapshot,
} from "../../../../../packages/shared/src/index";

/** How far it leans (world px, radians) and its times (s). */
export const BUMP = {
  over: 2,
  down: 3,
  turn: 0.11,
  lean: 0.16,
  hold: 0.7,
  back: 0.35,
} as const;

export interface Lean {
  x: number;
  y: number;
  turn: number;
}

const smooth = (v: number) => {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
};

/** Your champion's lean at `time` (the room's, s); undefined for none. */
export function bumpBack(
  state: Pick<Snapshot, "story" | "players">,
  you: Pick<Fighter, "x" | "body">,
  time: number,
): Lean | undefined {
  const tussle = state.story?.tussle;
  if (tussle?.step !== "note" || you.body) return undefined;
  const other = state.players.find((p) => p.body);
  if (!other) return undefined;
  const age = time - tussle.since;
  const k =
    smooth(age / BUMP.lean) *
    (1 - smooth((age - BUMP.lean - BUMP.hold) / BUMP.back));
  if (k <= 0) return undefined;
  const side = other.x >= you.x ? 1 : -1;
  return {
    x: side * BUMP.over * k,
    y: BUMP.down * k,
    turn: side * BUMP.turn * k,
  };
}
