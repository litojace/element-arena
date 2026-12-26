import { smooth, type Pt } from "../../../../champion-redesign/kit";
import type { Drape } from "../../drape";

type Range = readonly [from: number, to: number];
/** A strip down a garment, from `u0` to `u1` round it. */
export const strip = (on: Drape, [u0, u1]: Range, [v0, v1]: Range) =>
  `${smooth(on.down(u0, v0, v1), false)}${smooth(on.down(u1, v0, v1).reverse(), false).replace("M", "L")}Z`;
/** A plate with rounded corners, bent as the garment under it is. */
export const plate = (on: Drape, [u0, u1]: Range, [v0, v1]: Range) => {
  const soft = (x: number) => Math.sign(x) * Math.abs(x) ** 0.55;
  return smooth(
    Array.from({ length: 20 }, (_, i): Pt => {
      const a = (i / 20) * Math.PI * 2;
      const { x, y } = on.spot(
        (u0 + u1) / 2 + ((u1 - u0) / 2) * soft(Math.cos(a)),
        (v0 + v1) / 2 + ((v1 - v0) / 2) * soft(Math.sin(a)),
      );
      return [x, y];
    }),
  );
};
/** Quilting: stitched diamonds all over a garment, puffed between the seams. */
export const quilting = (
  on: Drape,
  [v0, v1]: Range,
  count: number,
  tall: number,
) => {
  let d = "";
  const step = 2 / count;
  for (let i = -count; i <= count; i++)
    for (const way of [1, -1])
      d += smooth(
        Array.from({ length: 9 }, (_, j): Pt => {
          const v = v0 + ((v1 - v0) * j) / 8,
            u = -1 + (i + count / 2) * step + (way * step * (v - v0)) / tall;
          const { x, y } = on.spot(Math.max(-1, Math.min(1, u)), v);
          return [x, y];
        }),
        false,
      );
  return d;
};
