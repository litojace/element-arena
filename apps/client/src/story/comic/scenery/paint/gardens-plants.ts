/**
 * What grows in Inkwell Gardens, by daylight colours: clipped hedges and
 * topiary cats with eyes in them, flowering trees, shrubs, grass, lilies,
 * beds of flowers, fallen petals. The moon is high on the left, so tops
 * and left sides are lit.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  inkCss,
  mix,
  pen,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { stoneBlock, type Pt } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import type { Lamp } from "./night";

const solid = (col: RGB): [number, number, number, number] => [...col, 255];

/** Small leaves over the current path, in clumps, `light(x, y)` 0 to 1. */
export function leafage(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  seed: number,
  size: number,
  light: (x: number, y: number) => number,
  pal: { deep: RGB; mid: RGB; lit: RGB } = HEDGE,
) {
  grain(c, box, size > 5 ? 1.5 : 1, (x, y) => {
    const clump = fbm(x / size, y / (size * 0.8), seed, 3) - 0.5;
    const leaf =
      valueNoise(x / (size * 0.32), y / (size * 0.28), seed + 5) - 0.5;
    const l = clamp01(light(x, y) + clump * 0.7 + leaf * 0.3);
    return solid(
      l < 0.45
        ? mix(pal.deep, pal.mid, l / 0.45)
        : mix(pal.mid, pal.lit, (l - 0.45) / 0.55),
    );
  });
}

const HEDGE = {
  deep: GARDEN.hedgeDeep,
  mid: GARDEN.hedge,
  lit: GARDEN.hedgeLit,
};

/** Leaf tips past a clipped edge, so it isn't a ruled line. */
export function leafEdge(
  c: Ctx,
  a: Pt,
  b: Pt,
  size: number,
  seed: number,
  col: RGB,
) {
  const r = rng(seed);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(L / (size * 0.8)));
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([
      a[0] + (b[0] - a[0]) * t + (r() - 0.5) * size * 0.4,
      a[1] + (b[1] - a[1]) * t + (r() - 0.4) * size * 0.35,
      size * (0.4 + r() * 0.25),
    ]);
  }
  c.fillStyle = inkCss(0.5);
  for (const [x, y, s] of pts) {
    c.beginPath();
    c.arc(x, y, s + pen(1.4) * 0.5, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, s] of pts) {
    c.fillStyle = css(tone(col, (r() - 0.4) * 0.25));
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
  }
}

/** A pair of cat's eyes looking out of the leaves: they show in any dark. */
export function catEyes(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  tilt = 0,
): Lamp {
  blob(c, x, y, s * 3.6, s * 2.2, GARDEN.hedgeDeep, 0.9);
  const eye = (g: Ctx, side: number, draw: () => void) => {
    g.save();
    g.translate(x + side * s * 1.15, y);
    g.rotate(tilt - side * 0.16);
    g.beginPath();
    g.ellipse(0, 0, s * 0.8, s * 0.55, 0, 0, Math.PI * 2);
    draw();
    g.restore();
  };
  return {
    x,
    y,
    reach: 0,
    power: 0,
    halo: 0,
    shine: (g) => {
      for (const side of [-1, 1])
        eye(g, side, () => {
          g.fillStyle = css(GARDEN.eyes);
          g.fill();
          g.beginPath();
          g.ellipse(0, 0, s * 0.17, s * 0.46, 0, 0, Math.PI * 2);
          g.fillStyle = inkCss(1);
          g.fill();
        });
    },
  };
}

