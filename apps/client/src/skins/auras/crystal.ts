import { hash, mix } from "../fx-timing";
import {
  LEAST_FLAT,
  cutAt,
  laid,
  TAU,
  glint,
  layerAt,
  nearness,
  passing,
  shape,
  SHADE,
  spot,
  spread,
  strip,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * Crystal (Epic): a crown of big cut prisms, violet and ice blue, leans
 * outward round the fighter and turns; each splits the light into a little
 * spectrum on the floor inside.
 */
const CUT = [
  {
    ink: 0x35186b,
    deep: 0x6a3bc4,
    base: 0x9d6bf2,
    lit: 0xcfb2ff,
    tip: 0xf3eaff,
  },
  {
    ink: 0x174a78,
    deep: 0x3b93cf,
    base: 0x74cdf4,
    lit: 0xbdeeff,
    tip: 0xf2fdff,
  },
];
const PRISMS = 8;
/** The colors white light falls apart in. */
const SPECTRUM = [0xffe27a, 0x8ff0b4, 0x7fdcff];

/** A prism from `foot` to `top`, `w` to each side: three faces seen, each
 *  running to a facet of its point. */
function prism(g: G, foot: Pt, top: Pt, w: number, c: (typeof CUT)[number]) {
  const [dx, dy] = [top.x - foot.x, top.y - foot.y],
    long = Math.hypot(dx, dy) || 1,
    [ux, uy] = [dx / long, dy / long],
    /** `k` of the way up, `side` half widths across. */
    at = (k: number, side: number, by = 0): Pt => ({
      x: foot.x + ux * (long * k + by) - uy * side * w,
      y: foot.y + uy * (long * k + by) + ux * side * w,
    }),
    rim = 1 + 1.4 / w,
    neck = 1 - (w * 1.15) / long;
  shape(
    g,
    [
      at(0, -rim * 0.8, -1),
      at(neck, -rim),
      at(1, -0.12, 2),
      at(1, 0.12, 2),
      at(neck, rim),
      at(0, rim * 0.8, -1),
    ],
    c.ink,
  );
  const ribs = [-1, -0.3, 0.42, 1],
    // The light stands at the upper left.
    faces = [c.lit, c.base, c.deep],
    points = [c.tip, c.lit, c.base];
  for (let i = 0; i < 3; i++) {
    const [p, q] = [ribs[i], ribs[i + 1]];
    strip(
      g,
      [at(0, p * 0.8), at(neck, p)],
      [at(0, q * 0.8), at(neck, q)],
      faces[i],
    );
    shape(g, [at(neck, p), at(neck, q), at(1, 0)], points[i]);
  }
}

/** Low in front, taller behind but under every snout, no two alike. */
const height = (s: AuraStage, i: number, near: number) =>
  mix(20, 12.6, near) * (0.88 + 0.24 * hash(i + 3));
function cluster(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    c = CUT[i % 2],
    near = (nearness(a) + 1) / 2,
    tall = height(s, i, near),
    // Leaning at the camera, they would look cut short.
    lean = mix(12, 5, near);
  const stand = (b: number, r: number, h: number, out: number, w: number) => {
    const foot = spot(s, b, r),
      top = {
        x: foot.x + Math.cos(b) * out,
        y: foot.y + Math.sin(b) * out * LEAST_FLAT - h,
      };
    prism(g, foot, top, w, c);
  };
  // A small one stands close on each side, the nearer one before it. They
  // change places right in front, so there they must not overlap it.
  const small = (b: number, k: number, w: number) =>
      stand(b, 46, tall * k, lean * 0.7, w),
    beside = [
      () => small(a - 0.235, 0.5, 3.6),
      () => s.lavish && small(a + 0.225, 0.4, 3.2),
    ];
  if (Math.cos(a) < 0) beside.reverse();
  // Turning from the right round the front to the left, the first is farther.
  beside[0]();
  stand(a, 45, tall, lean, 6.4);
  beside[1]();
}
/** What lies on the floor round the whole crown, cut flat once: each
 *  cluster's shadow, and the light it lets through, three bands side by side
 *  that widen toward the fighter. */
const FLOOR = Array.from({ length: PRISMS }, (_, i) => {
  const a = (i / PRISMS) * TAU;
  return {
    shadow: (
      [
        [38, -0.26],
        [38, 0.26],
        [56, 0.2],
        [60, 0],
        [56, -0.2],
      ] as const
    ).map(([r, d]) => cutAt(a + d, r)),
    bands: SPECTRUM.map((color, n) => {
      const at = (r: number, k: number) => cutAt(a + (n + k - 1.5) * 0.1, r);
      return { color, at: [at(41, 0.2), at(27, 0), at(27, 1), at(41, 0.8)] };
    }),
  };
});

export function drawCrystal(s: AuraStage) {
  const turn = turnAt(s),
    crown = spread(PRISMS, turn),
    floor = laid(s, turn, 0),
    under = laid(s, turn, -1.5);
  for (const { shadow } of FLOOR) shape(s.back, shadow.map(under), SHADE, 0.3);
  for (const { bands } of FLOOR)
    for (const { color, at } of bands) shape(s.back, at.map(floor), color, 0.6);
  for (const { i, a } of crown) cluster(s, i, a);
  if (!s.lavish || s.reduced) return;
  // Each tip flashes softly as it passes the light.
  for (const { i, a } of crown) {
    const k = passing((a - 1.1 * Math.PI) / TAU, 0.07);
    if (k > 0.01)
      glint(
        layerAt(s, a),
        spot(s, a, 57, height(s, i, (nearness(a) + 1) / 2)),
        9,
        k,
      );
  }
}
