/**
 * The rim of Pangrove's hole on the finale's trail, in painting units: a low
 * mound of the meadow, cut open on its east side so we see in. Its line runs
 * from the picture's top along the mound's turf, down over the lip of the
 * hole, and on down the grass where the ground breaks off; the night is west
 * of it and over it, everything underground east of it and below.
 */
import { clamp01, fbm, type Ctx } from "../../../../comic/scenery/paint/brush";
import { SHOWN_H } from "../trail-frame";

export type P = readonly [x: number, y: number];

/** How far down the ground under the trail is painted: past the picture's
 *  foot, or the night shows through its last row. */
export const FOOT = SHOWN_H + 4;

const LINE: readonly P[] = [
  [1838, -26],
  [1770, 24],
  [1700, 66],
  [1610, 110],
  [1510, 148],
  [1410, 182],
  [1332, 220],
  [1278, 268],
  [1252, 318],
  [1236, 362],
  [1226, 412],
  [1226, 466],
  [1236, 522],
  [1250, 574],
  [1270, 632],
  [1300, 702],
  [1344, 800],
];
/** Where the mound's turf turns over into the hole. */
const LIP = 8;

/** A point of a smooth line (Catmull-Rom) through `pts`, `t` in points. */
export function onLine(pts: readonly P[], t: number): P {
  const i = Math.max(0, Math.min(pts.length - 2, Math.floor(t)));
  const u = clamp01(t - i);
  const p = (n: number) => pts[Math.max(0, Math.min(pts.length - 1, n))];
  const [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const at = (j: 0 | 1) =>
    0.5 *
    (2 * b[j] +
      (d[j] - a[j]) * u +
      (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u +
      (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u * u * u);
  return [at(0), at(1)];
}

/** The height of a line that always runs east, at `x`; undefined past it. */
export function heightOn(pts: readonly P[], x: number): number | undefined {
  const i = pts.findIndex(([px]) => px > x) - 1;
  if (i < 0) return undefined;
  const t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
  return onLine(pts, i + t)[1];
}

const STEPS = 30;
const EARTHY = 7;
/** The rim, a point every few units, uneven as broken earth is. */
export const RIM: readonly P[] = Array.from(
  { length: (LINE.length - 1) * STEPS + 1 },
  (_, i) => {
    const [x, y] = onLine(LINE, i / STEPS);
    const [bx, by] = onLine(LINE, i / STEPS + 0.05);
    const long = Math.hypot(bx - x, by - y) || 1;
    const out = (fbm(x / 30, y / 30, 1301, 3) - 0.5) * EARTHY * 2;
    return [x - ((by - y) / long) * out, y + ((bx - x) / long) * out] as const;
  },
);
/** The rim's part along the mound's top, and its part from the lip down. */
export const CREST = RIM.slice(0, LIP * STEPS + 1);
export const MOUTH = RIM.slice(LIP * STEPS);
export const LIP_AT: P = MOUTH[0];

/** Where the rim is at height y. */
export function edgeAt(y: number) {
  const i = RIM.findIndex(([, ry]) => ry >= y);
  if (i < 0) return RIM[RIM.length - 1][0];
  if (i === 0) return RIM[0][0];
  const [ax, ay] = RIM[i - 1],
    [bx, by] = RIM[i];
  return ax + (bx - ax) * clamp01((y - ay) / (by - ay || 1));
}
/** How high the mound's turf is over x; above the picture past its east. */
export function crestAt(x: number) {
  const i = CREST.findIndex(([rx]) => rx <= x);
  if (i < 0) return CREST[CREST.length - 1][1];
  if (i === 0) return -40;
  const [ax, ay] = CREST[i - 1],
    [bx, by] = CREST[i];
  return ay + (by - ay) * clamp01((ax - x) / (ax - bx || 1));
}
/** The furthest left the hole reaches, and the furthest right the night. */
export const CUT = { from: 1210, to: 1840 } as const;

/** Everything under the turf: the clip of all that is underground. */
export function under(c: Ctx, width: number) {
  c.beginPath();
  c.moveTo(width, -26);
  for (const [x, y] of RIM) if (y < FOOT) c.lineTo(x, y);
  c.lineTo(edgeAt(FOOT), FOOT);
  c.lineTo(width, FOOT);
  c.closePath();
}

/** The earth overhead: its lower edge from the lip, over the tunnel, down
 *  where the tunnel ends, and up out of the picture over the hall. */
const ROOF: readonly P[] = [
  [1200, 400],
  [1246, 326],
  [1290, 298],
  [1370, 288],
  [1460, 291],
  [1550, 300],
  [1640, 314],
  [1716, 334],
  [1770, 330],
  [1822, 262],
  [1885, 160],
  [1950, 60],
  [2020, -26],
];
export const ROOF_ENDS = ROOF[ROOF.length - 1][0];
/** Where the earth overhead ends, at trail x; above the picture past it. */
export function roofAt(x: number) {
  if (x >= ROOF_ENDS) return -40;
  return (
    (heightOn(ROOF, x) ?? ROOF[0][1]) + (fbm(x / 44, 3, 1307, 3) - 0.5) * 20
  );
}
