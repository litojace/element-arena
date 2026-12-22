// Tidelotl's head and body: lit solids in its wet skin.
import type { Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import { dot } from "../kit/brush";
import { paintSolid } from "../kit/solid";
import { VIEWS } from "../kit/view";
import type { Materials } from "./palette";
import { onHead } from "./place";
import {
  BODY,
  CHEEKS,
  HEAD,
  HEAD_VIEWS,
  belly,
  chin,
  speckledBody,
  speckledHead,
} from "./shape";
import { skinOf } from "./skin";

export function paintHead(ctx: Ctx, view: number, m: Materials) {
  paintSolid(
    ctx,
    HEAD,
    HEAD_VIEWS[view],
    skinOf(m, { pale: chin, speckled: speckledHead, blush: CHEEKS }),
  );
  if (view > 2) return;
  for (const side of [1, -1]) {
    const at = onHead(view, side * 10, 0);
    if (at.facing < 0.15) continue;
    dot(ctx, at.x, at.y, 2.6 * at.wide, 1.7, alpha(m.dark, 0.75), side * 0.35);
    dot(ctx, at.x - 0.6, at.y + 2.2, 2.2 * at.wide, 0.8, alpha(m.gleam, 0.4));
  }
}
export const paintBody = (ctx: Ctx, view: number, m: Materials) =>
  paintSolid(
    ctx,
    BODY,
    VIEWS[view],
    skinOf(m, { pale: belly, speckled: speckledBody }),
  );
