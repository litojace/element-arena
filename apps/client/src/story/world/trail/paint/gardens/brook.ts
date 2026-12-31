/**
 * The brook the arched bridge crosses: it wells up between mossy rocks,
 * widens as it comes nearer, runs under the arch and widens into a lily pool before it.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  pen,
  texture,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import { stoneBlock } from "../../../../comic/scenery/paint/gardens-build";
import { lilies } from "../../../../comic/scenery/paint/gardens-plants";
import type { Stand } from "../stand";
import { bankStones, stillWater } from "./water";

type P = [number, number];

/** Its course, front to back: `up` the picture, its middle, half its width. */
const COURSE: readonly (readonly [up: number, mid: number, half: number])[] = [
  [-21, 0, 0],
  [-20, 0, 26],
  [-15, 1, 50],
  [-7, 1, 62],
  [2, 0, 60],
  [12, 0, 52],
  [28, 0, 46],
  [58, 4, 37],
  [78, 14, 27],
  [96, 25, 19],
  [112, 32, 12],
  [124, 35, 7],
  [130, 35, 5],
];
const [FRONT, BACK] = [COURSE[0][0], COURSE[COURSE.length - 1][0]];

/** Its middle and half width at `up`, eased between the course's marks. */
function courseAt(up: number) {
  const i = Math.max(
    1,
    COURSE.findIndex(([u]) => u >= up),
  );
  const [a, b] = [COURSE[i - 1], COURSE[i]];
  const t = clamp01((up - a[0]) / (b[0] - a[0]));
  return { mid: mixed(a[1], b[1], t), half: mixed(a[2], b[2], t) };
}
const mixed = (a: number, b: number, t: number) => a + (b - a) * t;

/** Its two banks at a stand, as one outline: up the west, down the east. */
function banks(s: Stand): P[] {
  const N = 40;
  const side = (way: 1 | -1) =>
    Array.from({ length: N + 1 }, (_, i): P => {
      const up = mixed(FRONT, BACK, i / N);
      const { mid, half } = courseAt(up);
      const worn = 1 + (fbm(i * 0.4, way * 3, s.seed + 5, 2) - 0.5) * 0.22;
      return [s.x + (mid + way * half * worn) * s.k, s.y - up * s.k];
    });
  return [...side(-1), ...side(1).reverse()];
}

/** A rock of the spring: from its middle, `w` wide and `h` high. */
interface Rock {
  dx: number;
  up: number;
  w: number;
  h: number;
  light: number;
}
/** Behind the water's mouth, then at its sides, the nearest last. */
const SPRING: readonly Rock[] = [
  { dx: 1, up: 7, w: 25, h: 17, light: -0.06 },
  { dx: -12, up: 2, w: 19, h: 15, light: 0.04 },
  { dx: 13, up: 1, w: 21, h: 18, light: -0.02 },
  { dx: -16, up: -5, w: 11, h: 7, light: 0.06 },
  { dx: 17, up: -6, w: 12, h: 7, light: 0.02 },
];

/** Where the brook begins: water out of the dark between mossy rocks. */
function spring(c: Ctx, s: Stand) {
  const { mid } = courseAt(BACK - 1);
  const [x, y] = [s.x + mid * s.k, s.y - (BACK - 6) * s.k];
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + 9 * s.k, y, 27 * s.k, 6 * s.k, 0, 0, Math.PI * 2);
    g.fill();
  });
  const rock = ({ dx, up, w, h, light }: Rock, i: number) => {
    const at = (u: number, v: number): P => [
      x + (dx + u * w) * s.k,
      y - (up + v * h) * s.k,
    ];
    const lean = (hash01(i, s.seed + 3) - 0.5) * 0.2;
    stoneBlock(
      c,
      [
        at(-0.5, 0.08),
        at(-0.46, 0.5),
        at(-0.24 + lean, 0.92),
        at(0.16 + lean, 1),
        at(0.42, 0.62),
        at(0.5, 0.1),
        at(0.2, -0.06),
        at(-0.25, -0.05),
      ],
      s.seed + 60 + i,
      light,
      0.34,
      1.5,
    );
  };
  rock(SPRING[0], 0);
  // The mouth, and the water sliding out of it over a lip.
  c.beginPath();
  c.ellipse(x, y + 1 * s.k, 7 * s.k, 9 * s.k, 0, Math.PI, 0);
  c.fillStyle = css(GARDEN.waterDeep);
  c.fill();
  c.lineCap = "round";
  for (const [dx, long] of [
    [-3, 7],
    [0.5, 10],
    [3.5, 6],
  ] as const) {
    c.beginPath();
    c.moveTo(x + dx * s.k, y - 2 * s.k);
    c.lineTo(x + dx * 1.3 * s.k, y + long * s.k);
    c.lineWidth = pen(1.8);
    c.strokeStyle = css(GARDEN.moonGlow, 0.5);
    c.stroke();
  }
  SPRING.slice(1).forEach((r, i) => rock(r, i + 1));
}

/** The brook; `over` paints on its water, before its lilies and stones. */
export function brook(c: Ctx, s: Stand, over: () => void) {
  const edge = banks(s);
  const xs = edge.map(([x]) => x);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [s.y - BACK * s.k, s.y - FRONT * s.k];
  // Damp earth round it, then the water, dark under its banks.
  trace(c, edge);
  c.lineWidth = pen(15 * s.k);
  c.lineJoin = "round";
  c.strokeStyle = css(GARDEN.grassDeep, 0.6);
  c.stroke();
  c.save();
  trace(c, edge);
  c.clip();
  texture(c, x0, y0, x1 - x0, y1 - y0, 1, (x, y) => {
    const { mid, half } = courseAt((s.y - y) / s.k);
    const in_ = 1 - Math.abs((x - s.x) / s.k - mid) / Math.max(half, 1);
    const bank = clamp01(1 - in_ * 5) * 0.8;
    return [...mix(stillWater(x, y, s.seed), GARDEN.waterDeep, bank), 255];
  });
  over();
  c.restore();
  lilies(
    c,
    s.x - 26 * s.k,
    s.y + 9 * s.k,
    24 * s.k,
    6 * s.k,
    5,
    s.seed,
    11 * s.k,
  );
  // Stones along both banks, smaller up the way; none where the bridge is.
  const set = edge.flatMap(([x, y], i) => {
    const up = (s.y - y) / s.k;
    if ((up > -2 && up < 62) || up > BACK - 14) return [];
    const near = up < 0,
      far = clamp01((up - 40) / 110);
    // Set close round the pool; up the brook only here and there.
    if (!near && hash01(i, s.seed + 8) > 0.42) return [];
    const stray = near ? 0 : (hash01(i, s.seed + 9) - 0.5) * 5 * s.k;
    return [{ x: x + stray, y, size: (9 - far * 4) * s.k }];
  });
  bankStones(c, set, s.seed);
  spring(c, s);
}
