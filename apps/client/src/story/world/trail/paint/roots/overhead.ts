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
import {
  CUT,
  ROOF_ENDS,
  edgeAt,
  footAt,
  inUnits,
  litAt,
  roofAt,
  standingAt,
} from "./place";

const FROM = CUT.from;
/** How low the cut face comes on the mouth's side: to the floor's edge. */
const LIP_FOOT = 480;

/** The cut face: from the turf down to the roof's lower edge. */
function face(c: Ctx) {
  c.beginPath();
  c.moveTo(ROOF_ENDS, -20);
  for (let y = -20; y <= LIP_FOOT; y += 6) c.lineTo(edgeAt(y), y);
  for (let x = edgeAt(LIP_FOOT) + 6; x <= ROOF_ENDS; x += 6)
    c.lineTo(x, roofAt(x));
  c.closePath();
}

/** Stones, and lumps of amber, in the beds: across, up, how big. */
const BEDDED: readonly (readonly [number, number, number, boolean?])[] = [
  [1392, 104, 15],
  [1420, 122, 8],
  [1478, 60, 20],
  [1512, 74, 9],
  [1604, 112, 14],
  [1580, 38, 11],
  [1668, 58, 21],
  [1702, 72, 9],
  [1758, 150, 12],
  [1812, 62, 16],
  [1540, 126, 10, true],
  [1560, 116, 6, true],
  [1732, 116, 9, true],
];

/** Roots of the pines above, down through the soil: their lines. */
const HANGING = [
  {
    points: [
      [1352, 18],
      [1372, 70],
      [1424, 92],
      [1446, 150],
      [1440, 214],
    ],
    from: 15,
    seed: 1401,
  },
  {
    points: [
      [1620, -20],
      [1632, 48],
      [1604, 100],
      [1622, 158],
      [1612, 226],
    ],
    from: 19,
    seed: 1403,
  },
  {
    points: [
      [1850, -20],
      [1826, 30],
      [1776, 92],
      [1700, 126],
      [1676, 204],
    ],
    from: 22,
    seed: 1405,
  },
] as const;

export function overhead(c: Ctx) {
  face(c);
  grain(
    c,
    { x: FROM - 20, y: -20, w: ROOF_ENDS - FROM + 40, h: 520 },
    1.5,
    (x, y) => {
      // How deep under the turf, and how near the roof's edge.
      const deep = x - edgeAt(y);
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
      const soil = clamp01(1 - (deep - 12) / 46) * 0.55;
      const high = clamp01(1 - y / 190) * 0.5;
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
  for (let i = 0; i < 26; i++) {
    const x = 1300 + i * 21 + hash01(i, 3) * 14;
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
  for (let x = CUT.from + 60; x < 1860; x += 44)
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

/** Turf over the cut's edge: blades by night, hanging a little over it. */
/** Where the way goes through: no turf grows on it. */
export type Way = readonly [from: number, to: number];
export function turf(
  c: Ctx,
  foot: number,
  green: { lit: string; deep: string },
  way: Way,
) {
  const r = rng(1451);
  const blade = (y: number, tall: number, col: string) => {
    if (y > way[0] && y < way[1] + tall * 0.6) return;
    // On the bank it stands; along the ground's edge we look down on it.
    const size = tall * (y > 440 ? 0.72 : 1);
    const x = edgeAt(y) + (r() - 0.35) * 8;
    const lean = (r() - 0.5) * size;
    c.strokeStyle = col;
    c.lineWidth = pen(2.1 + r() * 1.6);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 0.3, y - size * 0.6, x + lean, y - size);
    c.stroke();
  };
  for (let y = -20; y < foot; y += 1.6)
    blade(y + r() * 4, 9 + r() * 7, green.deep);
  for (let y = -20; y < foot; y += 2.2)
    blade(y + r() * 4, 7 + r() * 8, green.lit);
}
/** Earth dragged out over the grass and the road at the mouth. */
export function spill(c: Ctx, foot: number) {
  const r = rng(1461);
  for (let i = 0; i < 230; i++) {
    const y = 440 + r() * (foot - 440);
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
/** The line of soil right under the turf. */
export function sod(c: Ctx, foot: number, way: Way) {
  c.beginPath();
  for (const [from, to] of [
    [-20, way[0]],
    [way[1], foot],
  ])
    for (let y = from; y <= to; y += 6)
      if (y === from) c.moveTo(edgeAt(y) + 5, y);
      else c.lineTo(edgeAt(y) + 5, y);
  c.strokeStyle = css(mix(ROOTS.earthDeep, [20, 16, 24], 0.4));
  c.lineWidth = pen(16);
  c.stroke();
}
