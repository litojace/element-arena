// Snoozaku asleep: its front paws tucked under its chin, about the floor
// under its middle.
import type { Ctx } from "../kit/brush";
import { paintFur } from "../kit/fur";
import type { Mass } from "../kit/mass";
import { paintSolid } from "../kit/solid";
import { VIEWS, vec } from "../kit/view";
import type { Box } from "./body";
import { LEG_FUR, furOf } from "./coat";
import { paintNails } from "./legs";
import type { Materials } from "./palette";

const AT = [1, -1].map((side) => vec(34 * side, 13, 74));
export const PAWS_BOX: Box = [-120, -70, 120, 50];

export function paintPaws(ctx: Ctx, view: number, m: Materials) {
  const V = VIEWS[view],
    coat = furOf(m, {});
  for (const at of [...AT].sort((a, b) => V.at(a).z - V.at(b).z)) {
    const q = V.at(at),
      paw: Mass[] = [{ at: vec(0, 0, 0), size: vec(20, 12.5, 25) }];
    ctx.save();
    ctx.translate(q.x, q.y);
    paintSolid(ctx, paw, V, coat);
    paintFur(ctx, paw, V, coat, LEG_FUR, [-32, -26, 32, 26]);
    paintNails(ctx, view, vec(0, -4, 1), false, m);
    ctx.restore();
  }
}
