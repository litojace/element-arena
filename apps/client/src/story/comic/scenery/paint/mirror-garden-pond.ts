/**
 * On the garden's lily pond: what the water does round whoever is in it or
 * over it (chapter 5, panels 5 and 6).
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import {
  castShade,
  clamp01,
  css,
  fbm,
  ink,
  mix,
  pen,
  shadowLayer,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";

/** From none to all of it with no corner at either end. */
const soft = (k: number) => clamp01(k) ** 2 * (3 - 2 * clamp01(k));

/** The middle of who floats, right of their pictures' own: the yuzu is left. */
const FLOATER = 30;

/** The middle of whoever lies on the water, in their rings' box. */
const floater = () => {
  const { w, h } = GARDEN_BOXES.floatRings;
  return { cx: w / 2 + FLOATER, cy: h * 0.5 };
};

/** Under whoever lies on the water, seen from above: their shade in it, away
 *  from the Glare. */
export function floatShade(c: Ctx) {
  const { cx, cy } = floater();
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(cx - 22, cy + 26, 158, 112, 0, 0, TAU);
      g.fill();
    },
    16,
  );
}

/** Slow rings going out from them, broken as they widen: in the same box. */
export function floatRings(c: Ctx) {
  const { cx, cy } = floater();
  const ring = (rx: number, a: number, wide: number, arcs: number[][]) => {
    for (const [from, to] of arcs)
      for (const [dy, col] of [
        [2.5, tone(PROM.waterDeep, -0.2)],
        [0, PROM.waterLit],
      ] as const) {
        c.beginPath();
        c.ellipse(cx, cy + 14 + dy, rx, rx * 0.52, 0, from, to);
        c.strokeStyle = css(col, a);
        c.lineWidth = pen(wide);
        c.lineCap = "round";
        c.stroke();
      }
  };
  ring(222, 0.85, 5, [
    [-0.5, 0.62 * Math.PI],
    [0.68 * Math.PI, 0.95 * Math.PI],
  ]);
  ring(276, 0.6, 4.5, [
    [0.06 * Math.PI, 0.46 * Math.PI],
    [0.56 * Math.PI, 0.9 * Math.PI],
    [1.3 * Math.PI, 1.44 * Math.PI],
    [1.6 * Math.PI, 1.86 * Math.PI],
  ]);
  ring(328, 0.4, 4, [
    [0.2 * Math.PI, 0.4 * Math.PI],
    [0.62 * Math.PI, 0.8 * Math.PI],
  ]);
}

/** The pond's own water, as the modeled pictures show it. */
const POND_WATER: RGB = [146, 198, 194];

/** That water, clear, lapping over the lower edge of whoever is in it. It
 *  melts away to every side: only the bright edge is a line. */
export function floatLap(c: Ctx) {
  const box = GARDEN_BOXES.floatLap;
  const cx = box.w / 2 + FLOATER;
  const line = (x: number) =>
    12 + 3 * Math.sin(x / 31) + 2 * Math.sin(x / 13 + 1);
  const side = (x: number) => soft((1 - Math.abs(x - cx) / 184) * 2.2);
  texture(c, 0, 0, box.w, box.h, 1.25, (x, y) => {
    const deep = y - line(x);
    const clear = clamp01(deep / 2) * (0.5 + 0.3 * clamp01(deep / 22));
    const foot = soft((box.h - 4 - y) / 48);
    const ripple = (fbm(x / 70, y / 9, 91, 3) - 0.5) * 0.3;
    return [...tone(POND_WATER, ripple), 255 * clear * foot * side(x)];
  });
  // The bright edge where it meets them, thinning out to both sides.
  for (let x = cx - 160; x < cx + 160; x += 4) {
    c.beginPath();
    c.moveTo(x, line(x));
    c.lineTo(x + 4.5, line(x + 4.5));
    c.strokeStyle = css(PROM.white, 0.75 * side(x));
    c.lineWidth = pen(4.2);
    c.stroke();
  }
}

/** Shade on water is a deeper blue, not the ground's warm one ("r,g,b"). */
const UNDER_WATER = "14,58,76";

/**
 * The shade of somebody in the air, on the water: soft, darkest in the
 * middle, and broken by the ripples that cross it.
 */
export function hoverShade(c: Ctx) {
  const { w, h } = GARDEN_BOXES.hoverShade;
  const cx = w / 2,
    cy = h / 2;
  shadowLayer(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(cx, cy, w * 0.31, h * 0.27, 0, 0, TAU);
      g.fill();
    },
    0.42,
    11,
    UNDER_WATER,
  );
  // [from the middle, down, half its length, how strong]
  for (const [dx, dy, half, a] of [
    [-34, -20, 26, 0.5],
    [30, -9, 38, 0.65],
    [-46, 4, 34, 0.7],
    [22, 17, 30, 0.55],
    [-14, 29, 20, 0.4],
  ]) {
    c.beginPath();
    c.moveTo(cx + dx - half, cy + dy);
    c.quadraticCurveTo(cx + dx, cy + dy + 5, cx + dx + half, cy + dy);
    c.strokeStyle = css(PROM.waterLit, a);
    c.lineWidth = pen(4);
    c.lineCap = "round";
    c.stroke();
  }
}

/**
 * The soap-bubble ring a popped Echo leaves lying on the water: thin colors
 * running into each other round it, a few drops still beside it.
 */
export function echoRing(c: Ctx) {
  const { w, h } = GARDEN_BOXES.echoRing;
  const flat = h / w;
  const cx = w / 2,
    cy = h / 2,
    r = w * 0.4;
  texture(c, 0, 0, w, h, 1.25, (x, y) => {
    const dx = x - cx,
      dy = (y - cy) / flat;
    const turn = Math.atan2(dy, dx);
    const wave = (fbm(turn * 2 + 9, 1, 91, 2) - 0.5) * 12;
    const off = Math.abs(Math.hypot(dx, dy) - r - wave) / 15;
    const film = clamp01(1 - off) ** 1.5;
    const k =
      ((turn / (Math.PI * 2) + 1) * PROM.prism.length * 2) % PROM.prism.length;
    const i = Math.floor(k);
    const col = mix(
      PROM.prism[i],
      PROM.prism[(i + 1) % PROM.prism.length],
      k - i,
    );
    return [...mix(col, PROM.white, clamp01(0.75 - off * 2.4)), 235 * film];
  });
  for (const [x, y, size] of [
    [22, 40, 6],
    [w - 20, 62, 5],
    [w * 0.36, 9, 4.5],
    [w * 0.7, h - 10, 6],
  ]) {
    c.beginPath();
    c.ellipse(x, y, size, size * 0.62, 0, 0, Math.PI * 2);
    c.fillStyle = css(PROM.white, 0.7);
    c.fill();
    ink(c, 1, 0.35);
  }
}
