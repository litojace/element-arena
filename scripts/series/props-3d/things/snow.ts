/** Snow lying on things: a cushion along something level, and a heap. */
import { along, at, lathe, moved, sheet, type Spot } from "../engine/mesh";
import type { Look, Piece } from "../engine/thing";
import { drift } from "./roof-set";

export const SNOW: Look = {
  ...{ flat: "#e9f1fb", shade: "#b4c6e4", light: "#ffffff" },
  ...{ shadeAt: 0.1, lightAt: 0.62, soft: 0.26 },
};

/** Snow on something level: so wide and deep, its front and back edge hanging
 *  a little over, in waves. */
export function snowOn(
  name: string,
  [left, right]: readonly [number, number],
  [far, near]: readonly [number, number],
  up: number,
  { high = 10, hangs = 2.5, past = 2 } = {},
): Piece {
  const waves = 2 * Math.max(2, Math.round((right - left) / 17)),
    middle = (left + right) / 2,
    half = (right - left) / 2 + past,
    rows = along(61, (i) => {
      // (Closer together at its two ends, which are round.)
      const k = (1 - Math.cos(i * Math.PI)) / 2,
        u = 2 * k - 1,
        end = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 5)),
        tall = high * end * (0.9 + 0.16 * (drift(k * 4, 21) - 0.5)) + 0.01,
        deep = ((near - far) / 2 + past) * (0.35 + 0.65 * end),
        low = hangs * end * (0.55 + 0.45 * Math.cos(k * Math.PI * waves));
      return along(25, (j): Spot => {
        const a = Math.PI * (1 - j),
          [c, s] = [Math.cos(a), Math.sin(a)],
          side = Math.sign(c) * Math.abs(c) ** 0.6;
        return [
          middle + half * u,
          up - low * (1 - s) ** 3 + tall * s ** 0.75,
          (near + far) / 2 + deep * side,
        ];
      });
    });
  const below = rows.map((row) =>
    row.map(([x, , z]): Spot => [x, up - 0.2, z]).toReversed(),
  );
  return {
    ...{ name, look: SNOW },
    mesh: sheet(
      rows.map((row, i) => [...row, ...below[i]]),
      true,
    ),
  };
}
export const heap = (
  name: string,
  [x, z]: readonly [number, number],
  half: number,
  high: number,
): Piece => ({
  ...{ name, look: SNOW, pen: "#9db3d6" },
  mesh: moved(
    lathe(
      along(14, (k) => {
        const a = (k * Math.PI) / 2;
        return [half * Math.cos(a) ** 0.8, high * Math.sin(a) ** 1.4] as const;
      }),
      0.62,
    ),
    at(x, 0, z),
  ),
});
