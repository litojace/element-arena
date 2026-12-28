import {
  clamp01,
  easeOut,
  leave,
  lerpColor,
  mix,
  pop,
  span,
} from "../fx-timing";
import { solidShape, type G, type Pt, type Stage } from "../signature/shapes";

/**
 * The rays of the palace sun (palace-sun.ts): broad leaves of gold inlaid
 * with bands of turquoise and lapis, which swing over the sun one by one from
 * its left, as a palace fan opens, and long slim rays that spring out between
 * them where the light runs past.
 */
export const GOLD = {
  ink: 0x5e3208,
  base: 0xf2b632,
  lit: 0xffe998,
  shade: 0xd08a1c,
};
export const TURQUOISE = { base: 0x1fa79c, lit: 0x8af0de };
export const LAPIS = { base: 0x2456b8, lit: 0x7fb0ff };
const CARNELIAN = 0xd2452e;

/** The middle of the sun, on the floor behind the winner, and its rim. */
export const HEART: Pt = { x: 0, y: -3 };
export const RIM = 52;
/** How far the leaves reach, and the slim rays: to the side and up. */
const LEAF = { w: 130, h: 97 },
  SLIM = { w: 158, h: 111 };

const LEAVES = 9;
/** How high off the floor the lowest leaf's edge begins, on both sides. */
const LOWEST = 0.18;
/** Half a leaf's share of what they open over. */
const HALF = (Math.PI - 2 * LOWEST) / (2 * LEAVES);
/** Where they lie together before they open, and as they close. */
const SHUT = Math.PI - LOWEST - HALF;
/** The middle of leaf `i`, counted from the right; `i + 0.5` is a slim ray. */
const place = (i: number) => LOWEST + HALF * (2 * i + 1);
/** A leaf's inlay, from the sun out: where each band begins and ends. */
const BANDS = [
  { from: 0.13, to: 0.29, tone: TURQUOISE },
  { from: 0.36, to: 0.55, tone: LAPIS },
];

/** When the fan does what, in the scene's seconds. */
export interface FanTimes {
  /** The first leaf leaves the others, and the last is in its place. */
  opens: number;
  open: number;
  /** The light runs back over it, right to left. */
  lit: [number, number];
  /** It closes, and is all back in the sun. */
  shuts: number;
  gone: number;
}

/** The point at `a` round from the right, `k` of the way out to `reach`. */
const ray = (a: number, k: number, reach: { w: number; h: number }): Pt => ({
  x: HEART.x + Math.cos(a) * mix(RIM - 4, reach.w, k),
  y: HEART.y - Math.sin(a) * mix(RIM - 4, reach.h, k),
});

/** Where the light is, round from the right, and how strongly it lights `a`. */
function lightOn(a: number, t: number, [from, to]: [number, number]) {
  const k = span(t, from, to);
  if (k <= 0 || k >= 1) return 0;
  return clamp01(1 - Math.abs(a - mix(-0.4, Math.PI + 0.4, k)) / 0.4);
}

function leaf(
  g: G,
  s: Stage,
  a: number,
  out: number,
  lit: number,
  plain: boolean,
) {
  const h = HALF * 0.92,
    p = (off: number, k: number) => s.at(ray(a + off * h, k * out, LEAF)),
    gold = lerpColor(GOLD.base, GOLD.lit, 0.7 * lit);
  solidShape(
    g,
    [p(-0.96, 0), p(-0.7, 0.6), p(0, 1), p(0.7, 0.6), p(0.96, 0)],
    gold,
    GOLD.ink,
    1.5 * s.u,
  );
  // Its far side from the light.
  if (!plain)
    g.fillStyle(GOLD.shade, 0.75 * (1 - lit)).fillPoints(
      [p(-0.96, 0), p(-0.7, 0.6), p(0, 1), p(-0.36, 0.6), p(-0.46, 0)],
      true,
    );
  for (const { from, to, tone } of BANDS) {
    const edge = (off: number) => [p(off, from), p(off, to)];
    g.fillStyle(lerpColor(tone.base, tone.lit, lit)).fillPoints(
      [...edge(-0.58), ...edge(0.58).reverse()],
      true,
    );
    if (plain) continue;
    g.fillStyle(tone.lit, 0.55).fillPoints(
      [p(0.08, from), p(0.08, to), p(0.5, to), p(0.5, from)],
      true,
    );
    // Gold wire between the stones.
    g.lineStyle(1.1 * s.u, GOLD.ink, 0.8).strokePoints([
      p(-0.58, (from + to) / 2),
      p(0.58, (from + to) / 2),
    ]);
  }
  g.fillStyle(lerpColor(CARNELIAN, 0xffb08a, lit)).fillPoints(
    [p(-0.27, 0.67), p(0, 0.79), p(0.27, 0.67), p(0, 0.61)],
    true,
  );
}

/** A slim ray, tipped with a drop of turquoise. */
function slimRay(g: G, s: Stage, a: number, out: number, lit: number) {
  if (out <= 0.02) return;
  const p = (off: number, k: number) => s.at(ray(a + off, k * out, SLIM)),
    drop = (size: number) => [
      p(0, 0.8 - 0.02 * size),
      p(-0.03 * size, 0.9),
      p(0, 0.97 + 0.03 * size),
      p(0.03 * size, 0.9),
    ];
  solidShape(
    g,
    [p(-0.07, 0), p(-0.012, 0.84), p(0.012, 0.84), p(0.07, 0)],
    lerpColor(GOLD.lit, 0xffffff, lit),
    GOLD.ink,
    1.2 * s.u,
  );
  solidShape(
    g,
    drop(1),
    lerpColor(TURQUOISE.base, TURQUOISE.lit, lit),
    GOLD.ink,
    1.3 * s.u,
  );
}

export function drawPalaceFan(
  g: G,
  s: Stage,
  t: number,
  at: FanTimes,
  plain: boolean,
) {
  // The leaves come out of the sun together, and go back in together.
  const out =
    easeOut(span(t, at.opens - 0.14, at.opens + 0.06)) *
    leave(t, at.gone - 0.16, at.gone);
  if (out <= 0.02) return;
  const last = LEAVES - 1,
    swing = 0.2,
    wait = (at.open - at.opens - swing) / last,
    back = (at.gone - 0.12 - at.shuts - 0.14) / last;
  for (let i = 0; i <= last; i++) {
    // The slim ray stands behind the two leaves it is between.
    const a = place(i + 0.5),
      met = mix(...at.lit, (a + 0.4) / (Math.PI + 0.8));
    if (i < last)
      slimRay(
        g,
        s,
        a,
        easeOut(span(t, met, met + 0.2)) *
          leave(t, at.shuts - 0.1, at.shuts + 0.08),
        lightOn(a, t, at.lit),
      );
  }
  // The rightmost swings first and farthest, over the ones still lying there.
  for (let i = last; i >= 0; i--) {
    const own = place(i),
      from = at.opens + i * wait,
      shuts = at.shuts + i * back,
      a = mix(
        SHUT,
        own,
        pop(span(t, from, from + swing)) * leave(t, shuts, shuts + 0.14),
      );
    leaf(g, s, a, out, lightOn(a, t, at.lit), plain);
  }
}
