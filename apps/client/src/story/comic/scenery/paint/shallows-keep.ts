/**
 * The top of the idol, underfoot (chapter 2, panel 16): the roof of the
 * castle on the carved king's back, its keep (world-art/crab-idol.ts), with
 * the battlements round it. We stand on it, looking over the far parapet to
 * the sea.
 *
 * Read before it was drawn (CLAUDE.md, "Comics"), in the units of
 * shallows-paving.ts: the eye is 60 over the roof, on the horizon. The roof
 * is a square of slabs `2 * HALF` wide, from the frame's foot back to `BACK`
 * (24 % up). From the back to the front: the far parapet, the two at the
 * sides from their far ends toward us, then the cast at 13 %. Every parapet
 * ends under the horizon, so the sea and the far shore show whole over it.
 *
 * The moon is ahead of us, low and left of the middle: the faces turned to
 * us lie in shade, their tops catch the light, and it comes in through the
 * gaps and lies on the slabs, toward us and to the right.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  ink,
  mix,
  pen,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { onLayer, outOfFocus } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import {
  floor,
  floorShape,
  nosing,
  project,
  riser,
  sideFace,
  type Floor,
} from "./shallows-paving";
import { masonry } from "./shallows-steps";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

type Pt = readonly [number, number];

/** Half the roof's width, how far back it goes, how near us it comes. */
const HALF = 270,
  BACK = 500,
  NEAR = 220;
/** The parapet: its gaps' sills, its teeth's tops, how thick it is. */
const SILL = 19,
  TOOTH = 45,
  THICK = 22;

/** The roof's slabs. */
const ROOF: Floor = {
  x0: -HALF,
  x1: HALF,
  near: NEAR,
  far: BACK,
  h: 0,
  seed: 574,
  light: 0.2,
  wet: 0.35,
  sky: SHALLOWS.nightLow,
  slab: [62, 56],
};

/** A tooth of a parapet, from one end to the other along it, and its top. */
interface Tooth {
  from: number;
  to: number;
  top: number;
}
/** Four on the far side, as the carving's keep has them, one broken off. */
const FAR_TEETH: Tooth[] = [
  { from: -270, to: -186, top: TOOTH },
  { from: -112, to: -34, top: TOOTH },
  { from: 40, to: 118, top: TOOTH },
  { from: 190, to: 270, top: 29 },
];
/** Those along each side, by how far off they are (from the far one on). */
const SIDE_TEETH: Tooth[] = [
  { from: 430, to: BACK, top: TOOTH },
  { from: 300, to: 366, top: TOOTH },
];

/** A stone's top face, level, seen from a little above. */
function top(c: Ctx, x0: number, x1: number, far: number, at: Tooth | "sill") {
  const sill = at === "sill";
  floor(c, {
    ...ROOF,
    x0,
    x1,
    near: sill ? BACK : at.from,
    far: sill ? far : at.to,
    h: sill ? SILL : at.top,
    light: 0.5,
    wet: 0,
    slab: [400, 400],
  });
}

/** A tooth broken off part way up, lowest at its free end. */
function brokenFace(c: Ctx, { from, to, top: h }: Tooth) {
  const rough = [0, 1, 0.5, 4, 5, 10, 9.5, 14];
  const last = rough.length - 1;
  const pts = rough.map((up, i) =>
    project(from + ((to - from) * i) / last, h + up, BACK),
  );
  const face = [...pts, project(to, SILL, BACK), project(from, SILL, BACK)];
  masonry(c, face, { seed: 587, block: 132, light: -0.02, wet: 0.1 });
  // The break is clean stone, paler than the weathered face.
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + 2) : c.moveTo(x, y + 2)));
  c.lineWidth = pen(8);
  c.strokeStyle = css(SHALLOWS.ruinLit, 0.75);
  c.stroke();
}

/** A corner knocked off a tooth at (x, y): `side` is where its stone is. */
function chipped(c: Ctx, [x, y]: Pt, side: number, seed: number) {
  const across = 12 + hash01(seed, 1) * 20,
    down = 9 + hash01(seed, 2) * 15;
  trace(c, [
    [x - side, y - 1],
    [x + side * across, y - 1],
    [x + side * across * 0.62, y + down * 0.5],
    [x + side * across * 0.24, y + down * 0.62],
    [x - side, y + down],
  ]);
  c.fillStyle = css(tone(SHALLOWS.ruinLit, -0.08));
  c.fill();
  ink(c, 1.6, 0.6);
}

