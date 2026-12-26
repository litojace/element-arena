import type { Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";
import type { Marked } from "./marked";

/**
 * Confused: a question mark either side of the head, clear of the name and
 * the health bar above it, bobbing by turns.
 */
const INK = 0x3a1236,
  PINK = 0xff8fdc,
  PALE = 0xfff0fb;
/** How high a mark is, and where it hangs from the fighter's middle (px). */
const HIGH = 29,
  ASIDE = 38,
  UP = 24;

/** The mark's hook, 1 high round its middle; its dot is under it. */
const HOOK: readonly Pt[] = [
  ...Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1.08 + 0.132 * i);
    return { x: Math.cos(a) * 0.21, y: -0.24 + Math.sin(a) * 0.21 };
  }),
  { x: 0, y: 0.08 },
  { x: 0, y: 0.19 },
];
const DOT: Pt = { x: 0, y: 0.42 };

/** A question mark `h` high round `at`, tipped by `tilt`. */
function question(g: G, at: Pt, h: number, tilt: number, alpha: number) {
  const c = Math.cos(tilt),
    s = Math.sin(tilt),
    put = ({ x, y }: Pt): Pt => ({
      x: at.x + (x * c - y * s) * h,
      y: at.y + (x * s + y * c) * h,
    }),
    hook = HOOK.map(put),
    dot = put(DOT);
  for (const [wide, color] of [
    [0.33, INK],
    [0.17, PINK],
  ] as const) {
    const half = (wide * h) / 2;
    g.lineStyle(wide * h, color, alpha).strokePoints(hook, false, false);
    g.fillStyle(color, alpha)
      .fillCircle(hook[0]!.x, hook[0]!.y, half)
      .fillCircle(hook[hook.length - 1]!.x, hook[hook.length - 1]!.y, half)
      .fillCircle(dot.x, dot.y, half + 0.02 * h);
  }
  const shine = HOOK.slice(2, 7).map(({ x, y }) =>
    put({ x: x - 0.02, y: y - 0.03 }),
  );
  g.lineStyle(0.055 * h, PALE, alpha).strokePoints(shine, false, false);
}

/** `lit` 0 to 1: the marks pop up beside the head, and shrink away again. */
export function drawQuestions(fx: Fx, m: Marked, lit: number) {
  for (const side of [-1, 1]) {
    const beat = m.still ? 0 : Math.sin(m.now / 230 + side * 1.4);
    question(
      fx.solid,
      {
        x: m.x + side * ASIDE * m.wide,
        y: m.y - UP * m.wide - beat * 3.5,
      },
      HIGH * (0.35 + 0.65 * lit),
      side * 0.2 + beat * 0.12,
      Math.min(1, lit * 2.5),
    );
  }
}
