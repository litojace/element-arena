import {
  dot,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { metal, spiral } from "../../../champion-redesign/plush/materials";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * H'Mông silver: heavy neck rings hammered from one bar, the lock that keeps
 * a child's soul at home (khóa bạc), its chains and bells, and coins sewn in
 * rows. Bright on top, dark in the engraving.
 */
export const SILVER = "#dfe7f1",
  SILVER_DARK = "#54637f";
const SHINE = "#ffffff";

/** A neck ring: a round bar along a curve, twisted in its middle. */
export const neckRing = (run: readonly Pt[], width: number) => {
  const d = smooth(run, false),
    up = (by: number) =>
      smooth(
        run.map(([x, y]): Pt => [x, y - by]),
        false,
      );
  return (
    line(d, "#26304a", width + 2.4) +
    line(d, SILVER_DARK, width) +
    line(up(width * 0.14), SILVER, width * 0.66) +
    line(up(width * 0.26), SHINE, width * 0.24, 0.95) +
    `<path d="${d}" fill="none" stroke="${SILVER_DARK}" stroke-width="${width * 0.8}" stroke-dasharray=".8 3.2" stroke-linecap="butt" opacity=".7"/>`
  );
};
/** A round bell on a chain. */
const bell = (k: Kit, name: string, x: number, y: number, long: number) =>
  line(`M${x} ${y}v${long}`, SILVER_DARK, 2) +
  `<path d="M${x} ${y}v${long}" fill="none" stroke="${SHINE}" stroke-width="1.1" stroke-dasharray="1.2 1"/>` +
  path(
    `M${x - 2.6} ${y + long + 4}Q${x - 2.6} ${y + long - 0.6} ${x} ${y + long - 0.6}Q${x + 2.6} ${y + long - 0.6} ${x + 2.6} ${y + long + 4}Q${x} ${y + long + 5.4} ${x - 2.6} ${y + long + 4}Z`,
    metal(k, name, [x - 3, y + long, x + 3, y + long + 5], SILVER, SILVER_DARK),
    ' stroke-width="1.3"',
  );
/**
 * The lock: a cloud-shaped plate with two engraved spirals, hung on the ring;
 * the red stone that keeps the soul breathes.
 */
export const soulLock = (k: Kit, [x, y]: Pt, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${
    line("M-7 -9L-6 -3M7 -9L6 -3", SILVER_DARK, 2.4) +
    line("M-7 -9L-6 -3M7 -9L6 -3", SILVER, 1.1) +
    [-7, 0, 7]
      .map((at, i) => bell(k, `bell${i}`, at, 5.6, i === 1 ? 6 : 4))
      .join("") +
    path(
      "M0 -5.6Q4 -8 7.6 -5.4Q13 -5 12 0.4Q12.4 6 6.6 6.4Q3 9 0 6.8Q-3 9 -6.6 6.4Q-12.4 6 -12 0.4Q-13 -5 -7.6 -5.4Q-4 -8 0 -5.6Z",
      metal(k, "lock", [-10, -7, 9, 8], SILVER, SILVER_DARK),
      ' stroke-width="1.6"',
    ) +
    line(
      spiral(-5.4, 0.4, 3.6, 1.5) + spiral(5.4, 0.4, 3.6, 1.5),
      SILVER_DARK,
      1.1,
      0.95,
    ) +
    lit(dot(0, 0.4, 1.7, 1.7, "#e8322a"), "#ff8a70") +
    dot(-0.4, -0.1, 0.6, 0.6, "#ffd0c4") +
    line("M-9 -3.4Q-6 -5.4 -3 -4", SHINE, 1.2, 0.95)
  }</g>`;
/** One coin, stamped with a ring, on its thread. */
export const coin = ([x, y]: Pt, r = 2.6) =>
  dot(x + 0.2, y + 0.5, r + 0.5, r + 0.5, "#26304a", 0.95) +
  dot(x, y, r, r, "#aebbd0") +
  dot(x - 0.2, y - 0.3, r * 0.86, r * 0.86, SILVER) +
  dot(x, y, r * 0.5, r * 0.5, "#8c9ab3") +
  dot(x + 0.1, y + 0.2, r * 0.36, r * 0.36, SILVER) +
  line(
    `M${x - r * 0.62} ${y - r * 0.2}Q${x - r * 0.4} ${y - r * 0.7} ${x + r * 0.1} ${y - r * 0.72}`,
    SHINE,
    r * 0.3,
  );
/** A row of coins; every other one catches the light. */
export const coinRow = (points: readonly Pt[], r: number) =>
  points
    .map((at, i) => (i % 2 ? coin(at, r) : lit(coin(at, r), SHINE, "twinkle")))
    .join("");
/** A wool pompom, shaded, with a few loose ends. */
export const pompom = (
  k: Kit,
  name: string,
  [x, y]: Pt,
  r: number,
  tones: readonly [string, string, string],
) =>
  path(
    Array.from({ length: 11 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 11,
        b = a + Math.PI / 11;
      const at = (angle: number, reach: number) =>
        `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`;
      return `${i ? "" : `M${at(a - Math.PI / 11, r * 0.94)}`}Q${at(a, r * 1.2)} ${at(b, r * 0.94)}`;
    }).join("") + "Z",
    k.radial(
      name,
      [x - r * 0.35, y - r * 0.45, r * 1.5],
      [
        [0, tones[0]],
        [0.45, tones[1]],
        [1, tones[2]],
      ],
    ),
    ' stroke-width="1.4"',
  );