/** A sitting topiary cat on a stone plinth, `h` tall; `flip` turns its tail. */
export function topiaryCat(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  flip: 1 | -1 = 1,
) {
  const s = h / 100;
  stoneBlock(
    c,
    [
      [x - 26 * s, y - 12 * s],
      [x + 26 * s, y - 12 * s],
      [x + 30 * s, y],
      [x - 30 * s, y],
    ],
    seed,
    0.05,
    0.12,
    h > 90 ? 2 : 1.4,
  );
  const mass = (discs: readonly (readonly [number, number, number])[]) => {
    const shape = (grow: number) => {
      c.beginPath();
      for (const [dx, dy, r] of discs) {
        c.moveTo(x + flip * dx * s + r * s + grow, y - dy * s);
        c.arc(x + flip * dx * s, y - dy * s, r * s + grow, 0, Math.PI * 2);
      }
    };
    shape(pen(h > 90 ? 2.2 : 1.5) * 0.6);
    c.fillStyle = inkCss(0.65);
    c.fill();
    shape(0);
    c.fillStyle = css(GARDEN.hedge);
    c.fill();
    shape(0);
    const xs = discs.map((d) => x + flip * d[0] * s),
      ys = discs.map((d) => y - d[1] * s),
      R = Math.max(...discs.map((d) => d[2])) * s;
    const box = {
      x: Math.min(...xs) - R,
      y: Math.min(...ys) - R,
      w: Math.max(...xs) - Math.min(...xs) + R * 2,
      h: Math.max(...ys) - Math.min(...ys) + R * 2,
    };
    leafage(c, box, seed + 3, Math.max(3, h * 0.05), (px, py) => {
      const u = (px - box.x) / box.w,
        v = (py - box.y) / box.h;
      return 0.86 - u * 0.4 - v * 0.42;
    });
  };
  // The tail curls up behind, then the haunches, then the head and ears.
  const tail: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12,
      a = -0.4 + t * 3.4;
    tail.push([30 + Math.cos(a) * 9 * t + t * 5, 20 + t * 38, 6.4 - t * 2]);
  }
  mass(tail);
  const body: [number, number, number][] = [
    [0, 30, 21],
    [-3, 44, 17],
    [9, 24, 15],
    [-11, 22, 12],
  ];
  mass(body);
  const ear = (ex: number) => {
    const p: Pt[] = [
      [x + flip * (ex - 7) * s, y - 76 * s],
      [x + flip * ex * s, y - 98 * s],
      [x + flip * (ex + 7) * s, y - 76 * s],
    ];
    trace(c, p);
    c.fillStyle = css(GARDEN.hedge);
    c.fill();
    trace(c, p);
    leafage(
      c,
      { x: x - 30 * s, y: y - 99 * s, w: 60 * s, h: 26 * s },
      seed + 9,
      Math.max(3, h * 0.045),
      (px) => 0.75 - ((px - x) / (60 * s)) * 0.6,
    );
    trace(c, p);
    ink(c, h > 90 ? 2 : 1.4, 0.65);
  };
  ear(-14);
  ear(8);
  mass([
    [-3, 68, 17],
    [-12, 65, 10],
    [6, 65, 10],
  ]);
}

/** The colours of a tree's crown. */
export type Crown = { deep: RGB; mid: RGB; lit: RGB };

export const CHERRY: Crown = {
  deep: GARDEN.blossomDeep,
  mid: GARDEN.blossom,
  lit: GARDEN.blossomLit,
};

export const MAPLE: Crown = {
  deep: GARDEN.mapleDeep,
  mid: GARDEN.maple,
  lit: GARDEN.mapleLit,
};

export const EVERGREEN: Crown = HEDGE;

/**
 * A garden tree with a leaning trunk and its crown in flat clouds of leaf,
 * as a gardener has pruned it: each cloud lit on top, deep underneath.
 */
