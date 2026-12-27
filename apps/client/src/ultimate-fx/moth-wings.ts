import { mixColour } from "../animation/colour-cycle";
import type { G } from "../fx-kits";
import { SmoothLine } from "../graphics-list/smooth-line";
import { StillDrawings } from "../graphics-list/still-drawings";
import { rounded } from "./rounded";
import type { Pt } from "./solids";

/**
 * A pair of moth's wings, drawn in light: a dark rim with gold spots, the
 * wing, a pale root, two veins and an eyespot on each. Radiant Flare's
 * lantern wears them small and opens them over the floor when it bursts.
 */
const at = (pairs: number[][]) => pairs.map(([x, y]) => ({ x, y }));
/** The right-hand wings, body at the origin, the furthest tip 1 away. */
const UPPER = rounded(
  at([
    [0.02, 0.06],
    [0.06, -0.2],
    [0.34, -0.62],
    [0.72, -0.74],
    [0.98, -0.6],
    [0.96, -0.3],
    [0.84, -0.14],
    [0.86, 0.02],
    [0.6, 0.14],
    [0.24, 0.12],
  ]),
);
const LOWER = rounded(
  at([
    [0.02, 0.02],
    [0.4, 0.1],
    [0.7, 0.16],
    [0.76, 0.42],
    [0.6, 0.62],
    [0.52, 0.9],
    [0.36, 0.72],
    [0.14, 0.52],
  ]),
);
const EYES = { upper: { x: 0.66, y: -0.38 }, lower: { x: 0.48, y: 0.42 } };

/** Under this span (world pixels) every other point is enough to look round. */
const TINY = 30;
const halved = (shape: Pt[]) => shape.filter((_, i) => i % 2 === 0);
const [SMALL_UPPER, SMALL_LOWER] = [halved(UPPER), halved(LOWER)];

/** How a wing lies in the world: where a step out along it (x) and down it
 * (y) of the right-hand wings go. */
interface Laid {
  x: number;
  y: number;
  outX: number;
  outY: number;
  downX: number;
  downY: number;
}
function laid(
  x: number,
  y: number,
  span: number,
  /** How open, and to which side (negative: the left wings). */
  open: number,
  flat: number,
  turn: number,
): Laid {
  const cos = Math.cos(turn) * span,
    sin = Math.sin(turn) * span;
  return {
    x,
    y,
    outX: open * cos,
    outY: open * sin * flat,
    downX: -sin,
    downY: cos * flat,
  };
}
/** Puts a point of the right-hand wings in the world, a share `k` of its way
 * out from the body. */
const put = (w: Laid, p: Pt, k = 1): Pt => ({
  x: w.x + (p.x * w.outX + p.y * w.downX) * k,
  y: w.y + (p.x * w.outY + p.y * w.downY) * k,
});

const rim = new SmoothLine();
/** The dark rim round a wing, `wide` across, in the layer's fill style. */
function drawRim(g: G, w: Laid, shape: Pt[], wide: number) {
  rim.begin();
  for (const { x, y } of shape)
    rim.add(w.x + x * w.outX + y * w.downX, w.y + x * w.outY + y * w.downY);
  rim.fill(g, wide, true);
}

/** Its body along the middle, for wings that have no lantern or face there. */
export function mothBody(
  g: G,
  x: number,
  y: number,
  span: number,
  { ink, wing, light, gold }: WingLook,
  alpha: number,
  flat = 1,
) {
  if (alpha <= 0 || span < TINY) return;
  const spot = (down: number, wide: number, long: number, color: number) =>
    g
      .fillStyle(color, alpha)
      .fillEllipse(
        x,
        y + down * span * flat,
        wide * span,
        long * span * flat,
        20,
      );
  for (const side of [-1, 1])
    g.lineStyle(Math.max(1.6, span * 0.018), ink, alpha).strokePoints(
      [0, 0.35, 0.7, 1].map((k) => ({
        x: x + side * span * (0.02 + 0.13 * k),
        y: y - span * flat * (0.3 + 0.24 * Math.sin(k * 2.1)),
      })),
    );
  spot(0.16, 0.13, 0.66, ink);
  spot(0.17, 0.09, 0.6, mixColour(wing, ink, 0.35));
  for (const down of [0.1, 0.22, 0.34]) spot(down, 0.075, 0.035, gold);
  spot(-0.12, 0.17, 0.26, ink);
  spot(-0.12, 0.13, 0.21, mixColour(wing, light, 0.6));
  spot(-0.27, 0.13, 0.14, ink);
}

/** Where the big eyespots of a pair of wings are, left and right. */
export const wingEyes = (x: number, y: number, span: number, open: number) =>
  [-1, 1].map((side) => put(laid(x, y, span, side * open, 1, 0), EYES.upper));

/** Points on the wings' edges that their veins run out to. */
const VEINS = [UPPER, LOWER].flatMap((shape) =>
  [0.2, 0.34, 0.48, 0.62].map((k) => shape[Math.floor(shape.length * k)]),
);
/**
 * The veins alone, alight, on a breath of wing: for wings made of light that
 * burn down. `lit` 1 is out to the edge, 0 is dark; an ember sits where each
 * one is burning.
 */
