/**
 * The Wish Wall behind its stop: the comic's cliff of basalt columns
 * (story/comic/scenery/paint/wish-wall.ts), hung from cords pegged across
 * it with a year of paper lanterns, none of them lit.
 */
import {
  css,
  hash01,
  ink,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  PEAKS,
  aired,
  peaksShade,
} from "../../../../comic/scenery/paint/peaks-light";
import {
  cord,
  cordAt,
  paperLantern,
} from "../../../../comic/scenery/paint/peaks-props";
import {
  along,
  bench,
  type Bench,
} from "../../../../comic/scenery/paint/peaks-rock";
import { BACK_Y, type Zone } from "./zones";

/** The rows of cords: how far apart, and one cord's length. */
const ROW = 26;
const SPAN = 74;
const PER_CORD = 4;
/** The last row hangs this far over the ground: a lantern and some air. */
const LOWEST = 56;
/** How far under the wall's edge a peg may stand. */
const UNDER = 15;

type Pt = readonly [number, number];
interface Line {
  a: Pt;
  b: Pt;
  sag: number;
  /** The lanterns' height, top to foot. */
  s: number;
  seed: number;
}

const wallOf = ({ x, x0, x1 }: Zone): Bench => ({
  edge: [
    [x0 + 20, 392],
    [x0 + 44, 318],
    [x0 + 96, 262],
    [x - 70, 236],
    [x + 70, 234],
    [x1 - 96, 258],
    [x1 - 44, 312],
    [x1 - 20, 388],
  ],
  top: 14,
  wall: 210,
  col: 15,
  seed: 811,
});

/** Cords from peg to peg, row under row, the brick way, rock behind both. */
function linesOn(wall: Bench): Line[] {
  const lines: Line[] = [];
  const x0 = wall.edge[0][0],
    x1 = wall.edge[wall.edge.length - 1][0];
  for (let row = 0; 250 + row * ROW < BACK_Y - LOWEST; row++) {
    const y = 250 + row * ROW;
    const from = x0 + 16 + (row % 2) * (SPAN / 2);
    for (let i = 0; from + (i + 1) * SPAN < x1 - 10; i++) {
      const at = (n: number): Pt => [
        from + n * SPAN,
        y + (hash01(n + row * 40, 831) - 0.5) * 7,
      ];
      const a = at(i),
        b = at(i + 1);
      if ([a, b].some(([x, py]) => py < along(wall.edge, x) + UNDER)) continue;
      lines.push({
        a,
        b,
        sag: 5 + hash01(i, row + 832) * 3,
        s: 20 + row * 0.8,
        seed: 840 + row * 40 + i,
      });
    }
  }
  return lines;
}

function peg(c: Ctx, [x, y]: Pt) {
  c.beginPath();
  c.arc(x, y, 1.9, 0, Math.PI * 2);
  c.fillStyle = css(aired(DUSK, PEAKS.ironLit, 0.14));
  c.fill();
  ink(c, 1.1, 0.8);
}

export function wishWall(c: Ctx, zone: Zone) {
  const wall = wallOf(zone);
  bench(c, wall, DUSK);
  const lines = linesOn(wall);
  const hung = lines.flatMap((l) =>
    Array.from({ length: PER_CORD }, (_, i) => {
      const t = (i + 0.5 + (hash01(i, l.seed) - 0.5) * 0.3) / PER_CORD;
      const [x, y] = cordAt(l.a, l.b, l.sag, t);
      const s = l.s * (0.86 + hash01(i, l.seed + 1) * 0.28);
      return { x, y, s, seed: l.seed * 7 + i };
    }),
  );
  // Their shade on the rock in one soft layer: down and to the right.
  peaksShade(
    c,
    (g) => {
      for (const { x, y, s } of hung) {
        g.beginPath();
        g.ellipse(x + 3, y + s * 0.62, s * 0.34, s * 0.42, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    0.5,
    2.5,
  );
  for (const l of lines) cord(c, l.a, l.b, l.sag, DUSK, { w: 1.3 });
  for (const l of lines) [l.a, l.b].forEach((p) => peg(c, p));
  for (const { x, y, s, seed } of hung) paperLantern(c, x, y, s, seed, DUSK);
}
