/**
 * The brook the arched bridge crosses: it comes down from a spring among
 * the trees, runs under the arch and widens into a lily pool before it.
 */
import {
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
  [78, 14, 26],
  [96, 25, 18],
  [112, 30, 13],
  [124, 30, 9],
  [130, 29, 0],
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
    if (up > -2 && up < 62) return [];
    const near = up < 0,
      far = clamp01((up - 40) / 110);
    // Set close round the pool; up the brook only here and there.
    if (!near && hash01(i, s.seed + 8) > 0.42) return [];
    const stray = near ? 0 : (hash01(i, s.seed + 9) - 0.5) * 5 * s.k;
    return [{ x: x + stray, y, size: (9 - far * 4) * s.k }];
  });
  bankStones(c, set, s.seed);
}
