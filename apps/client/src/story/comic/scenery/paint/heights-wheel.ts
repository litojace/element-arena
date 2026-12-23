/**
 * The airship's wheel on its post (chapter 4, panel 2), seen from the side
 * and a little from behind: whoever steers stands at its left, looking
 * right, the way the ship goes.
 */
import { ink, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

/** A ring `r` high, `squash` as wide, `band` thick. */
function ring(
  p: Ctx,
  x: number,
  y: number,
  r: number,
  squash: number,
  band: number,
) {
  p.beginPath();
  p.ellipse(x, y, r * squash, r, 0, 0, Math.PI * 2);
  p.ellipse(x, y, (r - band) * squash - 2, r - band, 0, Math.PI * 2, 0, true);
  p.closePath();
}

/** Standing at (x, y), its rim `r` in radius. */
export function wheel(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  light: HeightsLight,
) {
  const hub = y - r * 1.62,
    squash = 0.46,
    post = r * 0.34;
  // The post: a turned foot, a column, a block that holds the axle.
  for (const [w, top, foot, col] of [
    [post * 0.72, hub, y - r * 0.12, HEIGHTS.wood],
    [post * 1.5, y - r * 0.16, y, HEIGHTS.woodLit],
    [post * 1.2, hub - r * 0.2, hub + r * 0.2, HEIGHTS.woodLit],
  ] as const) {
    const left = x + r * 0.14;
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(left - w / 2, top, w, foot - top, 5);
      },
      { x: left - w / 2, y: top, w, h: foot - top },
      col,
      light,
      { line: 2.4, wood: "upright", grain: 0.8, seed: Math.round(w) },
    );
  }
  // Eight spokes, each past the rim as a handle.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2;
    const [ax, ay] = [Math.cos(a) * squash, Math.sin(a)];
    const long = r * 1.24,
      half = r * 0.045;
    const n = Math.hypot(ax, ay);
    const [nx, ny] = [(-ay / n) * half, (ax / n) * half];
    form(
      c,
      (p) => {
        p.beginPath();
        p.moveTo(x + nx, hub + ny);
        p.lineTo(x + ax * r + nx, hub + ay * r + ny);
        p.quadraticCurveTo(
          x + ax * r * 1.12 + nx * 2.4,
          hub + ay * r * 1.12 + ny * 2.4,
          x + ax * long + nx,
          hub + ay * long + ny,
        );
        p.lineTo(x + ax * long - nx, hub + ay * long - ny);
        p.quadraticCurveTo(
          x + ax * r * 1.12 - nx * 2.4,
          hub + ay * r * 1.12 - ny * 2.4,
          x + ax * r - nx,
          hub + ay * r - ny,
        );
        p.lineTo(x - nx, hub - ny);
        p.closePath();
      },
      { x: x - long, y: hub - long, w: long * 2, h: long * 2 },
      HEIGHTS.woodLit,
      light,
      { line: 2, grain: 0.5, round: 0.5, seed: 70 + k },
    );
  }
  form(
    c,
    (p) => ring(p, x, hub, r, squash, r * 0.17),
    { x: x - r * squash, y: hub - r, w: r * 2 * squash, h: r * 2 },
    HEIGHTS.wood,
    light,
    { line: 2.6, grain: 0.8, seed: 81, wood: "upright" },
  );
  // A gold line let into the rim, and the gold hub.
  c.beginPath();
  c.ellipse(x, hub, r * 0.915 * squash, r * 0.915, 0, 0, Math.PI * 2);
  ink(c, 3.4, 0.35);
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, hub, r * 0.2 * 0.7, r * 0.2, 0, 0, Math.PI * 2);
    },
    { x: x - r * 0.2, y: hub - r * 0.2, w: r * 0.4, h: r * 0.4 },
    HEIGHTS.gold,
    light,
    { line: 2.2, grain: 0.2 },
  );
}