/** A crack running down from the edge at (x, y), wandering off to one side. */
function crack(c: Ctx, [x, y]: Pt, seed: number) {
  const way = hash01(seed, 0) < 0.5 ? -1 : 1;
  c.beginPath();
  c.moveTo(x, y);
  let across = x;
  for (let i = 1; i <= 4; i++) {
    across += way * (hash01(seed, i) * 11 - 3);
    c.lineTo(across, y + i * 10);
  }
  ink(c, 2, 0.6);
}

/** Moss along the foot of the walls, where the rain stands. */
function mossAtTheFoot(c: Ctx) {
  const [left, foot] = project(-HALF, 0, BACK),
    [right] = project(HALF, 0, BACK);
  texture(c, left, foot - 16, right - left, 16, 1, (x, y) => {
    const up = (y - foot) / 15;
    const n =
      fbm(x / 60, 0.5, 630, 3) + (fbm(x / 7, y / 5, 631, 2) - 0.5) * 0.5;
    const a = clamp01((n - 0.46 + up * 0.22) * 6);
    return [
      ...mix(SHALLOWS.moss, SHALLOWS.weed, fbm(x / 12, y / 8, 632, 2) * 0.6),
      a * 215,
    ] as [number, number, number, number];
  });
}

/** The far parapet: its wall, then each tooth, the side the moon is on lit. */
function farParapet(c: Ctx) {
  const z = BACK,
    back = BACK + THICK;
  top(c, -HALF, HALF, back, "sill");
  riser(c, {
    x0: -HALF,
    x1: HALF,
    z,
    h0: 0,
    h1: SILL,
    seed: 577,
    light: -0.06,
    wet: 0.3,
  });
  nosing(c, { x0: -HALF, x1: HALF, z, h: SILL }, SHALLOWS.ruinLit, 0.8);
  for (const [i, tooth] of FAR_TEETH.entries()) {
    // Off to one side of us we see the end of it that looks our way.
    const end = tooth.from > 0 ? tooth.from : tooth.to;
    if (Math.abs(end) < HALF)
      sideFace(c, {
        x: end,
        near: z,
        far: back,
        h0: SILL,
        h1: tooth.top,
        seed: 580 + i,
        light: end > 0 ? 0.3 : -0.2,
      });
    if (tooth.top < TOOTH) {
      brokenFace(c, tooth);
      continue;
    }
    top(c, tooth.from, tooth.to, 0, { from: z, to: back, top: tooth.top });
    riser(c, {
      x0: tooth.from,
      x1: tooth.to,
      z,
      h0: SILL,
      h1: tooth.top,
      seed: 584 + i,
      light: -0.02,
      wet: 0.1,
    });
    nosing(
      c,
      { x0: tooth.from, x1: tooth.to, z, h: tooth.top },
      SHALLOWS.ruinLit,
      0.9,
    );
    chipped(c, project(tooth.from, TOOTH, z), 1, 610 + i * 2);
    chipped(c, project(tooth.to, TOOTH, z), -1, 611 + i * 2);
  }
  for (const [X, h, seed] of [
    [-226, TOOTH, 620],
    [66, TOOTH, 621],
    [-60, SILL, 622],
    [150, SILL, 623],
  ] as const)
    crack(c, project(X, h, z), seed);
}

/** The parapet along one side: we see its inner face, and over its top. */
function sideParapet(c: Ctx, side: -1 | 1) {
  const x = side * HALF,
    out = side * (HALF + THICK);
  const [x0, x1] = side < 0 ? [out, x] : [x, out];
  // The right one looks to the moon.
  const light = side > 0 ? 0.26 : -0.14;
  const face = { x, light, moss: 0.45 };
  top(c, x0, x1, 0, { from: NEAR, to: BACK, top: SILL });
  sideFace(c, {
    ...face,
    near: NEAR,
    far: BACK,
    h0: 0,
    h1: SILL,
    seed: 590 + side,
  });
  for (const [i, tooth] of SIDE_TEETH.entries()) {
    const seed = 594 + i * 3 + side;
    top(c, x0, x1, 0, tooth);
    sideFace(c, {
      ...face,
      near: tooth.from,
      far: tooth.to,
      h0: SILL,
      h1: tooth.top,
      seed,
    });
    // The end of it toward us.
    riser(c, {
      x0,
      x1,
      z: tooth.from,
      h0: SILL,
      h1: tooth.top,
      seed: seed + 9,
      light: -0.06,
      wet: 0,
    });
    chipped(c, project(x, tooth.top, tooth.from), side, seed + 20);
    crack(c, project(x, tooth.top, (tooth.from + tooth.to) / 2), seed + 30);
  }
}

