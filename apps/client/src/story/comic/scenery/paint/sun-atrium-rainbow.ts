/**
 * What the Sun Atrium's window throws once Prismell's light has gone into
 * it (sun-atrium.ts): a rainbow across the whole hall. First only a white
 * arch with one gray stripe in it; then its six colors, laid over the white.
 */
import { ATRIUM_BOXES } from "../sun-atrium-places";
import { blob, css, mix, type Ctx } from "./brush";
import { GRAY_BAND, RAINBOW, rainbowArch } from "./prism-rainbow";
import { PROM } from "./promenade-palette";
import { scaleAt, see } from "./promenade-view";
import { ATRIUM_SUN, HALL, PLAN } from "./sun-atrium-hall";

/** Its feet on the floor at either side of the hall. */
const ARCH = {
  x: 1800,
  y: 1055,
  outer: 1000,
  band: 38,
  thick: 0.8,
  feet: { from: 620, to: 830 },
} as const;

/** Out of the white, the first color: one gray stripe. */
export const whiteArch = (c: Ctx) =>
  rainbowArch(c, ARCH, (i) =>
    i < RAINBOW.length
      ? i === GRAY_BAND
        ? // Deeper than on the hedge: it lies on light, not on leaves.
          mix(RAINBOW[i], [70, 72, 78], 0.35)
        : PROM.white
      : undefined,
  );

/** The six colors that come back round it. */
export const archColors = (c: Ctx) =>
  rainbowArch(c, ARCH, (i) => (i === GRAY_BAND ? undefined : RAINBOW[i]));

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