export function cloudTree(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  crown: Crown,
  lean: 1 | -1 = 1,
) {
  const r = rng(seed * 13 + 5);
  // Clouds: [dx, up, half width], of h; the trunk reaches each.
  const clouds = (
    [
      [-0.3, 0.52, 0.2],
      [0.3, 0.58, 0.21],
      [-0.12, 0.7, 0.24],
      [0.17, 0.8, 0.22],
      [-0.02, 0.92, 0.18],
    ] as const
  ).map(([dx, up, w]) => ({
    x: x + (dx * lean + (r() - 0.5) * 0.06) * h,
    y: y - (up + (r() - 0.5) * 0.04) * h,
    w: w * h * (0.9 + r() * 0.25),
  }));
  const knee: Pt = [x + lean * h * 0.05, y - h * 0.3];
  const limb = (a: Pt, b: Pt, w0: number, w1: number) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy) || 1,
      nx = -dy / L,
      ny = dx / L;
    const pts: Pt[] = [
      [a[0] + nx * w0, a[1] + ny * w0],
      [b[0] + nx * w1, b[1] + ny * w1],
      [b[0] - nx * w1, b[1] - ny * w1],
      [a[0] - nx * w0, a[1] - ny * w0],
    ];
    const g = c.createLinearGradient(a[0] - w0, 0, a[0] + w0, 0);
    g.addColorStop(0, css(GARDEN.barkLit));
    g.addColorStop(1, css(GARDEN.bark));
    trace(c, pts);
    c.fillStyle = g;
    c.fill();
    trace(c, pts);
    ink(c, 1.6, 0.6);
  };
  for (const cl of clouds)
    limb(knee, [cl.x, cl.y + cl.w * 0.1], h * 0.024, h * 0.01);
  limb([x, y + 2], knee, h * 0.04, h * 0.028);
  clouds.forEach((cl, i) => {
    const discs: [number, number, number][] = [];
    const n = 9;
    for (let k = 0; k < n; k++) {
      const t = (k / (n - 1)) * 2 - 1;
      const arch = Math.sqrt(1 - t * t * 0.86);
      discs.push([
        cl.x + t * cl.w,
        cl.y - arch * cl.w * 0.2 + (r() - 0.5) * cl.w * 0.06,
        cl.w * (0.17 + arch * 0.14),
      ]);
      discs.push([cl.x + t * cl.w * 0.8, cl.y, cl.w * 0.2]);
    }
    const shape = (grow: number) => {
      c.beginPath();
      for (const [dx, dy, dr] of discs) {
        c.moveTo(dx + dr + grow, dy);
        c.arc(dx, dy, dr + grow, 0, Math.PI * 2);
      }
    };
    shape(pen(h > 200 ? 2 : 1.4) * 0.5);
    c.fillStyle = inkCss(0.55);
    c.fill();
    shape(0);
    c.fillStyle = css(crown.mid);
    c.fill();
    shape(0);
    const top = cl.y - cl.w * 0.55,
      tall = cl.w * 0.8;
    leafage(
      c,
      { x: cl.x - cl.w * 1.4, y: top, w: cl.w * 2.8, h: tall },
      seed + i * 7,
      Math.max(4, h * 0.022),
      (px, py) =>
        0.95 - ((py - top) / tall) * 0.85 - ((px - cl.x) / cl.w) * 0.14,
      crown,
    );
  });
}

/** Two-petal flecks under a flowering tree, or drifting on water. */
export function petals(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  n: number,
  seed: number,
  size = 3,
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r());
    c.fillStyle = css(r() < 0.5 ? GARDEN.blossom : GARDEN.blossomLit, 0.9);
    c.beginPath();
    c.ellipse(
      x + Math.cos(a) * d * rx,
      y + Math.sin(a) * d * ry,
      size * (0.6 + r() * 0.6),
      size * 0.42,
      r() * 3,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
}

/** Tufts of grass and fern at points, their tips catching the moon. */
export function tuft(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed);
  const n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const lean = (i / (n - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.3,
      len = s * (0.65 + r() * 0.5) * (1 - Math.abs(lean) * 0.25);
    const tx = x + Math.sin(lean) * len,
      ty = y - Math.cos(lean) * len,
      foot = Math.max(0.8, s * 0.07);
    c.beginPath();
    c.moveTo(x - foot, y);
    c.quadraticCurveTo(x + (tx - x) * 0.3 - foot, y - len * 0.6, tx, ty);
    c.quadraticCurveTo(x + (tx - x) * 0.3 + foot, y - len * 0.6, x + foot, y);
    c.closePath();
    c.fillStyle = css(
      mix(GARDEN.grassDeep, GARDEN.grassLit, 0.25 + r() * 0.75),
    );
    c.fill();
  }
}

