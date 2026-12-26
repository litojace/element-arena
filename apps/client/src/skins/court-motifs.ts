import { HUA_RED, SUN_GOLD, SUN_LAPIS, TAU } from "./legend-shapes";
import { mixColour } from "../animation/colour-cycle";
import type { G, Pt } from "./signature/shapes";

/**
 * Two motifs out of a palace's treasury: Sun Dynasty's small palace sun
 * (Halcyra) and Hua Yun's jade disc (Auralynx).
 */
const GOLD_INK = 0x6a3a0a,
  TURQUOISE = 0x1fa79c;
export const JADE = 0x79cfa0;
const JADE_INK = 0x23684c,
  JADE_LIT = 0xd9f7e2,
  JADE_SHADE = 0x4fae82,
  RED_INK = 0x6e1420;
/** How many beads are carved round the disc. */
const BEADS = 10;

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

/** A red tassel that hangs from `p`, `swing` radians off straight down. */
function tassel(g: G, p: Pt, swing: number, s: number) {
  const on = (down: number, side: number) => ({
    x: p.x + (Math.sin(swing) * down + Math.cos(swing) * side) * s,
    y: p.y + (Math.cos(swing) * down - Math.sin(swing) * side) * s,
  });
  g.fillStyle(RED_INK, 1).fillPoints(
    [on(0, -2.1), on(14.8, -3.7), on(15.4, 0), on(14.8, 3.7), on(0, 2.1)],
    true,
  );
  g.fillStyle(HUA_RED, 1).fillPoints(
    [on(0, -1.4), on(14, -2.9), on(14.6, 0), on(14, 2.9), on(0, 1.4)],
    true,
  );
  // Its threads, and the gold cap they are tied under.
  g.lineStyle(0.7 * s, RED_INK, 0.8);
  for (const side of [-0.45, 0.45])
    g.strokePoints([on(4, side * 1.6), on(14, side * 2.6)]);
  g.lineStyle(1.8 * s, SUN_GOLD, 1).strokePoints([on(3.6, -1.9), on(3.6, 1.9)]);
  g.fillStyle(SUN_GOLD, 1).fillCircle(p.x, p.y, 2.3 * s);
}

/** How far the disc sways to each side, and its tassels after it (radians). */
const SWAY = 0.09,
  SWING = 0.2;

/**
 * A carved ring of jade, `r` across its half, hanging behind the head at
 * `time` (the turn of its sway): it sways a few degrees, a light travels round
 * its beads, and two red tassels hang straight down from its sides, outside
 * the wearer's ears, swinging a little after it.
 */
export function jadeDiscAt(
  g: G,
  x: number,
  y: number,
  r: number,
  time: number,
  s: number,
) {
  const turn = SWAY * Math.sin(time),
    /** `out` (1 its rim) from the middle, at `a` on the disc. */
    at = (a: number, out: number): Pt => ({
      x: x + Math.cos(a + turn) * r * out,
      y: y + Math.sin(a + turn) * r * out,
    });
  for (const side of [0, Math.PI]) {
    const knot = at(side, 1.36);
    g.lineStyle(2 * s, HUA_RED, 1).strokePoints([at(side, 0.9), knot]);
    tassel(g, knot, SWING * Math.sin(time - 0.9), s);
  }
  // Its hole shows what is behind it: it is a line, as broad as the ring.
  const ring = (mid: number, wide: number, c: number) =>
    g.lineStyle(wide * r, c, 1).strokeCircle(x, y, mid * r);
  ring(0.71, 0.58, JADE_INK);
  ring(0.71, 0.48, JADE);
  ring(0.54, 0.09, JADE_SHADE);
  ring(0.89, 0.07, JADE_SHADE);
  for (let i = 0; i < BEADS; i++) {
    const a = (i / BEADS) * TAU,
      p = at(a, 0.71),
      // 1 where the travelling light is, falling off over a quarter turn.
      lit = Math.max(0, Math.cos(a - time)) ** 6;
    g.fillStyle(JADE_SHADE, 1).fillCircle(p.x, p.y + 0.02 * r, r * 0.085);
    if (lit > 0.02)
      g.fillStyle(JADE_LIT, 0.45 * lit).fillCircle(p.x, p.y, r * 0.17);
    g.fillStyle(mixColour(JADE_LIT, 0xffffff, lit), 1).fillCircle(
      p.x,
      p.y - 0.01 * r,
      r * (0.06 + 0.025 * lit),
    );
  }
  // The sky's light stays over it.
  g.lineStyle(r * 0.07, JADE_LIT, 0.95).strokePoints(
    Array.from({ length: 9 }, (_, i) => {
      const a = -Math.PI * (0.85 - (0.42 * i) / 8);
      return { x: x + Math.cos(a) * r * 0.83, y: y + Math.sin(a) * r * 0.83 };
    }),
  );
}
