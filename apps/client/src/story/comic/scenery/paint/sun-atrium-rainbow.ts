/**
 * What the Sun Atrium's window throws once Prismell's light has gone into
 * it (sun-atrium.ts): a rainbow across the whole hall. First only a white
 * arch with one gray stripe in it; then its six colors, laid over the white.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  clamp01,
  css,
  fbm,
  mix,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { GRAY_BAND, RAINBOW } from "./prism-rainbow";
import { PROM } from "./promenade-palette";
import { scaleAt, see } from "./promenade-view";
import { ATRIUM_SUN, HALL, PLAN } from "./sun-atrium-hall";

/** A round arch, its feet on the floor at either side of the hall. */
const ARCH = { x: 1800, y: 1130, outer: 1000, band: 38 } as const;
/** The floor its feet melt into. */
const FEET = { from: 640, to: 850 } as const;

type Pixel = [number, number, number, number];

/** The arch, each band in `colour(i)`; no colour: that band is left out. */
function arch(c: Ctx, colour: (band: number) => RGB | undefined) {
  texture(c, 0, 0, FRAME.w, FEET.to, 2, (px, py): Pixel => {
    const b = (ARCH.outer - Math.hypot(px - ARCH.x, py - ARCH.y)) / ARCH.band;
    if (b < 0 || b >= RAINBOW.length) return [0, 0, 0, 0];
    const i = Math.floor(b),
      f = b - i;
    const own = colour(i);
    if (!own) return [0, 0, 0, 0];
    const next = colour(i + 1);
    const col = next ? mix(own, next, clamp01((f - 0.6) / 0.4) * 0.5) : own;
    const rim = clamp01(Math.min(b, RAINBOW.length - b) * 2.4);
    const foot = clamp01((FEET.to - py) / (FEET.to - FEET.from));
    // Light in dusty air: never quite even.
    const air = 0.9 + (fbm(px / 160, py / 120, 99, 3) - 0.5) * 0.34;
    // The gray one is the thickest: nothing behind it may tint it.
    const thick = i === GRAY_BAND ? 0.97 : 0.8 * clamp01(air);
    return [...col, 255 * thick * rim * foot];
  });
}

/** Out of the white, the first color: one gray stripe. */
export const whiteArch = (c: Ctx) =>
  arch(c, (i) =>
    i < RAINBOW.length
      ? i === GRAY_BAND
        ? // Deeper than on the hedge: it lies on light, not on leaves.
          mix(RAINBOW[i], [70, 72, 78], 0.2)
        : PROM.white
      : undefined,
  );

/** The six colors that come back round it. */
export const archColors = (c: Ctx) =>
  arch(c, (i) => (i === GRAY_BAND ? undefined : RAINBOW[i]));

/** Prismell's light gone into the glass: the window burning white. */
export function whiteWindow(c: Ctx) {
  const { x: bx, y: by } = ATRIUM_BOXES.window;
  const [x, y] = see(HALL, 0, ATRIUM_SUN.up, PLAN.back);
  const r = ATRIUM_SUN.r * scaleAt(PLAN.back) * 0.975;
  c.translate(-bx, -by);
  c.save();
  c.beginPath();
  c.arc(x, y, r, Math.PI, 0);
  c.closePath();
  c.clip();
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, css(PROM.white, 1));
  g.addColorStop(0.7, css(PROM.white, 0.94));
  g.addColorStop(1, css(PROM.glareHaze, 0.84));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r);
  c.restore();
  blob(c, x, y - r * 0.4, r * 1.5, r * 1.15, PROM.glareHaze, 0.5);
}
