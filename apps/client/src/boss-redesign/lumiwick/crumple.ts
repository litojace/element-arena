// Lumiwick beaten: its paper folded down on itself, out of light.
import type { Ctx } from "../kit/brush";
import { paintLathe, type Lathe } from "../kit/lathe";
import { vec, viewAt, DEG } from "../kit/view";
import { L_BOT, L_TOP } from "../../boss-lumiwick-shape";
import { topKnot, type Box } from "./lantern";
import type { Materials } from "./palette";
import { paperOf } from "./paper";

export const CRUMPLE_BOX: Box = [-92, -76, 92, 26];
const TALL = 40;
/** It folds like a concertina, each fold a little smaller. */
const HEAP: Lathe = {
  top: TALL,
  bottom: 0,
  radius: (y) =>
    (76 - y * 0.9 - 14 * (y / TALL) ** 3) *
    (0.93 + 0.07 * Math.abs(Math.cos((y / TALL) * Math.PI * 3.5))),
};
const VIEW = viewAt(0.3, 0, 16 * DEG);

export function paintCrumple(ctx: Ctx, m: Materials) {
  const paper = paperOf(m, "dim"),
    whole = (L_TOP - L_BOT) / TALL;
  paintLathe(ctx, HEAP, VIEW, (at) =>
    paper({ ...at, p: vec(at.p.x, L_BOT + at.p.y * whole, at.p.z) }),
  );
  const top = VIEW.at(vec(4, TALL, 0));
  ctx.save();
  ctx.translate(top.x, top.y);
  ctx.rotate(0.12);
  topKnot(ctx, 0, 1, m.dimGold, m);
  ctx.restore();
}
