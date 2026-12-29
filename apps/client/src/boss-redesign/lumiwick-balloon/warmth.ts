// The fire's light through its paper, for when its temper rises or its burner
// roars. It ends inside the balloon's own edge: light past it would show as a
// pale box.
import type { Ctx } from "../kit/brush";
import { smooth, type Paint } from "../kit/color";
import { paintField } from "../own-kit/march";
import { FOOT, SKINS, VIEWS, balloonIn, ridgeAt } from "./shape";

/** One for every view: the balloon is as round from each. */
export function paintWarmth(ctx: Ctx) {
  const view = VIEWS[0],
    tall = SKINS.full.top - FOOT;
  paintField(ctx, balloonIn("full"), view, ({ p }): Paint => {
    const across = Math.abs(view.turn(p).x) / ridgeAt("full", p.y),
      up = (p.y - FOOT) / tall;
    return [
      255,
      214,
      120,
      smooth(0.92, 0.1, across) * smooth(1, 0, up) ** 1.2 * 0.9,
    ];
  });
}