/** Where it lies. */
const BLOCK = { x0: 196, x1: 226, h: 15, z: 452, far: 474 } as const;
/** A piece of the broken tooth, down on the slabs under it. */
function fallenBlock(c: Ctx) {
  const { z, far } = BLOCK;
  const { x0, x1, h } = BLOCK;
  castShade(
    c,
    (g) => {
      trace(g, [
        project(x0 - 2, 0, far),
        project(x1 + 4, 0, far),
        project(x1 + 5, 0, z - 6),
        project(x0 - 1, 0, z - 6),
      ]);
      g.fill();
    },
    6,
  );
  sideFace(c, { x: x0, near: z, far, h0: 0, h1: h, seed: 601, light: 0.28 });
  top(c, x0, x1, 0, { from: z, to: far, top: h });
  riser(c, { x0, x1, z, h0: 0, h1: h, seed: 602, light: -0.04, wet: 0.1 });
  chipped(c, project(x1, h, z), -1, 624);
}

/** Where the moon stands, in the same units, a long way off. */
const moonAt = ([x, y]: Pt) => {
  const far = 1500;
  return { x: x - W / 2, up: HY - y, z: far };
};

/**
 * The moonlight on the slabs: all of the roof but what the parapets keep
 * from it. A point's shade lies on the line from the moon through it.
 */
export function moonOnTheFloor(c: Ctx, moon: Pt, col: RGB) {
  const from = moonAt(moon);
  /** Where the shade of the point (X, h, Z) falls on the roof. */
  const shadeOf = (X: number, h: number, Z: number) => {
    const t = h / from.up;
    return project(X - from.x * t, 0, Math.max(120, Z - from.z * t));
  };
  onLayer(c, (l) => {
    trace(l, floorShape(ROOF));
    l.clip();
    // Brightest by the wall, thinner toward us.
    const g = l.createLinearGradient(0, HY + 180, 0, H);
    g.addColorStop(0, css(col, 0.5));
    g.addColorStop(1, css(col, 0.3));
    l.fillStyle = g;
    l.fillRect(0, HY, W, H - HY);
    l.globalCompositeOperation = "destination-out";
    outOfFocus(l, 3, (d) => {
      d.fillStyle = "#000";
      /** The shade of a wall from (X, Z) to (X, Z), its top at `h`. */
      const shade = (a: Pt, b: Pt, h: number) => {
        trace(d, [
          project(a[0], 0, a[1]),
          shadeOf(a[0], h, a[1]),
          shadeOf(b[0], h, b[1]),
          project(b[0], 0, b[1]),
        ]);
        d.fill();
      };
      // As thick as they are, so no light gets under their inner faces.
      const far = BACK + THICK;
      shade([-HALF - THICK, far], [HALF + THICK, far], SILL);
      shade([-HALF, BACK], [HALF, BACK], SILL);
      for (const { from: a, to: b, top: h } of FAR_TEETH)
        shade([a, BACK], [b, BACK], h);
      // The left side stands between the moon and us; the right one doesn't.
      shade([-HALF, NEAR], [-HALF, far], SILL);
      for (const { from: a, to: b, top: h } of SIDE_TEETH)
        shade([-HALF, a], [-HALF, b], h);
      shade([BLOCK.x0, BLOCK.far], [BLOCK.x1, BLOCK.far], BLOCK.h);
      shade([BLOCK.x1, BLOCK.z], [BLOCK.x1, BLOCK.far], BLOCK.h);
    });
  });
}

/** The slabs underfoot. */
export const keepFloor = (c: Ctx) => floor(c, ROOF);

/** What stands on them: the battlements, and the block fallen off one. */
export function keepWalls(c: Ctx) {
  farParapet(c);
  mossAtTheFoot(c);
  for (const side of [-1, 1] as const) sideParapet(c, side);
  fallenBlock(c);
}
