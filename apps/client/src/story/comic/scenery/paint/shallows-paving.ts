/**
 * Tidelotl's floors and stairs in true perspective (chapter 2, panels 10 and
 * 15): what lies flat goes back to the horizon, its joints closing up as
 * they go; what stands up faces the eye. Measured in the Flats' own units
 * (shallows-flats.ts `ground`): X across, Z away, h up from the ground, the
 * eye `EYE` units over it.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { mossed } from "./shallows-moss";
import { SHALLOWS } from "./shallows-palette";
import { masonry } from "./shallows-steps";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const EYE = 60;
const FAR = 1500;

/** How many px one unit measures at Z. */
export const scaleAt = (Z: number) => FAR / Z;
/** The ground line drawn at height y, as its distance Z. */
export const depthOf = (y: number) => (FAR * EYE) / (y - HY);
/** Where the point (X, h, Z) falls in the picture. */
export const project = (X: number, h: number, Z: number) =>
  [W / 2 + X * scaleAt(Z), HY + (EYE - h) * scaleAt(Z)] as const;

/** A level floor: X from x0 to x1, Z from `near` to `far`, at height `h`. */
export interface Floor {
  x0: number;
  x1: number;
  near: number;
  far: number;
  h: number;
  seed: number;
  light: number;
  /** How wet it lies, 0 to 1, and the sky its wet shows. */
  wet: number;
  sky: RGB;
  /** A slab's length and depth, in units. */
  slab?: readonly [number, number];
}

export const floorShape = ({ x0, x1, near, far, h }: Floor) => [
  project(x0, h, far),
  project(x1, h, far),
  project(x1, h, near),
  project(x0, h, near),
];

