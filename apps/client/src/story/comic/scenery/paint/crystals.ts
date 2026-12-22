/**
 * The Vale's amber crystals at comic size: a cluster breaking out of rock,
 * in the Crystal Hollow (hollow.ts) and small on the mesas (vale-land.ts).
 */
import {
  css,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";

/** Rock with the day shut out: the Vale's red, sunk toward violet. */
export const CAVE_DARK: RGB = [46, 27, 40];
export const CAVE_DIM: RGB = [112, 66, 58];

/**
 * A cluster of amber crystals growing out of (x, y), its tallest `s` high:
 * six-sided prisms fanning out, each with a lit, a clear and a dark face,
 * a pale edge and its cut tip. `air` is what lies between it and the eye (a
 * cave's dark, the day's haze), `dim` how much of it, 0 to 1.
 */
export function crystalCluster(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  dim = 0,
  air: RGB = CAVE_DARK,
) {
  const r = rng(seed * 31 + 7);
  const n = 6 + Math.floor(r() * 3);
  const shards = Array.from({ length: n }, (_, i) => {
    const out = (i / (n - 1) - 0.5) * 2;
    return {
      out,
      lean: out * 0.62 + (r() - 0.5) * 0.16,
      len: s * (1 - Math.abs(out) * 0.52) * (0.78 + r() * 0.3),
      half: s * (0.075 + r() * 0.045),
    };
  }).sort((a, b) => Math.abs(b.out) - Math.abs(a.out));
  const fade = (col: RGB) => mix(col, air, dim);
  for (const { out, lean, len, half } of shards) {
    c.save();
    c.translate(x + out * s * 0.3, y);
    c.rotate(lean);
    const cut = len - half * 1.9;
    const faces: [number, number, RGB][] = [
      [-1, -0.38, [255, 232, 158]],
      [-0.38, 0.45, [250, 188, 82]],
      [0.45, 1, [184, 102, 38]],
    ];
    for (const [a, b, col] of faces) {
      const face: [number, number][] = [
        [a * half, half * 0.2],
        [a * half * 1.08, -cut],
        [half * 0.12, -len],
        [b * half * 1.08, -cut],
        [b * half, half * 0.2],
      ];
      trace(c, face);
      const g = c.createLinearGradient(0, 0, 0, -len);
      // Clear at the tip, dark where it grows out of the rock.
      g.addColorStop(0, css(fade(tone(col, -0.5))));
      g.addColorStop(0.35, css(fade(col)));
      g.addColorStop(1, css(fade(tone(col, 0.35))));
      c.fillStyle = g;
      c.fill();
    }
    // A flaw inside and the light along the front edge.
    c.beginPath();
    c.moveTo(-half * 0.1, -cut * 0.35);
    c.lineTo(half * 0.24, -cut * 0.62);
    c.lineWidth = pen(Math.max(Math.min(1.4, s * 0.02), half * 0.12));
    c.strokeStyle = css(fade([255, 240, 200]), 0.6);
    c.stroke();
    c.beginPath();
    c.moveTo(-half * 0.38, -half * 0.4);
    c.lineTo(-half * 0.41, -cut);
    c.stroke();
    trace(c, [
      [-half, half * 0.2],
      [-half * 1.08, -cut],
      [half * 0.12, -len],
      [half * 1.08, -cut],
      [half, half * 0.2],
    ]);
    ink(c, Math.min(2.2, s * 0.03), 0.8);
    c.restore();
  }
}

/** The cave's rock heaped round a cluster's root (see crystalCluster). */
export function crystalRubble(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  const r = rng(seed * 47 + 11);
  // The rock it broke out of, over every cut foot: a few big lumps, then
  // the small ones that rolled off them.
  for (const [out, size] of [
    [-0.44, 0.13],
    [0.45, 0.12],
    [-0.2, 0.15],
    [0.24, 0.16],
    [0.02, 0.13],
  ])
    rubble(
      c,
      x + (out + (r() - 0.5) * 0.04) * s,
      y + s * (0.05 + r() * 0.02),
      s * size * (1.08 + r() * 0.26),
      seed * 9 + Math.round(out * 50),
    );
  for (let i = 0; i < 7; i++)
    rubble(
      c,
      x + (r() - 0.5) * s * 1.35,
      y + s * (0.1 + r() * 0.06),
      s * (0.02 + r() * 0.035),
      seed * 9 + 70 + i,
    );
}

/** A lump of rock or earth, its top lit; of the cave's own, if not told. */
export function rubble(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  col = {
    lit: tone(mix(CAVE_DIM, VALE.rockLit, 0.45), 0.1),
    shade: CAVE_DARK,
  },
) {
  const r = rng(seed);
  const pts: [number, number][] = [];
  // Turned, its corners unevenly apart: set at the same eight angles, two of
  // them line up on some stones and cut a side dead straight.
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 8; k++) {
    const a = turn + ((k + (r() - 0.5) * 0.5) / 8) * Math.PI * 2;
    const far = s * (0.8 + r() * 0.35);
    pts.push([x + Math.cos(a) * far, y + Math.sin(a) * far * 0.62]);
  }
  trace(c, pts);
  const g = c.createLinearGradient(0, y - s * 0.7, 0, y + s * 0.6);
  g.addColorStop(0, css(col.lit));
  g.addColorStop(1, css(col.shade));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.8, 0.7);
}
