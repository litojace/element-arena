// The soft shade a boss stands in: darkest under it, gone at its edge.
import {
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha } from "../../../apps/client/src/boss-redesign/kit/color";

export function floorShade(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  strong = 0.62,
) {
  wash(ctx, x, y, rx, ry, alpha(color, strong * 0.55), alpha(color, 0), 0, 0.3);
  wash(
    ctx,
    x,
    y,
    rx * 0.7,
    ry * 0.66,
    alpha(color, strong),
    alpha(color, 0),
    0,
    0.35,
  );
}
