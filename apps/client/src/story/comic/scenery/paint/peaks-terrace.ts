/**
 * The Sky Terrace seen from under it (chapter 6): dressed basalt on a cliff
 * of columns, its parapet, and the braziers on its piers, all dark. The
 * court's own shape (world-art/sky-terrace.ts), from the village's side.
 */
import { css, fbm, grain, hash01, ink, trace, type Ctx } from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { boulder, columnsAt, steps } from "./peaks-rock";
import { blocksAt, fadeAcross } from "./peaks-houses";

/** An iron brazier on its pier, its foot at (x, y), `h` tall. Cold. */
export function brazier(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.42;
  const line = Math.min(2.4, 1 + h / 90);
  const inked = (a: number) => ink(c, line, a * (1 - far));
  const pier = h * 0.6;
  c.beginPath();
  c.rect(x - w / 2, y - pier, w, pier);
  grain(
    c,
    { x: x - w / 2, y: y - pier, w, h: pier },
    Math.max(1.2, h / 200),
    (tx, ty) => [
      ...blocksAt(
        tx,
        ty,
        h * 0.13,
        seed,
        0.12 - ((tx - x) / w) * 0.6,
        light,
        far,
      ),
      255,
    ],
  );
  c.beginPath();
  c.rect(x - w / 2, y - pier, w, pier);
  inked(0.8);
  for (const [cy, k, t] of [
    [y, 1.24, 0.09],
    [y - pier + h * 0.03, 1.3, 0.08],
  ] as const) {
    c.beginPath();
    c.roundRect(x - (w * k) / 2, cy - h * t, w * k, h * t, h * 0.015);
    c.fillStyle = fadeAcross(
      c,
      x - (w * k) / 2,
      x + (w * k) / 2,
      PEAKS.stone,
      light,
      far,
    );
    c.fill();
    inked(0.75);
  }
  // Three legs and the bowl.
  const by = y - pier - h * 0.05,
    bw = w * 1.34;
  for (const e of [-0.7, 0, 0.7]) {
    c.beginPath();
    c.moveTo(x + e * w * 0.6, by + h * 0.01);
    c.lineTo(x + e * w * 0.36, by - h * 0.14);
    ink(c, Math.max(1.4, h * 0.028), 0.9 * (1 - far));
  }
  c.beginPath();
  c.moveTo(x - bw / 2, by - h * 0.26);
  c.quadraticCurveTo(x - bw * 0.36, by - h * 0.07, x, by - h * 0.07);
  c.quadraticCurveTo(x + bw * 0.36, by - h * 0.07, x + bw / 2, by - h * 0.26);
  c.closePath();
  c.fillStyle = fadeAcross(c, x - bw / 2, x + bw / 2, PEAKS.iron, light, far);
  c.fill();
  inked(0.85);
  c.beginPath();
  c.ellipse(x, by - h * 0.26, bw / 2, bw * 0.12, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.basaltDeep, 0.04, far));
  c.fill();
  inked(0.85);
  // Cold charcoal in it, heaped to the middle, back lumps first.
  for (const [u, up] of [
    [-0.3, 0.03],
    [0.06, 0.05],
    [0.36, 0.028],
    [-0.62, 0.006],
    [-0.14, 0.012],
    [0.24, 0.008],
    [0.64, 0.004],
  ])
    coal(
      c,
      x + u * bw * 0.4,
      by - h * (0.258 + up),
      bw * (0.082 + hash01(u * 50, seed) * 0.03),
      seed + u * 90,
      light,
      far,
    );
}

/** One lump of cold charcoal, `r` across its half: broken faces, ash on top. */
function coal(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  seed: number,
  light: PeaksLight,
  far: number,
) {
  const n = 7;
  const rim = Array.from({ length: n }, (_, i): [number, number] => {
    const a = ((i + hash01(i, seed) * 0.5) / n) * Math.PI * 2;
    const d = r * (0.84 + hash01(i, seed + 1) * 0.34);
    return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.78];
  });
  const crest: [number, number] = [x - r * 0.14, y - r * 0.2];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % n];
    const mx = (a[0] + b[0]) / 2 - x,
      my = (a[1] + b[1]) / 2 - y;
    const lit = -(mx * 0.7 + my) / r;
    trace(c, [a, b, crest]);
    c.fillStyle = css(
      aired(light, lit > 0.7 ? PEAKS.ash : PEAKS.basalt, lit * 0.3 - 0.4, far),
    );
    c.fill();
  });
  trace(c, rim);
  ink(c, Math.min(2, 0.8 + r / 14), 0.7 * (1 - far));
}