/** A low clipped or wild shrub, a mound of leaf, `s` half its width. */
export function shrub(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  crown: Crown = EVERGREEN,
) {
  const r = rng(seed);
  const discs: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const t = (i / 8) * 2 - 1,
      arch = Math.sqrt(1 - t * t * 0.9);
    discs.push([
      x + t * s * 0.82,
      y - s * 0.16 - arch * s * 0.36 * (0.85 + r() * 0.3),
      s * (0.2 + arch * 0.14),
    ]);
  }
  const shape = (grow: number) => {
    c.beginPath();
    c.rect(x - s * 0.84, y - s * 0.3, s * 1.68, s * 0.3);
    for (const [dx, dy, dr] of discs) {
      c.moveTo(dx + dr + grow, dy);
      c.arc(dx, dy, dr + grow, 0, Math.PI * 2);
    }
  };
  c.save();
  c.beginPath();
  c.rect(x - s * 1.4, y - s * 1.4, s * 2.8, s * 1.42);
  c.clip();
  shape(pen(s > 40 ? 2 : 1.4) * 0.55);
  c.fillStyle = inkCss(0.55);
  c.fill();
  shape(0);
  c.fillStyle = css(crown.mid);
  c.fill();
  shape(0);
  leafage(
    c,
    { x: x - s * 1.2, y: y - s * 0.95, w: s * 2.4, h: s },
    seed + 3,
    Math.max(3.5, s * 0.13),
    (px, py) => 0.12 + ((y - py) / s) * 0.95 - ((px - x) / s) * 0.16,
    crown,
  );
  c.restore();
}

/** Lily pads lying flat on water, a lotus open on a few. */
export function lilies(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  n: number,
  seed: number,
  s = 24,
) {
  const r = rng(seed);
  const pads = Array.from({ length: n }, () => {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r());
    return {
      px: x + Math.cos(a) * d * rx,
      py: y + Math.sin(a) * d * ry,
      k: r(),
    };
  }).sort((a, b) => a.py - b.py);
  for (const { px, py, k } of pads) {
    const w = s * (0.65 + k * 0.6),
      notch = k * 6;
    const pad = () => {
      c.beginPath();
      c.moveTo(px, py);
      c.ellipse(px, py, w, w * 0.3, 0, notch, notch + Math.PI * 1.86);
      c.closePath();
    };
    blob(c, px + 4, py + 4, w * 1.15, w * 0.4, GARDEN.waterDeep, 0.6);
    pad();
    const g = c.createLinearGradient(px - w, py, px + w, py);
    g.addColorStop(0, css(GARDEN.lilyLit));
    g.addColorStop(1, css(GARDEN.lily));
    c.fillStyle = g;
    c.fill();
    pad();
    ink(c, s > 16 ? 1.5 : 1, 0.55);
    if (k > 0.72) lotus(c, px, py - w * 0.1, w * 0.42);
  }
}

function lotus(c: Ctx, x: number, y: number, s: number) {
  for (const [lean, up, col] of [
    [-0.95, 0.75, GARDEN.blossom],
    [0.95, 0.75, GARDEN.blossom],
    [-0.5, 1.15, GARDEN.lotus],
    [0.5, 1.15, GARDEN.lotus],
    [0, 1.35, GARDEN.blossomLit],
  ] as const) {
    const tx = x + lean * s,
      ty = y - up * s;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * s * 0.9 - s * 0.38, y - up * s * 0.5, tx, ty);
    c.quadraticCurveTo(x + lean * s * 0.4 + s * 0.38, y - up * s * 0.4, x, y);
    c.closePath();
    c.fillStyle = css(col);
    c.fill();
    ink(c, 1.1, 0.5);
  }
}