/** Slabs laid in courses, each course's joints off the last one's. */
export function floor(c: Ctx, o: Floor) {
  const shape = floorShape(o);
  const [long, deep] = o.slab ?? [48, 44];
  const y0 = shape[0][1],
    y1 = shape[2][1];
  const x0 = Math.max(-4, Math.min(shape[0][0], shape[3][0])),
    x1 = Math.min(W + 4, Math.max(shape[1][0], shape[2][0]));
  trace(c, shape);
  c.fillStyle = css(SHALLOWS.ruin);
  c.fill();
  trace(c, shape);
  grain(c, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, 1, (x, y) => {
    const k = Math.max(0.2, (y - HY) / (EYE - o.h));
    const X = (x - W / 2) / k,
      Z = FAR / k;
    const course = Math.floor(Z / deep),
      into = Z / deep - course;
    const at = X / long + hash01(course, o.seed) * 0.9;
    const n = Math.floor(at),
      along = at - n;
    let col = tone(
      SHALLOWS.ruin,
      o.light +
        (hash01(n + course * 31, o.seed + 1) - 0.5) * 0.24 +
        (fbm(X / 5, Z / 7, o.seed + 2, 4) - 0.5) * 0.4,
    );
    col = mossed(col, X / 16, Z / 16, o.seed + 3, 0.42);
    // Water standing in the worn slabs holds the sky, most where it lies low.
    const damp =
      clamp01((fbm(X / 34, Z / 22, o.seed + 4, 3) - 0.62 + o.wet * 0.3) * 6) *
      o.wet;
    col = mix(tone(col, -0.14 * o.wet), o.sky, damp * 0.5);
    // The joints, a px or two wide however far off; the edge past each lit.
    const across = Math.min(along, 1 - along) * long * k,
      back = Math.min(into, 1 - into) * deep * k * (((EYE - o.h) * k) / FAR);
    if (across < 1.5 || back < 1) col = tone(col, -0.4);
    else if (across < 3.4 && along < 0.5) col = tone(col, 0.12);
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, shape);
  ink(c, 2.2, 0.6);
}

/** A course standing up at Z, from height h0 to h1: it faces the eye. */
export function riser(
  c: Ctx,
  o: { x0: number; x1: number; z: number; h0: number; h1: number } & {
    seed: number;
    light: number;
    wet: number;
  },
) {
  const [ax, ay] = project(o.x0, o.h1, o.z),
    [bx, by] = project(o.x1, o.h0, o.z);
  const l = Math.max(-20, ax),
    r = Math.min(W + 20, bx);
  masonry(
    c,
    [
      [l, ay],
      [r, ay],
      [r, by],
      [l, by],
    ],
    { seed: o.seed, block: 44 * scaleAt(o.z), light: o.light, wet: o.wet },
  );
}

/** A face that runs back from the eye, seen from beside it, on either hand. */
export function sideFace(
  c: Ctx,
  o: { x: number; near: number; far: number; h0: number; h1: number } & {
    seed: number;
    light: number;
    /** How much moss has grown on it, 0 to 1; none unless given. */
    moss?: number;
  },
) {
  const shape = [
    project(o.x, o.h1, o.near),
    project(o.x, o.h1, o.far),
    project(o.x, o.h0, o.far),
    project(o.x, o.h0, o.near),
  ];
  const xs = shape.map(([x]) => x),
    ys = shape.map(([, y]) => y);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  trace(c, shape);
  c.fillStyle = css(SHALLOWS.ruin);
  c.fill();
  trace(c, shape);
  grain(
    c,
    { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 },
    1,
    (x, y) => {
      const Z = (FAR * Math.abs(o.x)) / Math.max(1, Math.abs(x - W / 2));
      const block = Z / 34 + hash01(o.seed, 2);
      let col = tone(
        SHALLOWS.ruin,
        o.light +
          (hash01(Math.floor(block), o.seed) - 0.5) * 0.2 +
          (fbm(Z / 9, y / 9, o.seed + 1, 3) - 0.5) * 0.4,
      );
      if (o.moss) col = mossed(col, Z / 26, y / 15, o.seed + 2, o.moss);
      if (block % 1 < 0.04) col = tone(col, -0.4);
      return [...col, 255] as [number, number, number, number];
    },
  );
  trace(c, shape);
  ink(c, 2, 0.6);
}

/** The worn front edge of a floor at Z: a line of light along the stone. */
export function nosing(
  c: Ctx,
  { x0, x1, z, h }: { x0: number; x1: number; z: number; h: number },
  col: RGB,
  a: number,
) {
  const [l, y] = project(x0, h, z),
    [r] = project(x1, h, z);
  const w = Math.max(2.4, scaleAt(z) * 0.9);
  for (let x = Math.max(0, l); x < Math.min(W, r); x += 12) {
    const worn = fbm(x / 90, z, 681, 3);
    c.beginPath();
    c.moveTo(x, y + w * 0.3);
    c.lineTo(Math.min(r, x + 12), y + w * 0.3);
    c.lineWidth = pen(w * 1.33);
    c.strokeStyle = css(col, a * (0.45 + 0.55 * clamp01((worn - 0.36) * 4)));
    c.stroke();
  }
}

/**
 * A low light lying on a wet floor toward the eye: under the lamp or the
 * sun at `x`, wider and more broken as it comes, `slant` px aside by the
 * picture's foot.
 */
export function lightOn(
  c: Ctx,
  o: Floor,
  { x: x0, slant, col, a }: { x: number; slant: number; col: RGB; a: number },
) {
  trace(c, floorShape(o));
  grain(c, { x: 0, y: HY, w: W, h: H - HY }, 1.2, (x, y) => {
    const d = (y - HY) / (H - HY);
    const glint = fbm(x / (18 + d * 60), y / (2 + d * 5), 561, 3);
    const near = Math.exp(
      -(((x - x0 - d * slant) / (W * (0.02 + d * 0.07))) ** 2),
    );
    return [...col, clamp01((glint - 0.5) * 6) * near * 255 * a] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** A stepped base with a square top: its middle X, its front's Z, its reach. */
export interface Stair {
  x: number;
  z: number;
  half: number;
  n: number;
  rise: number;
  run: number;
  seed: number;
  wet: number;
  sky: RGB;
  /** The light on its treads and on the risers that face us. */
  light: { tread: number; riser: number; side?: number };
  /** The light along each edge. */
  edge: readonly [RGB, number];
}

/** The front of the stair's top: [height, Z, half its width], in units. */
export const stairTop = ({ n, rise, run, z, half }: Stair) =>
  [n * rise, z + (n - 1) * run, half - (n - 1) * run] as const;

/** The stair, lowest step first: each stands on the tread below it. */
export function stair(c: Ctx, o: Stair) {
  for (let i = 0; i < o.n; i++) {
    const half = o.half - i * o.run,
      z = o.z + i * o.run,
      h = (i + 1) * o.rise;
    const span = { x0: o.x - half, x1: o.x + half };
    // Over the eye's height a tread is only its edge.
    if (h < EYE - 1)
      floor(c, {
        ...span,
        near: z,
        far: z + 2 * half,
        h,
        seed: o.seed + i * 7,
        light: o.light.tread,
        wet: o.wet,
        sky: o.sky,
        slab: [38, 34],
      });
    riser(c, {
      ...span,
      z,
      h0: h - o.rise,
      h1: h,
      seed: o.seed + 3 + i * 7,
      light: o.light.riser - (1 - i / o.n) * 0.08,
      wet: o.wet,
    });
    // Standing past its left end, we see that end too.
    if (span.x0 > 0)
      sideFace(c, {
        x: span.x0,
        near: z,
        far: z + 2 * half,
        h0: h - o.rise,
        h1: h,
        seed: o.seed + 5 + i * 7,
        light: o.light.side ?? o.light.riser,
      });
    nosing(c, { ...span, z, h }, ...o.edge);
  }
}
