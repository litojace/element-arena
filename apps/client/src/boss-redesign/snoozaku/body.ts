// Snoozaku's body and head: solids in its coat, with the fur laid over them.
import type { Ctx } from "../kit/brush";
import { smooth } from "../kit/color";
import { paintFur } from "../kit/fur";
import { paintSolid } from "../kit/solid";
import { VIEWS } from "../kit/view";
import { BODY_FUR, HEAD_FUR, furOf } from "./coat";
import type { Materials } from "./palette";
import { CHEEKS, HEAD, HEAD_VIEWS, TORSO, rooted, saddle } from "./shape";

export type Box = [number, number, number, number];
export const BODY_BOX: Box = [-116, -134, 116, 6];
export const HEAD_BOX: Box = [-76, -74, 76, 70];

export function paintBody(ctx: Ctx, view: number, m: Materials) {
  const coat = furOf(m, {
    cream: saddle,
    // The belly's shade lies between the legs, not where they grow from it.
    shaded: (p) =>
      smooth(52, 14, p.y) * 0.8 * (1 - rooted(p)) +
      smooth(20, 70, p.z) * smooth(104, 84, p.y) * 0.35,
  });
  paintSolid(ctx, TORSO, VIEWS[view], coat);
  paintFur(ctx, TORSO, VIEWS[view], coat, BODY_FUR, BODY_BOX);
}
export function paintHead(ctx: Ctx, view: number, m: Materials) {
  const coat = furOf(m, {
    blush: CHEEKS,
    shaded: (p) => smooth(-26, -56, p.y) * 0.7,
  });
  paintSolid(ctx, HEAD, HEAD_VIEWS[view], coat);
  paintFur(ctx, HEAD, HEAD_VIEWS[view], coat, HEAD_FUR, HEAD_BOX);
}
