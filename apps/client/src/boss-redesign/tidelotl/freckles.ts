// A gilded Tidelotl's freckles: gold leaf on every one of its own.
import type { Ctx } from "../kit/brush";
import type { Paint } from "../kit/color";
import { goldLeaf } from "../kit/gold";
import { paintSolid } from "../kit/solid";
import { byGill } from "./gills";
import type { Materials } from "./palette";
import { chin, HEAD, HEAD_VIEWS, speckledHead } from "./shape";
import { blotsOf } from "./skin";

const blots = blotsOf({ pale: chin, speckled: speckledHead });
const CLEAR: Paint = [0, 0, 0, 0];
export function paintFreckles(ctx: Ctx, view: number, m: Materials) {
  const leaf = goldLeaf(m.shell);
  paintSolid(ctx, HEAD, HEAD_VIEWS[view], (at) => {
    const thick = blots(at.p, chin(at.p));
    // On the very edge one would only be a bump in the outline.
    const { x, y } = HEAD_VIEWS[view].at(at.p);
    if (thick < 0.02 || at.seen.z < 0.16 || byGill(view, x, y)) return CLEAR;
    const [r, g, b] = leaf(at, -0.14 + 0.16 * thick);
    return [r, g, b, thick];
  });
}
