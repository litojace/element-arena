// An island goes under: the water closes over it from its shore in, and the
// last of its air throws a few pearls. The island itself is the court's art.
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawRingOut } from "./swell";
import { drawPearls, throwPearls } from "./water";

/** How long the water takes to close (s). */
const CLOSES = 0.6;

/** The islands that stand dry, so that one going under is noticed. */
export const islesNow = (stage: Stage): Thing[] =>
  (stage.state.raid!.islands ?? []).flatMap((isle, i) =>
    isle.sunk || isle.gone
      ? []
      : [
          {
            key: `isle-${i}`,
            kind: "isle",
            x: isle.x,
            y: isle.y,
            radius: isle.radius,
          },
        ],
  );
export function drawIsleGone(stage: Stage, { x, y, radius, age, seed }: Gone) {
  // Its rim first: a ring of water runs in over the sand from every side.
  drawRingOut(stage, { x, y, seed }, age / CLOSES, {
    reach: [radius * 1.05, radius * 0.3],
    high: 26,
  });
  drawPearls(
    stage,
    throwPearls(x, y, radius * 0.4, stage.low ? 4 : 9, seed),
    age - 0.18,
  );
}
