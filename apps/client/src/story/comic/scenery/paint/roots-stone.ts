/**
 * What the builders above left in the Roots' hall: the Coliseum's oldest
 * arches in the round wall, filled with earth, and the Spire's foot, a
 * great dressed stone come down through the roof with one root wound round
 * it.
 */
import { FRAME } from "../vale-frame";
import { HALL, wallFoot, wallTop } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import {
  drawAgain,
  drawPlanted,
  plantedRoot,
  spineOf,
  type Limb,
  type Point,
  type RootLook,
} from "./roots-wood";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

const { w: W } = FRAME;
const MID = W / 2;
const solid = (col: RGB): [number, number, number, number] => [...col, 255];
const near1 = (k: number) => Math.max(-1, Math.min(1, k));

/** One dressed block: sand stone, its face `k` to the light. */
export function block(
  c: Ctx,
  pts: readonly Point[],
  seed: number,
  k: number,
  far: number,
) {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs),
    y0 = Math.min(...ys);
  trace(c, pts);
  const own = hash01(seed, 3) * 0.5 - 0.25;
  grain(
    c,
    { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 },
    1.6,
    (x, y) => {
      const pits = fbm(x / 12, y / 12, 141, 4) - 0.5;
      const stain = fbm(x / 60, y / 110, 143, 3) - 0.5;
      const col = lit(
        ROOTS.sand,
        ROOTS.barkLit,
        ROOTS.sandDeep,
        near1(k + own + pits * 0.8 + stain * 0.8),
        x,
        y,
      );
      const damp = clamp01((fbm(x / 50, y / 30, 147, 4) - 0.56) * 5);
      return solid(mix(mix(col, ROOTS.moss, damp * 0.35), ROOTS.dusk, far));
    },
  );
  trace(c, pts);
  ink(c, 1.9, 0.7 * (1 - far));
}

/** One of the Coliseum's oldest arches, in the round wall. */
export interface OldArch {
  /** Its middle, and its width (px). */
  x: number;
  w: number;
  /** How far the ground has risen up it (px). */
  sunk: number;
  /** Which of its wedges have fallen out: from, to. */
  fallen?: readonly [number, number];
  /** How much of its opening the earth fills, 0 to 1, and which way it slopes. */
  filled: number;
  slope: number;
  seed: number;
  /** Nothing behind it but what is already painted there: no dark in it. */
  open?: boolean;
}
const WEDGES = 11;
/** Where an arch's ring starts, and how far across its opening is: half. */
export function openingOf({ x, w, sunk }: Pick<OldArch, "x" | "w" | "sunk">) {
  const foot = wallFoot(x) + 3;
  return {
    r: w / 2 - w * 0.17,
    spring: Math.max(wallTop(x) + w / 2 + 14, foot - w * 0.72) + sunk,
    foot,
  };
}

export function buriedArch(c: Ctx, arch: OldArch) {
  const { x, w, fallen, filled, slope, seed, open: through } = arch;
  const thick = w * 0.17;
  const { r, spring, foot } = openingOf(arch);
  // What fills it: earth that slumped in, and the dark over it.
  c.beginPath();
  c.moveTo(x - r, foot);
  c.lineTo(x - r, spring);
  c.arc(x, spring, r, Math.PI, 0);
  c.lineTo(x + r, foot);
  c.closePath();
  const open = foot - spring + r;
  grain(c, { x: x - r, y: spring - r, w: r * 2, h: open }, 2, (px, py) => {
    const v = (px - x) / r;
    const lumps = (fbm(px / 40, seed, 157, 3) - 0.5) * 34;
    const slump = foot - open * (filled + slope * v * 0.24) + lumps;
    const heap = clamp01((py - slump) / 7);
    const clods = fbm(px / 22, py / 18, 151 + seed, 4) - 0.5;
    const dark = lit(
      ROOTS.earthDeep,
      ROOTS.earth,
      [34, 26, 32],
      near1(clods * 0.8 - 0.3),
      px,
      py,
    );
    const top = Math.exp(-Math.max(0, py - slump) / 26) * 0.5;
    const earth = lit(
      ROOTS.earth,
      ROOTS.earthLit,
      ROOTS.earthDeep,
      near1(clods * 1.2 - 0.2 + top),
      px,
      py,
    );
    if (through) return [...earth, heap * 255];
    return solid(mix(dark, earth, heap));
  });
  // Its edge, where stones have gone: bare earth, worn uneven. An open arch
  // has no earth behind it.
  if (fallen && !through) {
    const [first, last] = fallen;
    const steps = 14;
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const turn =
        Math.PI +
        ((first + ((last + 1 - first) * i) / steps) / WEDGES) * Math.PI;
      const d = r + 5 + (fbm(i / 2.2, seed, 163, 3) - 0.5) * 26;
      const px = x + Math.cos(turn) * d,
        py = spring + Math.sin(turn) * d;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const turn =
        Math.PI +
        ((first + ((last + 1 - first) * i) / steps) / WEDGES) * Math.PI;
      c.lineTo(x + Math.cos(turn) * (r - 3), spring + Math.sin(turn) * (r - 3));
    }
    c.closePath();
    c.fillStyle = css(
      lit(ROOTS.earthDeep, ROOTS.earth, [34, 26, 32], -0.3, x, spring - r),
    );
    c.fill();
    ink(c, 1.6, 0.5);
  }
  // Its piers, a block on a block, each course shifted.
  const high = 46;
  for (const way of [-1, 1]) {
    const inner = x + way * r,
      outer = x + way * (w / 2);
    for (let i = 0; foot - i * high > spring; i++) {
      const y1 = foot - i * high,
        y0 = Math.max(spring, y1 - high);
      if (y1 - y0 < 8) continue;
      const out = outer + way * (i % 2) * thick * 0.22;
      block(
        c,
        [
          [inner, y0],
          [out, y0],
          [out, y1],
          [inner, y1],
        ],
        seed * 50 + i + (way > 0 ? 20 : 0),
        way * Math.sign(MID - x) * -0.1,
        0.14,
      );
    }
  }
  // Its ring of wedges; one has slipped a little, some are gone.
  for (let i = 0; i < WEDGES; i++) {
    if (fallen && i >= fallen[0] && i <= fallen[1]) continue;
    const a = Math.PI + (i / WEDGES) * Math.PI,
      b = Math.PI + ((i + 1) / WEDGES) * Math.PI;
    const slips = i === (seed % 5) + 3 ? 7 : 0;
    const at = (turn: number, d: number): Point => [
      x + Math.cos(turn) * d,
      spring + Math.sin(turn) * d + slips,
    ];
    const outer = w / 2 + (i % 2) * thick * 0.14;
    block(
      c,
      [
        at(a, r),
        at(a, outer),
        at((a + b) / 2, outer * 1.012),
        at(b, outer),
        at(b, r),
      ],
      seed * 70 + i,
      0.05,
      0.14,
    );
  }
}

