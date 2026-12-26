// What a boss's hit leaves in the floor itself: the marks every skill draws on
// (floor-marks/), kept by the hit's own clock, so they too are gone when the
// next warning needs the floor.
import { viewOf, type Mark } from "../../floor-marks/mark";
import { fxFor } from "../../fx-engine";
import { AFTERMATH, clearsAt, leftOf } from "./aftermath";
import type { Landing } from "./landings";
import type { Stage } from "./stage";

/** Draws `mark`, left by `hit`, this frame. */
export function drawMark(stage: Stage, hit: Landing, mark: Mark) {
  const { age, cast } = hit,
    // A still stage fades with it; its faded pens can't lay kept drawings.
    alpha = leftOf(age, clearsAt(hit, stage.state)) * stage.show;
  if (alpha <= 0.01) return;
  mark.look.paint(
    fxFor(stage.fx.scene).ground,
    viewOf(mark, {
      seed: cast.id,
      age,
      life: AFTERMATH,
      alpha,
      plain: stage.low || stage.calm,
    }),
  );
}
