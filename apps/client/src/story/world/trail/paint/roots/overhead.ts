/**
 * The earth over the finale's tunnel, cut open so we see in: turf along its
 * edge where the night road ends, dark soil under it, then beds of earth
 * with stones, amber and roots in them, down to the tunnel's rough roof.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { bedded } from "../../../../comic/scenery/paint/roots-hall";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import {
  limb,
  drawLimbs,
  root,
} from "../../../../comic/scenery/paint/roots-wood";
import { depthScale } from "../trail-camera";
import { footAt, inUnits, litAt, standingAt } from "./place";
import {
  CREST,
  CUT,
  LIP_AT,
  MOUTH,
  ROOF_ENDS,
  crestAt,
  edgeAt,
  roofAt,
  type P,
} from "./rim";

const FROM = CUT.from;

/** The cut face: from the turf down to the roof's lower edge. */
function face(c: Ctx) {
  c.beginPath();
  c.moveTo(ROOF_ENDS, -26);
  for (const [x, y] of CREST) c.lineTo(x, y);
  for (let x = LIP_AT[0] + 4; x <= ROOF_ENDS; x += 5) c.lineTo(x, roofAt(x));
  c.closePath();
}

/** Stones, and lumps of amber, in the beds: across, up, how big. */
const BEDDED: readonly (readonly [number, number, number, boolean?])[] = [
  [1356, 246, 10],
  [1412, 232, 15],
  [1440, 246, 8],
  [1500, 214, 19],
  [1534, 228, 9],
  [1604, 182, 14],
  [1618, 262, 11],
  [1690, 132, 20],
  [1724, 146, 9],
  [1764, 238, 13],
  [1812, 92, 17],
  [1880, 58, 11],
  [1462, 262, 8, true],
  [1566, 254, 13, true],
  [1590, 268, 8, true],
  [1700, 262, 15, true],
  [1726, 278, 9, true],
  [1838, 148, 10, true],
];

/** Roots of the pines above, down through the soil and out of the roof:
 *  their lines. */
const HANGING = [
  {
    points: [
      [1374, 196],
      [1380, 226],
      [1404, 252],
      [1398, 288],
      [1408, 334],
    ],
    from: 13,
    seed: 1401,
  },
  {
    points: [
      [1548, 140],
      [1540, 178],
      [1562, 226],
      [1536, 276],
      [1544, 348],
    ],
    from: 16,
    seed: 1403,
  },
  {
    points: [
      [1646, 100],
      [1660, 148],
      [1642, 214],
      [1668, 262],
      [1656, 356],
    ],
    from: 19,
    seed: 1405,
  },
] as const;

export function overhead(c: Ctx) {
  face(c);
  grain(
    c,
    { x: FROM - 20, y: -26, w: ROOF_ENDS - FROM + 40, h: 420 },
    1.5,
    (x, y) => {
      // How deep under the turf, and how near the roof's edge.
      const deep = Math.min(x - edgeAt(y), y - crestAt(x));
      const over = roofAt(x) - y;
      const beds =
        fbm(x / 240, y / 30 + fbm(x / 120, y / 60, 1411, 3) * 2.2, 1413, 4) -
        0.5;
      const clods = fbm(x / 20, y / 15, 1415, 4) - 0.5;
      const edge = clamp01(1 - over / 26);
      const col = litAt(
        ROOTS.earth,
        ROOTS.earthLit,
        ROOTS.earthDeep,
        Math.max(-1, Math.min(1, beds * 1.5 + clods * 1.1 + edge * 0.45 - 0.1)),
        x,
        y,
      );
      // The dark soil the turf grows in, and the picture's dark top.
      const soil = clamp01(1 - (deep - 8) / 34) * 0.6;
      const high = clamp01(1 - y / 130) * 0.4;
      return mix(col, ROOTS.earthDeep, Math.max(soil, high));
    },
  );
  BEDDED.forEach(([x, y, s, amber], i) =>
    standingAt(c, x, y, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1420 + i, !!amber),
    ),
  );
  for (const { points, from, seed } of HANGING)
    drawLimbs(c, [limb(points, { from, to: 2, seed })]);
  fringe(c);
  face(c);
  ink(c, 2.2, 0.55);
}

