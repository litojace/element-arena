/**
 * The Promenade's sunglasses on a face: the stall's own frames
 * (sunglasses.ts), their arms back to the ears, their glass a little
 * see-through, so the eyes behind it still say how somebody feels.
 */
import {
  GLASSES_BOX,
  PAIR_WIDTH,
  WORN_PAIRS,
  glassesPicture,
  glassesViews,
  wornPairs,
  type GlassesView,
} from "../worn-glasses-places";
import { css, inkCss, mix, pen, tone, trace, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";
import { inkAt } from "./promenade-view";
import type { ScenePicture, ScenerySet } from "./scene-picture";
import { bridge, frameOf, lens, lensSize } from "./sunglasses";

/** Px a unit of the art: sharp on the closest figure (comicZoom). */
const SCALE = 4;
/** The pen, as fine as on the stall's pairs at their size. */
const PEN = 1.5;
const DARK = 0.72;
/** How thick an arm's tip is, seen from behind, and its edge's pen. */
const TIP = 3.3;
const TIP_PEN = 1.15;
/** The head's own outline, which a tip comes out from under. */
const HEAD_LINE = 1.5;
/** A pair's width from its middle to a lens's, and its rims' reach past it. */
const W = PAIR_WIDTH / 1.05;

/** An arm of the frame, along its points: lit above, dark below. */
function arm(c: Ctx, kind: number, points: [number, number][]) {
  const rim = frameOf(kind);
  trace(c, points);
  const g = c.createLinearGradient(0, -8, 0, 2);
  g.addColorStop(0, css(mix(rim, PROM.white, 0.4)));
  g.addColorStop(1, css(tone(rim, -0.3)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, PEN, 1.4);
}

const DRAW: Record<GlassesView, (c: Ctx, kind: number) => void> = {
  front(c, kind) {
    const { rx, ry } = lensSize(W, kind);
    for (const k of [-1, 1])
      arm(c, kind, [
        [k * W * 0.497, -ry * 0.58],
        [k * W * 0.585, -ry * 0.36],
        [k * W * 0.585, -ry * 0.1],
        [k * W * 0.497, -ry * 0.2],
      ]);
    for (const k of [-1, 1])
      lens(c, PEN, { cx: k * W * 0.26, k, rx, ry, kind, dark: DARK });
    bridge(c, PEN, W, kind);
  },
  side(c, kind) {
    const { rx, ry } = lensSize(W, kind);
    const near = rx * 0.72;
    // Back to the ear, its end turned down behind it.
    arm(c, kind, [
      [near * 1.06, -ry * 0.66],
      [48, -ry * 0.56],
      [54, ry * 0.12],
      [50, ry * 0.2],
      [45, -ry * 0.24],
      [near * 1.06, -ry * 0.24],
    ]);
    // The nose's side: the bridge, going round it.
    arm(c, kind, [
      [-near * 0.9, -ry * 0.44],
      [-near - 5, -ry * 0.3],
      [-near - 5, -ry * 0.04],
      [-near * 0.9, -ry * 0.12],
    ]);
    lens(c, PEN, { cx: 0, k: 1, rx: near, ry, kind, dark: DARK });
  },
  /** Its arm runs along the head's side, out of sight: only its tip shows, inside the head's edge, bent down along it. */
  back(c, kind) {
    const rim = frameOf(kind);
    c.beginPath();
    c.rect(-40, -40, 40 - HEAD_LINE, 80);
    c.clip();
    const rod = () => {
      c.beginPath();
      c.moveTo(3, -1.6);
      c.quadraticCurveTo(-5.4, -1.8, -6, 4);
      c.lineTo(-5.4, 12);
    };
    c.lineCap = c.lineJoin = "round";
    rod();
    c.lineWidth = pen(TIP + 2 * TIP_PEN);
    c.strokeStyle = inkCss();
    c.stroke();
    c.lineWidth = pen(TIP);
    const g = c.createLinearGradient(-2, -4, -6, 12);
    g.addColorStop(0, css(mix(rim, PROM.white, 0.4)));
    g.addColorStop(0.35, css(rim));
    g.addColorStop(1, css(tone(rim, -0.3)));
    c.strokeStyle = g;
    c.stroke();
  },
};

const picture = (view: GlassesView, kind: number): ScenePicture => {
  const { w, h, on } = GLASSES_BOX[view];
  return {
    w,
    h,
    scale: SCALE,
    paint(c) {
      c.translate(on.x, on.y);
      DRAW[view](c, kind);
    },
  };
};

export const WORN_GLASSES_SET: ScenerySet = {
  id: "worn-glasses",
  pictures: Object.fromEntries(
    wornPairs.flatMap((pair) =>
      glassesViews.map((view) => [
        glassesPicture(pair, view),
        picture(view, WORN_PAIRS[pair]),
      ]),
    ),
  ),
};
