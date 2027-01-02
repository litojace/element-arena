/**
 * The Sky Terrace seen from under it (chapter 6): dressed basalt on a cliff
 * of columns, its parapet, and the braziers on its piers, all dark. The
 * court's own shape (world-art/sky-terrace.ts), from the village's side.
 */
import { css, grain, hash01, ink, trace, type Ctx } from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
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
