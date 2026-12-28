// The fire's light through its paper, for when its temper rises. It ends
// inside the lantern's own edge: light past it would show as a pale box.
import type { Ctx } from "../kit/brush";
import { smooth, type Paint } from "../kit/color";
import { paintField } from "../own-kit/march";
import { LANTERN, RIM, VIEWS, skinAt } from "./shape";

/** Brightest under its hair, where the fire is. */
const FIRE = { y: 118, tall: 92 };
/** One for every view: the lantern is as round from each. */
export function paintWarmth(ctx: Ctx) {
  const view = VIEWS[0];
  paintField(ctx, LANTERN, view, ({ p }): Paint => {
    const across = Math.abs(view.turn(p).x) / skinAt(p.y),
      off = Math.hypot(across, (p.y - FIRE.y) / FIRE.tall),
      // The rim it burned through is ragged, and different from each side.
      under = smooth(RIM - 18, RIM - 40, p.y);
    return [255, 214, 120, smooth(0.96, 0.15, off) * under * 0.85];
  });
}
