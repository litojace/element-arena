/**
 * Amber in the Roots' earth: old sap, clear and dark at its edges, with the
 * light caught inside it on the side away from where it came in. Half sunk:
 * the earth lies over its lower edge.
 */
import { ROOTS } from "./roots-palette";
import { reaches, toLight } from "./roots-light";
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  trace,
  type Ctx,
} from "./brush";

/** A lump `s` big at (x, y). */
export function amberLump(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  const r = rng(seed * 17 + 3);
  const turn = r() * Math.PI;
  const pts = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const d =
      s *
      (0.86 +
        (fbm(Math.cos(a) * 1.1 + 5, Math.sin(a) * 1.1 + 5, seed, 2) - 0.5) *
          0.55);
    return [
      x + Math.cos(a) * d * (1.1 + 0.14 * Math.cos(turn)),
      y + Math.sin(a) * d * 0.86,
    ] as const;
  });
  const to = toLight(x, y),
    near = reaches(x, y);
  // The socket it sits in.
  c.save();
  c.translate(x, y + s * 0.07);
  c.scale(1.07, 1.08);
  c.translate(-x, -y);
  trace(c, pts);
  c.fillStyle = css(ROOTS.earthDeep, 0.8);
  c.fill();
  c.restore();
  trace(c, pts);
  grain(
    c,
    { x: x - s * 1.8, y: y - s * 1.5, w: s * 3.6, h: s * 3 },
    1,
    (px, py) => {
      const u = (px - x) / s,
        v = (py - y) / s;
      const edge = clamp01(Math.hypot(u * 0.86, v * 1.08));
      // Clouds and flaws in it.
      const flaw = fbm(px / (s * 0.42), py / (s * 0.3), seed + 7, 3) - 0.5;
      const through = -(u * to.x + v * to.y);
      const glow = clamp01(
        0.2 + through * 0.42 + flaw * 0.95 + (1 - edge) * 0.28,
      );
      const rim = clamp01((edge - 0.55) / 0.45);
      const sap = mix(ROOTS.rust, ROOTS.amber, glow * (0.45 + near * 0.5));
      const col = mix(
        mix(sap, ROOTS.rustDeep, rim * 0.7),
        ROOTS.dusk,
        0.3 - near * 0.2,
      );
      return [...col, 255];
    },
  );
  trace(c, pts);
  ink(c, 1.8, 0.65);
  // Where the light touches its face: one small soft mark.
  c.save();
  trace(c, pts);
  c.clip();
  c.beginPath();
  c.ellipse(
    x + to.x * s * 0.5,
    y + Math.min(to.y, 0.1) * s * 0.4 - s * 0.24,
    s * 0.24,
    s * 0.1,
    -0.35,
    0,
    Math.PI * 2,
  );
  c.fillStyle = css(ROOTS.amberLit, 0.25 + near * 0.35);
  c.fill();
  // The earth over its foot.
  c.beginPath();
  c.moveTo(x - s * 2, y + s * 2);
  for (let px = x - s * 2; px <= x + s * 2; px += 3)
    c.lineTo(px, y + s * 0.6 + (fbm(px / 9, 3, seed + 9, 3) - 0.5) * s * 0.5);
  c.lineTo(x + s * 2, y + s * 2);
  c.closePath();
  c.fillStyle = css(mix(ROOTS.earth, ROOTS.earthDeep, 0.62));
  c.fill();
  c.restore();
}
