import { HUA_RED, SUN_GOLD, SUN_LAPIS, TAU } from "./legend-shapes";
import type { G } from "./signature/shapes";

/**
 * Two motifs out of a palace's treasury: Sun Dynasty's small palace sun
 * (Halcyra) and Hua Yun's jade disc (Auralynx).
 */
const GOLD_INK = 0x6a3a0a,
  TURQUOISE = 0x1fa79c;
export const JADE = 0x79cfa0;
const JADE_INK = 0x23684c,
  JADE_LIT = 0xd9f7e2,
  JADE_SHADE = 0x4fae82;

/** How many rays the small sun has, and how far they lean to each side. */
const RAYS = 7,
  FAN = 1.42;

/**
 * A gold sun whose inlaid rays stand open over it like a palace fan. `open`:
 * how wide, 1 its usual spread. The victory's great one: legend-victories/palace-sun.ts.
 */
export function palaceSunAt(
  g: G,
  x: number,
  y: number,
  s: number,
  heart: number,
  open: number,
) {
  for (let i = 0; i < RAYS; i++) {
    const a = ((2 * i) / (RAYS - 1) - 1) * FAN * open,
      // Longer to the sides than up, where the name is.
      long = s / Math.hypot(Math.cos(a) / 18, Math.sin(a) / 28),
      on = (out: number, side: number) => ({
        x: x + Math.sin(a) * out * long + Math.cos(a) * side * s,
        y: y - Math.cos(a) * out * long + Math.sin(a) * side * s,
      }),
      ray = (out: number) => [
        on(0.2, -1.3 - out),
        on(0.72, -2.7 - out),
        on(1 + 0.05 * out, 0),
        on(0.72, 2.7 + out),
        on(0.2, 1.3 + out),
      ];
    g.fillStyle(GOLD_INK, 1).fillPoints(ray(0.8), true);
    g.fillStyle(SUN_GOLD, 1).fillPoints(ray(0), true);
    g.fillStyle(i % 2 ? TURQUOISE : SUN_LAPIS, 1).fillPoints(
      [on(0.46, -1.6), on(0.68, -2), on(0.68, 2), on(0.46, 1.6)],
      true,
    );
  }
  g.fillStyle(GOLD_INK, 1).fillCircle(x, y, 6.6 * s);
  g.fillStyle(SUN_GOLD, 1).fillCircle(x, y, 5.8 * s);
  g.fillStyle(heart, 1).fillCircle(x, y, 3.9 * s);
  g.fillStyle(0xffffff, 0.7).fillCircle(x - 1.2 * s, y - 1.4 * s, 1.2 * s);
}

/** A tassel on the disc's rim at `a`, blown back by its turn. */
function tassel(g: G, x: number, y: number, r: number, a: number, s: number) {
  const on = (out: number, back: number) => ({
    x: x + Math.cos(a) * (r + out * s) + Math.sin(a) * back * s,
    y: y + Math.sin(a) * (r + out * s) - Math.cos(a) * back * s,
  });
  g.fillStyle(HUA_RED, 1).fillPoints(
    [on(1, 1), on(4.6, 4), on(8.4, 13), on(5, 13.6), on(1.6, 13), on(1, 4)],
    true,
  );
  const knot = on(1.2, 1.4);
  g.fillStyle(SUN_GOLD, 1).fillCircle(knot.x, knot.y, 2.2 * s);
}

/**
 * A carved ring of jade, `r` across its half, turned to `turn`: a row of
 * beads round it, light along its top, a red tassel at two sides.
 */
export function jadeDiscAt(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  s: number,
) {
  for (const side of [0, Math.PI]) tassel(g, x, y, r, turn + side, s);
  // Its hole shows what is behind it: it is a line, as broad as the ring.
  const ring = (mid: number, wide: number, c: number, a = 1) =>
    g.lineStyle(wide * r, c, a).strokeCircle(x, y, mid * r);
  ring(0.71, 0.58, JADE_INK);
  ring(0.71, 0.48, JADE);
  ring(0.54, 0.09, JADE_SHADE);
  ring(0.89, 0.07, JADE_SHADE);
  for (let i = 0; i < 10; i++) {
    const a = turn + (i / 10) * TAU,
      bx = x + Math.cos(a) * r * 0.71,
      by = y + Math.sin(a) * r * 0.71;
    g.fillStyle(JADE_SHADE, 1).fillCircle(bx, by + 0.02 * r, r * 0.085);
    g.fillStyle(JADE_LIT, 1).fillCircle(bx, by - 0.01 * r, r * 0.06);
  }
  // The light stays over it as it turns.
  g.lineStyle(r * 0.07, JADE_LIT, 0.95).strokePoints(
    Array.from({ length: 9 }, (_, i) => {
      const a = -Math.PI * (0.85 - (0.42 * i) / 8);
      return { x: x + Math.cos(a) * r * 0.83, y: y + Math.sin(a) * r * 0.83 };
    }),
  );
}
