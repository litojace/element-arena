// His weak point: a piece has fallen out of the pot low in front, and the
// moonlight he has drunk burns bare in the ink behind it.
import { inside, line, radial, wash, type Ctx } from "../kit/brush";
import { crescentOf } from "./crescent";
import { LINE } from "./palette";

/** The battle draws it at this size (boss-inkpurr.ts). */
const DRAWN_AT = 0.6;
/** The hole's edge: long breaks and short ones, as clay goes. */
const EDGE: [x: number, y: number][] = [
  [-39, -3],
  [-34, -17],
  [-22, -20],
  [-17, -31],
  [3, -33],
  [9, -27],
  [27, -29],
  [38, -12],
  [34, -3],
  [41, 9],
  [29, 25],
  [16, 24],
  [8, 33],
  [-13, 30],
  [-20, 22],
  [-31, 21],
];
/** Cracks that run on from it. */
const CRACKS: [x: number, y: number][][] = [
  [
    [27, -29],
    [38, -34],
    [42, -45],
  ],
  [
    [41, 9],
    [52, 10],
    [60, 17],
  ],
  [
    [-34, -17],
    [-46, -20],
    [-52, -30],
  ],
  [
    [-31, 21],
    [-42, 23],
    [-47, 31],
  ],
];
/** How thick the clay shows, on the sides that face us. */
const THICK = { x: 3.4, y: 4.4 };

export function paintHeart(ctx: Ctx, open: number) {
  const tall = 0.3 + 0.7 * open,
    path = (points: [number, number][], shut: boolean) => {
      const p = new Path2D();
      points.forEach(([x, y], i) =>
        i ? p.lineTo(x, y * tall) : p.moveTo(x, y * tall),
      );
      if (shut) p.closePath();
      return p;
    },
    hole = path(EDGE, true);
  ctx.save();
  ctx.scale(1 / DRAWN_AT, 1 / DRAWN_AT);
  for (const crack of CRACKS) line(ctx, path(crack, false), LINE, 2.6);
  line(ctx, hole, LINE, 5);
  // The clay's own thickness along the far edge; inside it, lit ink.
  ctx.fillStyle = "#a79cc6";
  ctx.fill(hole);
  inside(ctx, hole, () => {
    ctx.translate(-THICK.x, -THICK.y);
    ctx.fillStyle = radial(ctx, { x: 2, y: 4 }, 46, [
      [0, "#fff3b0"],
      [0.34, "#ffd04e"],
      [0.62, "#e07a1e"],
      [0.86, "#6a2352"],
      [1, "#1d0c48"],
    ]);
    ctx.fill(hole);
    line(ctx, hole, LINE, 2);
    ctx.translate(2, 4 * tall);
    ctx.scale(1, tall);
    wash(ctx, 0, 0, 24, 24, "rgba(255,250,215,0.9)", "rgba(255,226,120,0)");
    ctx.rotate(-0.6);
    ctx.fillStyle = "#fffdf0";
    ctx.fill(crescentOf(18));
  });
  ctx.restore();
}