/** The shade a brazier `h` tall throws where it stands, away from the west. */
export function brazierShade(c: Ctx, x: number, y: number, h: number) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + h * 0.2, y, h * 0.44, h * 0.075, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.55,
    5,
  );
}

/** The whole Terrace on its cliff: the parapet's line at y, `w` wide. */
export function terraceFromBelow(
  c: Ctx,
  o: {
    x: number;
    y: number;
    w: number;
    cliff: number;
    seed: number;
    far: number;
  },
  light: PeaksLight,
) {
  const { x, y, w, cliff, seed, far } = o;
  const x0 = x - w / 2,
    wall = w * 0.05;
  // The cliff: tall columns standing straight. At its two ends the outer
  // ones have broken off, each lower than the next one in, on a slant.
  const base = y + wall + cliff;
  const broken = (e: -1 | 1) => {
    let px = x + e * w * 0.488;
    const pts: [number, number][] = [[px, y + wall]];
    for (const [i, down] of [0.26, 0.45, 0.76].entries()) {
      const at = y + wall + cliff * (down + hash01(i, seed + e) * 0.12);
      const out = w * (0.012 + hash01(i, seed + e + 5) * 0.016);
      pts.push([px + e * w * 0.002, at]);
      px += e * out;
      pts.push([px, at + out * (0.5 + hash01(i, seed + e + 9) * 0.9)]);
    }
    pts.push([px + e * w * 0.006, base]);
    return pts;
  };
  const face = () => trace(c, [...broken(1), ...broken(-1).reverse()]);
  face();
  grain(
    c,
    { x: x0 - w * 0.1, y: y + wall, w: w * 1.2, h: cliff },
    1.5,
    (tx, ty) => {
      return [
        ...columnsAt(
          tx,
          ty,
          { width: w * 0.042, seed, head: y + wall, foot: y + wall + cliff },
          light,
          far,
        ),
        255,
      ];
    },
  );
  face();
  ink(c, 1.8, 0.55 * (1 - far));
  // What fell from them lies at their feet.
  for (const e of [-1, 1])
    for (let i = 0; i < 6; i++)
      boulder(
        c,
        x + e * w * (0.5 + hash01(i, seed + e + 20) * 0.07),
        base + w * 0.004 * (1 + hash01(i, seed + 21) * 2),
        w * (0.009 + hash01(i, seed + e + 22) * 0.014),
        seed * 5 + i + e,
        light,
        far,
      );
  steps(
    c,
    {
      x,
      top: y + wall * 0.9,
      foot: base + 4,
      w0: w * 0.085,
      w1: w * 0.13,
      n: 15,
      seed: seed + 2,
      far,
    },
    light,
  );
  // The parapet, lipped, and its piers.
  c.beginPath();
  c.rect(x0, y, w, wall);
  grain(c, { x: x0, y, w, h: wall }, 1.4, (tx, ty) => [
    ...blocksAt(
      tx,
      ty,
      wall * 0.5,
      seed + 4,
      0.1 -
        ((tx - x0) / w) * 0.24 +
        (fbm(tx / 40, ty / 20, seed, 2) - 0.5) * 0.2,
      light,
      far,
    ),
    255,
  ]);
  c.beginPath();
  c.rect(x0, y, w, wall);
  ink(c, 2, 0.75 * (1 - far));
  c.beginPath();
  c.roundRect(x0 - w * 0.012, y - wall * 0.24, w * 1.024, wall * 0.34, 2);
  c.fillStyle = css(aired(light, PEAKS.ashLit, 0.12, far));
  c.fill();
  ink(c, 1.8, 0.7 * (1 - far));
  c.beginPath();
  c.roundRect(x0 - w * 0.012, y + wall * 0.92, w * 1.024, wall * 0.3, 2);
  c.fillStyle = css(aired(light, PEAKS.stone, -0.12, far));
  c.fill();
  ink(c, 1.8, 0.7 * (1 - far));
  for (const [u, k] of [
    [-0.48, 1],
    [-0.24, 0.9],
    [-0.062, 1.06],
    [0.062, 1.06],
    [0.24, 0.9],
    [0.48, 1],
  ] as const)
    brazier(
      c,
      x + u * w,
      y + wall * 0.95,
      w * 0.15 * k,
      seed + 30 + u * 10,
      light,
      far,
    );
}
