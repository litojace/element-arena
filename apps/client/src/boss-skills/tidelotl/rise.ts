// Tidelotl comes up where nothing is struck (back to the middle once an
// attack is over): the lagoon parts in a round ring about it and rolls out. A
// dive that strikes comes up through its own column (surface.ts).
import type { Landings } from "../kit/landings";
import { clamp } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawSurge } from "./surge";
import { WATERLINE } from "./water";

/** How long the ring takes to roll out (s), its size, and how far its foam runs (px). */
const RISES = { over: 0.7, size: 0.78, reach: 150 };
/** A dive's strike and its coming up are this close in time (s). */
const TOGETHER = 0.25;

/** Tidelotl while it is under, so that its coming up is noticed. */
export const underNow = ({ state, boss }: Stage): Thing[] =>
  state.raid!.submerged && !state.raid!.result
    ? [{ key: "under", kind: "under", x: boss.x, y: boss.y, radius: 0 }]
    : [];
/** Whether it came up through a dive's column. */
export const roseInColumn = (landings: Landings, { age }: Gone) =>
  landings.left("dive").some((hit) => Math.abs(hit.age - age) < TOGETHER);
export function drawRise(stage: Stage, { age, seed }: Gone) {
  // About it, wherever it swam meanwhile.
  const { x, y } = stage.boss;
  drawSurge(
    stage,
    { x, y: y + WATERLINE, seed },
    clamp(age / RISES.over),
    RISES.reach,
    RISES.size,
  );
}
