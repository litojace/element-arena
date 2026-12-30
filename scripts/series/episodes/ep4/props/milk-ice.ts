/** Where Glacelle has breathed: the ice as white as milk, its rim feathered. */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { CM, lying, painted } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../../ep2/kitchen-map";
import { nearOf } from "../../ep3/roof/pieces";
import type { Clearing } from "../lake/ground";
import type { Thing } from "../../ep3/roof/placed-art";

const DENSE = 3;
/** Under everybody; `wide` and `deep` in units. */
interface Milk extends Spot {
  wide: number;
  deep: number;
  melted?: Clearing;
}
const paintMilk = (
  { wide, deep, x: mx, y: my, melted }: Milk,
  W = wide * CM,
  H = deep * CM,
) =>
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
    if (!melted) return;
    // Where it has turned clear again.
    c.globalCompositeOperation = "destination-out";
    for (let ring = 0; ring < 6; ring++) {
      const share = 1.08 - ring * 0.02;
      c.fillStyle = "rgba(0,0,0,.45)";
      c.beginPath();
      c.ellipse(
        ...([(melted.x - mx) * CM, (melted.y - my) * CM] as const),
        ...([melted.rx * share * CM, melted.ry * share * CM] as const),
        ...([0, 0, 7] as const),
      );
      c.fill();
    }
  });
export const milkIce =
  (milk: Milk, { x, y, wide, deep } = milk): Thing =>
  (lens) => [
    {
      art: paintMilk(milk),
      corners: lying(
        [x - wide / 2, x + wide / 2],
        [y - deep / 2, y + deep / 2],
        0.003,
      ),
      near: nearOf(lens, x, y - deep / 2) - 0.6,
    },
  ];
