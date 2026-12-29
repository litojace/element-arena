/** A pine near by, heavy with snow: boughs in tiers, each a fan of needles
 *  that hangs, with a soft pad of snow on it. In cm about its foot. */
import {
  css,
  hex,
  mix,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Pen } from "../../ep2/kitchen/materials";

const DEEP = hex("#17384a"),
  GREEN = hex("#2f6070"),
  TIP = hex("#6d9aa6");

/** One bough: from the stem at `x`, `y` out by `long` (left below 0). */
function bough(c: Pen, x: number, y: number, long: number, r: () => number) {
  const reach = Math.abs(long),
    way = Math.sign(long),
    at = (k: number) =>
      [x + long * k, y + reach * (0.5 * k - 0.24 * k ** 3)] as const;
  c.lineCap = "round";
  const needles = Math.round(16 + reach / 2.2);
  for (const [color, hangs, thick] of [
    [DEEP, 0.4, 0.05],
    [mix(DEEP, GREEN, 0.7), 0.3, 0.032],
    [mix(GREEN, TIP, 0.5), 0.2, 0.018],
  ] as const) {
    c.strokeStyle = css(color);
    c.lineWidth = Math.max(0.8, reach * thick);
    c.beginPath();
    for (let i = 0; i <= needles; i++) {
      const k = i / needles,
        [nx, ny] = at(k),
        falls = reach * hangs * (0.45 + r() * 0.75) * (1 - 0.42 * k),
        aside =
          way * falls * (0.15 + 0.85 * k * k) + (r() - 0.5) * reach * 0.07;
      c.moveTo(nx, ny);
      c.quadraticCurveTo(
        nx + aside * 0.7,
        ny + falls * 0.45,
        nx + aside,
        ny + falls,
      );
    }
    c.stroke();
  }
  // Snow on it: thick in the middle, broken here and there.
  let k = 0.12 + r() * 0.12;
  while (k < 0.98) {
    const wide = 0.2 + r() * 0.26,
      [ax, ay] = at(k),
      [bx, by] = at(Math.min(1.04, k + wide)),
      thick = reach * (0.075 + r() * 0.05) * Math.min(1, wide * 4);
    const pad = new Path2D();
    pad.moveTo(ax, ay + thick * 0.25);
    pad.bezierCurveTo(
      ...([ax + (bx - ax) * 0.15, ay - thick * 1.1] as const),
      ...([ax + (bx - ax) * 0.75, by - thick * 1.5] as const),
      ...([bx, by + thick * 0.2] as const),
    );
    pad.bezierCurveTo(
      ...([ax + (bx - ax) * 0.7, by + thick * 0.75] as const),
      ...([ax + (bx - ax) * 0.3, ay + thick * 0.95] as const),
      ...([ax, ay + thick * 0.25] as const),
    );
    const g = c.createLinearGradient(0, ay - thick, 0, by + thick * 0.7);
    // The side away from the light, at the right, is bluer.
    g.addColorStop(0, way < 0 ? "#fbfdff" : "#e3ecf9");
    g.addColorStop(1, way < 0 ? "#c0d2ea" : "#9db6da");
    c.fillStyle = g;
    c.fill(pad);
    k += wide + 0.03 + r() * 0.1;
  }
}
export function snowyPine(c: Pen, tall: number, seed: number) {
  const r = rng(seed),
    tiers = Math.round(9 + tall / 60);
  c.fillStyle = "#4b382f";
  c.beginPath();
  c.moveTo(-tall * 0.018, 0);
  c.lineTo(0, -tall * 0.96);
  c.lineTo(tall * 0.018, 0);
  c.fill();
  // From the foot up: each tier lies over the one below.
  for (let i = 0; i < tiers; i++) {
    const up = 0.13 + (0.83 * i) / (tiers - 1),
      reach = tall * (0.022 + 0.235 * (1 - up) ** 0.85);
    for (const [side, size] of [
      [-1, 0.98],
      [1, 0.98],
      [-1, 0.72],
      [1, 0.74],
      [1, 0.44],
      [-1, 0.46],
    ] as const)
      bough(
        c,
        side * reach * 0.03,
        -tall * (up + (1 - size) * -0.028 + (r() - 0.5) * 0.02),
        side * reach * size * (0.86 + r() * 0.26),
        r,
      );
  }
  c.fillStyle = "#fbfdff";
  c.beginPath();
  c.ellipse(-tall * 0.002, -tall * 0.955, tall * 0.011, tall * 0.02, 0, 0, 7);
  c.fill();
}
