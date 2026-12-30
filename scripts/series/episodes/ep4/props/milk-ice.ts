/** Where Glacelle has breathed: the ice as white as milk, its rim feathered. */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { lying, painted } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../../ep2/kitchen-map";
import { nearOf } from "../../ep3/roof/pieces";
import type { Thing } from "../../ep3/roof/placed-art";

const DENSE = 3;
const paintMilk = (W: number, H: number) =>
  painted(W, H, DENSE, (c) => {
    c.translate(W / 2, H / 2);
    // Many rims, each a little further in: soft, but never a plain blur.
    for (let ring = 0; ring < 14; ring++) {
      const share = 0.98 - ring * 0.028,
        path = new Path2D();
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2,
          far =
            share *
            (0.86 +
              (fbm(Math.cos(a) * 5 + 9, Math.sin(a) * 5 + 9, 31 + ring, 4) -
                0.5) *
                0.34);
        path.lineTo((Math.cos(a) * far * W) / 2, (Math.sin(a) * far * H) / 2);
      }
      c.fillStyle = "rgba(240,248,255,.24)";
      c.fill(path);
    }
  });
/** Under everybody; `wide` and `deep` in units. */
export const milkIce =
  ({ x, y, wide, deep }: Spot & { wide: number; deep: number }): Thing =>
  (lens) => [
    {
      art: paintMilk(wide * 100, deep * 100),
      corners: lying(
        [x - wide / 2, x + wide / 2],
        [y - deep / 2, y + deep / 2],
        0.003,
      ),
      near: nearOf(lens, x, y - deep / 2) - 0.6,
    },
  ];
