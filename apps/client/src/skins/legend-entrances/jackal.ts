import { mix } from "../fx-timing";
import {
  limb,
  roundOff,
  solidShape,
  type G,
  type Pt,
} from "../signature/shapes";

/** A stone jackal at rest, as they guard Sun Dynasty's pyramid
 *  (sun-pyramid.ts): black, with a gold collar and gold in its ears. */
const STONE = { ink: 0x0b0a14, base: 0x2c2b45, lit: 0x5c5f8c };
const GOLD = { ink: 0x5e3208, base: 0xf2b632, lit: 0xffe998 };

/** `at`: its own space, x forward from its middle, y up from its plinth.
 *  `eye`: how bright its eye burns (0 to 1). */
export function drawJackal(
  g: G,
  at: (x: number, y: number) => Pt,
  u: number,
  eye: number,
  plain: boolean,
) {
  const shape = (pts: [number, number][]) =>
    roundOff(
      pts.map(([x, y]) => ({ x, y })),
      plain ? 2 : 4,
    ).map((p) => at(p.x, p.y));
  // The plinth, gold at its lip.
  solidShape(
    g,
    [at(-32, -7), at(33, -7), at(35, 3), at(-34, 3)],
    0xc9853a,
    GOLD.ink,
    1.5 * u,
  );
  solidShape(
    g,
    [at(-34, -9), at(35, -9), at(35, -5.6), at(-34, -5.6)],
    GOLD.base,
    GOLD.ink,
    1.1 * u,
  );
  // The tail hangs over the back of it.
  solidShape(
    g,
    limb(
      [at(-26, -16), at(-35, -13), at(-37, -3), at(-35, 4)],
      (k) => mix(2.6, 3.2, k) * u,
      8,
    ),
    STONE.base,
    STONE.ink,
    1.2 * u,
  );
  // Haunch, back and chest; the forelegs reach out.
  solidShape(
    g,
    shape([
      [-28, -10],
      [-29, -20],
      [-20, -27],
      [-6, -24],
      [8, -30],
      [17, -32],
      [21, -20],
      [30, -14],
      [32, -9.4],
      [0, -9.4],
    ]),
    STONE.base,
    STONE.ink,
    1.5 * u,
  );
  g.fillStyle(STONE.lit).fillPoints(
    shape([
      [-25, -21],
      [-19, -25.4],
      [-6, -22.6],
      [6, -27.4],
      [2, -23],
      [-8, -19],
      [-20, -20],
    ]),
    true,
  );
  // The neck and the long head.
  solidShape(
    g,
    limb([at(12, -24), at(13, -36), at(15, -46)], () => 5 * u, 6),
    STONE.base,
    STONE.ink,
    1.4 * u,
  );
  for (const [x, tone] of [
    [9, STONE.base],
    [15, STONE.lit],
  ] as const) {
    solidShape(
      g,
      [at(x - 3, -50), at(x - 2.4, -64), at(x + 0.4, -69), at(x + 4, -52)],
      tone === STONE.base ? STONE.base : GOLD.base,
      STONE.ink,
      1.3 * u,
    );
  }
  solidShape(
    g,
    shape([
      [7, -45],
      [9, -53],
      [18, -54],
      [25, -48],
      [38, -44.4],
      [38, -41],
      [25, -40],
      [14, -40],
    ]),
    STONE.base,
    STONE.ink,
    1.4 * u,
  );
  g.fillStyle(STONE.lit).fillPoints(
    shape([
      [11, -51],
      [18, -52.4],
      [25, -47],
      [35, -43.8],
      [24, -45],
      [16, -48.6],
    ]),
    true,
  );
  // Collar and eye.
  solidShape(
    g,
    limb([at(7, -33), at(13, -30.6), at(20, -31.6)], () => 2.8 * u, 6),
    GOLD.base,
    GOLD.ink,
    1.1 * u,
  );
  const e = at(20, -47.4);
  if (eye > 0)
    g.fillStyle(0x7ff0ff, 0.3 * eye).fillEllipse(e.x, e.y, 13 * u, 10 * u, 14);
  g.fillStyle(eye > 0.5 ? 0xd8fbff : GOLD.lit).fillEllipse(
    e.x,
    e.y,
    5 * u,
    3 * u,
    10,
  );
}
