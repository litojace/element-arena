// What a boss's hit leaves in the floor itself: the marks every skill draws on
// (floor-marks/), kept by the hit's own clock, so they too are gone when the
// next warning needs the floor.
import { viewOf, type Mark } from "../../floor-marks/mark";
import { AFTERMATH, clearsAt, leftOf } from "./aftermath";
import type { Landing } from "./landings";
import type { Stage } from "./stage";

/** Draws `mark`, left by `hit`, this frame. */
export function drawMark(
  stage: Stage,
  hit: Landing,
  mark: Mark,
  /** The age at which it struck. */
  from = 0,
) {
  const { cast } = hit,
    age = hit.age - from,
    // A still stage fades with it; its mark is laid on the floor's own layer.
    alpha = leftOf(hit.age, clearsAt(hit, stage.state, from)) * stage.show;
  if (age < 0 || alpha <= 0.01) return;
  mark.look.paint(
    stage.marks,
    viewOf(mark, {
      seed: cast.id,
      age,
      life: AFTERMATH,
      alpha,
      plain: stage.low || stage.calm,
    }),
  );
}