/** Thin roots out of the roof's edge, hanging. */
function fringe(c: Ctx) {
  for (let i = 0; i < 28; i++) {
    const x = 1272 + i * 21 + hash01(i, 3) * 14;
    const y = roofAt(x) - 9,
      long = 16 + hash01(i, 5) * 42;
    root(
      c,
      [
        [x, y],
        [x + (hash01(i, 7) - 0.5) * 12, y + long * 0.5],
        [x + (hash01(i, 9) - 0.5) * 18, y + long],
      ],
      { from: 3.4 + hash01(i, 11) * 3, to: 0.8, seed: 1440 + i },
    );
  }
}

/** The dark that gathers under the roof, before anything stands there. */
export function underRoof(c: Ctx) {
  for (let x = CUT.from + 60; x < 1830; x += 40)
    bloom(
      c,
      x,
      Math.min(roofAt(x), footAt(x)) + 6,
      74,
      46,
      ROOTS.earthDeep,
      0.5,
    );
}

/** Where the way goes through: no turf grows on it. */
export type Way = readonly [from: number, to: number];
/** How far apart along the rim its blades stand. */
const BLADES = 1.7;

/** Turf along the rim, by night: standing on the mound's back, leaning out
 *  over the hole from the lip down. */
export function turf(
  c: Ctx,
  foot: number,
  green: { lit: string; deep: string },
  way: Way,
) {
  const r = rng(1451);
  const blade = ([x0, y]: P, tall: number, col: string) => {
    if (y > way[0] && y < way[1] + tall * 0.6) return;
    // On the bank it stands; along the ground's edge we look down on it.
    const size = tall * (y > 440 ? 0.72 : 1);
    const x = x0 + (r() - 0.35) * 8;
    const lean = (r() - 0.5) * size;
    c.strokeStyle = col;
    c.lineWidth = pen(2.1 + r() * 1.6);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 0.3, y - size * 0.6, x + lean, y - size);
    c.stroke();
  };
  const rim = along([...CREST, ...MOUTH], BLADES).filter(([, y]) => y < foot);
  for (const at of rim) blade(at, 9 + r() * 6, green.deep);
  for (const at of rim) if (r() < 0.7) blade(at, 7 + r() * 7, green.lit);
}

/** Points on a line, `gap` apart along it. */
function along(line: readonly P[], gap: number): P[] {
  const out: P[] = [];
  let left = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1],
      [bx, by] = line[i];
    const long = Math.hypot(bx - ax, by - ay);
    for (; left < long; left += gap)
      out.push([
        ax + ((bx - ax) * left) / long,
        ay + ((by - ay) * left) / long,
      ]);
    left -= long;
  }
  return out;
}
/** Earth dragged out over the grass and the road at the mouth. */
export function spill(c: Ctx, foot: number) {
  const r = rng(1461);
  for (let i = 0; i < 230; i++) {
    const y = 430 + r() * (foot - 430);
    const out = r() ** 2.2;
    const x = edgeAt(y) + 16 - out * 66;
    const s = (0.8 + (1 - out) * r() * 4.4) * depthScale(y);
    c.fillStyle = css(mix(ROOTS.earthDeep, [30, 26, 46], 0.3), 0.7);
    c.beginPath();
    c.ellipse(x + s * 0.3, y + s * 0.35, s * 1.3, s * 0.6, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(mix(ROOTS.earth, [62, 60, 104], 0.12 + r() * 0.2));
    c.beginPath();
    c.ellipse(x, y, s * 1.15, s * 0.75, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** The dark just inside the mouth, before the lamp's light. */
export function mouthShade(c: Ctx, foot: number) {
  for (let y = 420; y < foot + 20; y += 30)
    bloom(c, edgeAt(Math.min(y, foot)) + 14, y, 84, 40, [26, 20, 32], 0.34);
}
/** The dark soil right under the turf, all along the rim. */
export function sod(c: Ctx, foot: number, way: Way) {
  c.beginPath();
  let on = false;
  for (const [x, y] of [...CREST, ...MOUTH]) {
    const at = [x + 4, y + 5] as const;
    if (y > foot || (y > way[0] && y < way[1])) on = false;
    else if (on) c.lineTo(...at);
    else {
      c.moveTo(...at);
      on = true;
    }
  }
  c.strokeStyle = css(mix(ROOTS.earthDeep, ROOTS.earth, 0.25));
  c.lineWidth = pen(9);
  c.lineJoin = "round";
  c.stroke();
}