/** A block that fell out of an arch: its top and its two near faces. */
export function fallenBlock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  const high = s * 0.42;
  // Its near corner stands towards us, its four top corners over the foot.
  const near: Point = [x - s * 0.1, y + s * 0.1],
    left: Point = [x - s * 0.62, y - s * 0.06],
    right: Point = [x + s * 0.55, y - s * 0.03],
    back: Point = [x + s * 0.04, y - s * 0.2];
  const up = ([px, py]: Point): Point => [px, py - high];
  block(c, [left, near, up(near), up(left)], seed, 0.2, 0.06);
  block(c, [near, right, up(right), up(near)], seed + 1, -0.45, 0.06);
  block(c, [up(left), up(near), up(right), up(back)], seed + 2, 0.42, 0.06);
}

/** The Spire's foot: a five-sided stone, wide at the roof, to a blunt end. */
const PEG = { top: -10, end: 440, wide: 250, blunt: 62 };
const half = (y: number) =>
  PEG.wide +
  (PEG.blunt - PEG.wide) * clamp01((y - PEG.top) / (PEG.end - PEG.top)) ** 0.92;
/** Its courses, down to its last stone; the gilded one is `GILT`. */
const COURSES = [-10, 84, 162, 222, 254, 318, 376, PEG.end];
const GILT = 3;
/** Where its two front edges are, across. */
const EDGE = 0.46;
/** Its three faces we see: from where to where, and how each is lit. */
const FACES = [
  { from: -1, to: -EDGE, k: -0.42 },
  { from: -EDGE, to: EDGE, k: 0.3 },
  { from: EDGE, to: 1, k: -0.28 },
] as const;
/** We look up at it: what is nearer us stands higher in the picture. */
const nearer = (v: number, y: number) =>
  Math.min(1, (1 - Math.abs(v)) / (1 - EDGE)) * -30 * (1 - y / HALL.eye / 1.6);

