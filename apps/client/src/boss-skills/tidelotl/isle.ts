// An island goes under: the water closes over it from its shore in, and the
// last of its air throws a few pearls. The island itself is the court's art.
import { easeOut, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Gone, Thing } from "../kit/vanished";
import { drawSwash } from "./sweep";
import { drawPearls, throwPearls } from "./water";

/** How long the water takes to close (s). */
const CLOSES = 0.5;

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
  const u = age / CLOSES;
  // A wash of foam, played back: it runs in over the sand from every side.
  if (u < 1)
    drawSwash(
      stage,
      x,
      y,
      radius * mix(1.05, 0.4, u ** 1.5),
      0.9 - 0.8 * easeOut(u),
      smooth((1 - u) / 0.35),
    );
  drawPearls(
    stage,
    throwPearls(x, y, radius * 0.4, stage.low ? 4 : 9, seed),
    age - 0.18,
  );
}
