/* Snoozaku's knockout finish: Nap Time (the key moment, for approval). */

import { USUAL, type KnockoutFinish } from "./finish";
import { arcOf, cloud, smoothLine, star, type Ball } from "./shapes";

const INK = 0x3b2a5e;
const PILLOW = { ink: INK, shade: 0xc9bdf0, light: 0xf4efff };
const FLEECE = { ink: INK, shade: 0xe9d9c0, light: 0xfff6e6 };
const QUILT = 0x6a55b8;
const QUILT_DARK = 0x4f3d97;
const GOLD = 0xffd65b;

export const napTime: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 150, h: 130, feet: 0.84 },
  cues: [],
  /** Up on the pillow, so the quilt covers only their feet. */
  lift: () => 23,
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      k = body.r / USUAL.r;
    // A cloud for a pillow, all round under them.
    const pillow: Ball[] = [
      [-58, -4, 15],
      [-46, -20, 17],
      [-30, -32, 18],
      [30, -32, 18],
      [47, -20, 17],
      [58, -4, 15],
      [0, -10, 34],
      [-26, 0, 17],
      [26, 0, 17],
    ];
    cloud(
      behind,
      pillow.map(([u, v, r]) => [x + u * k, v * k, r * k]),
      PILLOW,
    );
    // Snoozaku's own quilt, tucked over their lower half only.
    const at = (u: number, v: number) => ({
      x: x + u * k,
      y: (v * 0.78 + 5) * k,
    });
    const quilt = [
      ...smoothLine(
        [at(-46, -14), at(-24, -23), at(4, -25), at(30, -22), at(48, -13)],
        6,
      ),
      ...smoothLine(
        [
          at(56, 2),
          at(50, 11),
          at(28, 9),
          at(8, 14),
          at(-14, 9),
          at(-34, 13),
          at(-52, 8),
          at(-53, 0),
        ],
        5,
      ),
    ];
    front.fillStyle(QUILT, 1).fillPoints(quilt, true);
    front
      .fillStyle(QUILT_DARK, 1)
      .fillPoints(
        [
          ...smoothLine(
            [at(-52, 3), at(-26, 4), at(4, 6), at(34, 3), at(55, 2)],
            4,
          ),
          ...smoothLine(
            [
              at(50, 11),
              at(28, 9),
              at(8, 14),
              at(-14, 9),
              at(-34, 13),
              at(-52, 8),
            ],
            4,
          ),
        ],
        true,
      );
    front.lineStyle(2.6, INK, 1).strokePoints(quilt, true, true);
    front.fillStyle(GOLD, 1);
    for (const [u, v, r] of [
      [-33, 3, 5],
      [-7, 1, 6.2],
      [19, 3, 5],
      [40, 4, 3.8],
    ])
      front.fillPoints(star(x + u * k, v * k, r * k, 0.48), true);
    const hem: Ball[] = [-46, -35, -23, -11, 2, 15, 27, 38, 48].map((u) => [
      x + u * k,
      (-14 + ((u - 2) / 48) ** 2 * 9) * k,
      5.8 * k,
    ]);
    cloud(front, hem, FLEECE, 1, 1.7);
    // One snore bubble, and the little moon off his nightcap over them.
    const bx = x + 34 * k,
      by = -88 * k;
    front.fillStyle(0xcfe9ff, 0.5).fillCircle(bx, by, 17);
    front.lineStyle(2.4, INK, 0.9).strokeCircle(bx, by, 17);
    front
      .lineStyle(3, 0xffffff, 0.95)
      .strokePoints(arcOf(bx, by, 11, 11, 3.4, 4.5));
    front.fillStyle(0xcfe9ff, 0.7).fillCircle(bx - 18, by + 19, 4.4);
    front.lineStyle(1.8, INK, 0.8).strokeCircle(bx - 18, by + 19, 4.4);
    const mx = x - 34 * k,
      my = -98 * k;
    const moon = [
      ...arcOf(mx, my, 14, 14, 0.9, 5.1, 16),
      ...arcOf(mx + 6.5, my - 2, 10.5, 10.5, 4.75, 1.25, 12),
    ];
    front.fillStyle(GOLD, 1).fillPoints(moon, true);
    front.lineStyle(2.2, INK, 1).strokePoints(moon, true, true);
    for (const [u, v, r] of [
      [-6, -112, 5],
      [-56, -80, 4],
    ]) {
      const s = star(x + u * k, v * k, r, 0.42);
      front.fillStyle(GOLD, 1).fillPoints(s, true);
      front.lineStyle(1.3, INK, 1).strokePoints(s, true, true);
    }
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