export function spireFoot(c: Ctx) {
  bloom(c, MID, 150, PEG.wide * 1.5, 80, ROOTS.earthDeep, 0.75);
  // Its underside first: we are below it.
  const e = half(PEG.end);
  trace(c, [
    [MID - e, PEG.end],
    [MID - e * EDGE, PEG.end + nearer(EDGE, PEG.end)],
    [MID + e * EDGE, PEG.end + nearer(EDGE, PEG.end)],
    [MID + e, PEG.end],
    [MID + e * EDGE, PEG.end + 17],
    [MID - e * EDGE, PEG.end + 17],
  ]);
  c.fillStyle = css(
    lit(ROOTS.slate, ROOTS.slateLit, ROOTS.slateDeep, 0.65, MID, PEG.end),
  );
  c.fill();
  ink(c, 2.4, 0.8);
  for (let i = 0; i < COURSES.length - 1; i++) {
    const y0 = COURSES[i],
      y1 = COURSES[i + 1];
    const gilt = i === GILT;
    for (const [f, face] of FACES.entries()) {
      const at = (v: number, y: number): Point => [
        MID + v * half(y),
        y + nearer(v, y),
      ];
      const pts = [
        at(face.from, y0),
        at(face.to, y0),
        at(face.to, y1),
        at(face.from, y1),
      ];
      trace(c, pts);
      const box = {
        x: MID - PEG.wide,
        y: y0 - 40,
        w: PEG.wide * 2,
        h: y1 - y0 + 50,
      };
      grain(c, box, 2, (x, y) => {
        const pits = fbm(x / 15, y / 15, 61 + f, 4) - 0.5;
        const stain = fbm(x / 46, y / 170, 67, 3) - 0.5;
        const k = near1(
          face.k + pits * 0.55 + stain * 0.7 + (y / PEG.end - 0.5) * 0.5,
        );
        return solid(
          gilt
            ? lit(ROOTS.gold, ROOTS.amberLit, ROOTS.rust, k, x, y)
            : lit(ROOTS.slate, ROOTS.slateLit, ROOTS.slateDeep, k, x, y),
        );
      });
      trace(c, pts);
      ink(c, 2.4, 0.8);
      // An upright joint in its front face, shifted course by course.
      if (!gilt && f === 1 && i < COURSES.length - 2) {
        const v = i % 2 ? 0.14 : -0.17;
        c.beginPath();
        c.moveTo(...at(v, y0));
        c.lineTo(...at(v, y1));
        ink(c, 1.7, 0.6);
      }
      // The gilt is inlaid with marks, never letters.
      if (gilt)
        for (const k of f === 1
          ? [-0.3, 0, 0.3]
          : [(face.from + face.to) / 2]) {
          const [x, y] = at(k, (y0 + y1) / 2);
          trace(c, [
            [x, y - 9],
            [x + 7, y],
            [x, y + 9],
            [x - 7, y],
          ]);
          c.fillStyle = css(ROOTS.slateDeep, 0.9);
          c.fill();
        }
    }
  }
}

/**
 * The root that holds it: out of the roof on the right, twice round the
 * stone, and away to the floor on the left. `stone` is painted between what
 * goes behind it and what crosses its front.
 */
export function held(c: Ctx, stone: () => void) {
  const look: RootLook = { from: 54, to: 40, seed: 301, moss: 0.35 };
  const WIND = { from: 66, pitch: 178, rounds: 1.9 };
  const points: Point[] = [
    [MID + 452, -70],
    [MID + 352, 6],
  ];
  const ahead: boolean[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * WIND.rounds * Math.PI * 2;
    const y = WIND.from + (WIND.pitch * a) / (Math.PI * 2);
    // From the right edge across the front to the left, then behind.
    points.push([
      MID + Math.cos(a) * (half(y) + look.from / 2 + 5),
      y - Math.sin(a) * 7 * (1 - y / HALL.eye / 1.6),
    ]);
    ahead.push(Math.sin(a) >= 0);
  }
  const foot = wallFoot(MID + 196) + 12;
  points.push([MID + 124, 474], [MID + 172, 556], [MID + 196, foot]);
  const spine = spineOf(points, look);
  const whole: Limb = { spine, look };
  drawPlanted(c, [whole], look, [
    { x: MID + 196, y: foot, thick: look.to, way: 1 },
  ]);
  stone();
  // The winds that cross the front, painted again over the stone: from one
  // side of it to the other, where the root stands clear of it.
  const inFront = spine.map(({ part }) => ahead[Math.ceil(part) - 2] ?? false);
  spine.forEach((s, i) => {
    // Its shade on the stone, on the side away from the light.
    if (inFront[i] && Math.abs(s.x - MID) < half(s.y) - 32)
      bloom(c, s.x, s.y - 20, 30, 24, ROOTS.slateDeep, 0.07);
  });
  let from = -1;
  inFront.forEach((front, i) => {
    if (front && from < 0) from = i;
    if (!front && from >= 0) {
      drawAgain(c, whole, from, i);
      from = -1;
    }
  });
}

/** Two more come down beside it, from the roof to the floor. */
export function beside(c: Ctx) {
  for (const [x0, x1, thick, seed] of [
    [-340, -430, 44, 311],
    [386, 436, 50, 312],
  ] as const) {
    const top = wallTop(MID + x0) - 30,
      foot = wallFoot(MID + x1) + 10;
    plantedRoot(
      c,
      [
        [MID + x0, top],
        [MID + x0 * 0.98, top + (foot - top) * 0.3],
        [MID + x1 * 0.93, top + (foot - top) * 0.66],
        [MID + x1, foot],
      ],
      { from: thick, to: thick, flare: [0.4, 0.4], seed, moss: 0.3, far: 0.1 },
      { roof: true, floor: true },
    );
  }
}