export function wingVeins(
  g: G,
  x: number,
  y: number,
  span: number,
  open: number,
  look: WingLook,
  lit: number,
  alpha: number,
) {
  if (alpha <= 0 || open <= 0) return;
  for (const side of [-1, 1]) {
    const wing = laid(x, y, span, side * open, 1, 0),
      root = put(wing, { x: 0.06, y: 0 });
    for (const shape of [LOWER, UPPER]) {
      const edge = shape.map((p) => put(wing, p));
      wings.put(
        g,
        shape === UPPER ? "all of upper" : "all of lower",
        x,
        y,
        0.34 * alpha,
        (g, alpha, color) => g.fillStyle(color, alpha).fillPoints(shape, true),
        { wider: side * open * span, higher: span, color: look.wing },
      );
      g.lineStyle(3, look.ink, 0.5 * alpha).strokePoints(edge, true);
      g.lineStyle(1.5, look.wing, 0.9 * alpha).strokePoints(edge, true);
    }
    const run = (k: number, wide: number, color: number, strength: number) => {
      g.lineStyle(wide, color, strength * alpha);
      for (const v of VEINS) {
        const tip = put(wing, v, k);
        g.lineBetween(root.x, root.y, tip.x, tip.y);
      }
    };
    run(0.94, 1.4, look.ink, 0.45);
    if (lit <= 0) continue;
    // The last of it is still past the body that stands before them.
    const far = 0.46 + 0.48 * lit;
    run(far, 4, look.gold, 0.85);
    run(far, 1.6, look.light, 1);
    for (const v of VEINS) {
      const tip = put(wing, v, far);
      g.fillStyle(look.gold, alpha).fillCircle(tip.x, tip.y, 3);
      g.fillStyle(look.light, alpha).fillCircle(tip.x, tip.y, 1.6);
    }
  }
}

export interface WingLook {
  ink: number;
  /** The wing's own colour; its rim and root are mixed from it. */
  wing: number;
  light: number;
  gold: number;
}

/** The wings' colours, each wing 1 long: a few champions' and the lantern's.
 * Still drawings are never turned, so a moth on its way is drawn anew. */
const wings = new StillDrawings<string>(24);
/** One wing inside its rim: dark at the edge, pale at the root. */
function wingFill(
  g: G,
  shape: Pt[],
  { ink, wing, light }: WingLook,
  alpha: number,
  /** Where a point of it goes, a share of its way out. */
  place = (p: Pt, k: number): Pt => ({ x: p.x * k, y: p.y * k }),
) {
  for (const [color, k] of [
    [mixColour(wing, ink, 0.35), 1],
    [wing, 0.86],
    [mixColour(wing, light, 0.6), 0.5],
  ])
    g.fillStyle(color, alpha).fillPoints(
      shape.map((p) => place(p, k)),
      true,
    );
}

/**
 * The pair round (x, y), `span` from body to tip. `open`: 0 shut to 1 flat;
 * `flat`: how much the ground's view squashes them (1 in the air); `turn`:
 * the way the moth heads, 0 up the screen.
 */
export function mothWings(
  g: G,
  x: number,
  y: number,
  span: number,
  open: number,
  look: WingLook,
  alpha: number,
  flat = 1,
  turn = 0,
) {
  if (alpha <= 0 || open <= 0) return;
  const deep = mixColour(look.wing, look.ink, 0.35),
    own = `${look.wing} ${look.ink} ${look.light}`,
    tiny = span < TINY,
    // An eyespot: a few pixels across on a small moth, a tenth of its span.
    corners = span < 16 ? 6 : tiny ? 10 : 32,
    [lower, upper] = tiny ? [SMALL_LOWER, SMALL_UPPER] : [LOWER, UPPER];
  for (const side of [-1, 1]) {
    const wing = laid(x, y, span, side * open, flat, turn);
    for (const [shape, eye] of [
      [lower, EYES.lower],
      [upper, EYES.upper],
    ] as const) {
      g.fillStyle(look.ink, alpha);
      drawRim(g, wing, shape, Math.max(2.4, span * 0.045));
      if (turn)
        wingFill(g, shape, look, alpha, (p, share) => put(wing, p, share));
      else
        wings.put(
          g,
          `${shape === upper ? "upper" : "lower"} ${shape.length} ${own}`,
          x,
          y,
          alpha,
          (g, alpha) => wingFill(g, shape, look, alpha),
          { wider: side * open * span, higher: span * flat },
        );
      // Light spots along the dark rim, when it is big enough to see them.
      if (span > 80)
        for (let i = 8; i < shape.length * 0.72; i += 4) {
          const spot = put(wing, shape[i], 0.93);
          g.fillStyle(look.gold, 0.9 * alpha).fillCircle(
            spot.x,
            spot.y,
            span * 0.017,
          );
        }
      const root = put(wing, { x: 0.04, y: 0 });
      g.lineStyle(Math.max(1, span * 0.016), deep, 0.8 * alpha);
      for (const k of [0.36, 0.72]) {
        const tip = put(wing, shape[Math.floor(shape.length * k)], 0.84);
        g.lineBetween(root.x, root.y, tip.x, tip.y);
      }
      const e = put(wing, eye),
        r = span * 0.13;
      for (const [k, color] of [
        [1, look.ink],
        [0.78, look.gold],
        [0.5, look.ink],
      ] as const)
        g.fillStyle(color, alpha).fillEllipse(
          e.x,
          e.y,
          2 * r * k * Math.max(0.3, open),
          2 * r * k * flat,
          corners,
        );
      g.fillStyle(0xffffff, alpha).fillEllipse(
        e.x - r * 0.18 * open,
        e.y - r * 0.22 * flat,
        r * 0.4,
        r * 0.4,
        tiny ? 4 : 16,
      );
    }
  }
}
