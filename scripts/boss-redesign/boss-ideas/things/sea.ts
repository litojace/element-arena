// What both of Tidelotl's things share: solid water, foam and the pearl.
import {
  dot,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { seeded } from "../../../../apps/client/src/boss-redesign/kit/color";
import type { EyeColors } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { over, plain, rgb, smooth, type Rgb } from "../materials";
import type { Lit, Part } from "../scene";
import { ball, lumps, near, type Field } from "../shapes";

export const SEA_INK: Rgb = [8, 58, 84],
  PEARL_INK: Rgb = [74, 48, 100];
export const SEA_EYES: EyeColors = {
  skin: ["#0a2466", "#0e4fa8", "#1490d0", "#4cd0e4", "#c0fff0"],
  iris: ["#0a4460", "#0f8ca0", "#4fe0d8", "#c8fff2"],
  gleam: "#ffffff",
  dark: "#240a30",
  sky: "#d8fbff",
};
/** The same eyes when it rages: lit from inside. */
export const RAGE_EYES: EyeColors = {
  ...SEA_EYES,
  iris: ["#c81e3c", "#ff5a2c", "#ffc13c", "#fff6b0"],
};
const water = plain({
  ramp: ["#0a5a80", "#1492b4", "#38c6dc", "#92ecf2", "#e8fffd"],
  sheen: 0.6,
  wet: 0.95,
  rim: 0.5,
  sky: "#f0ffff",
});
const white = plain({
  ramp: ["#7cc4d4", "#c4ecf0", "#f4ffff", "#ffffff"],
  sheen: 0.3,
});
/** A mass of water, with paler streaks where it runs. */
export const flood = (name: string, field: Field): Part => ({
  name,
  field,
  paint: (h) => water(h, 0.08 + 0.1 * Math.sin(h.p.x * 0.32 + h.p.y * 0.05)),
  ink: SEA_INK,
  fold: 7,
});
/** Foam heaped along a line of points, `size` its largest bubble. */
export function foam(name: string, along: Vec[], size: number): Part {
  const rand = seeded(name.length * 7 + along.length),
    heap = lumps(
      along.flatMap((p, i) =>
        [0, 1, 2].map((j) => ({
          at: vec(
            p.x + (rand() - 0.5) * size * 1.5,
            p.y + (rand() - 0.3) * size,
            p.z + (rand() - 0.5) * size * 1.2,
          ),
          r: size * (0.5 + rand() * 0.5),
          id: i * 3 + j,
        })),
      ),
      4,
    );
  return {
    name,
    field: heap.field,
    paint: (h) => white(h, 0.08),
    ink: SEA_INK,
    fold: 4,
  };
}
const nacre = plain({
  ramp: ["#8d7ab4", "#c6b6e2", "#f3ecfa", "#ffffff"],
  wet: 1,
  sheen: 0.5,
});
/** Nacre: rose on one side, sea-green under it. */
export function pearly(h: Lit): Rgb {
  return over(
    over(
      nacre(h, 0.04),
      rgb("#ff9cc4"),
      0.6 * smooth(-0.1, 0.8, h.seen.x) * smooth(0.05, 0.6, h.edge),
    ),
    rgb("#7df0dc"),
    0.5 * smooth(-0.1, -0.8, h.seen.y),
  );
}
export const pearl = (at: Vec, r: number, gone = false): Part => ({
  name: "pearl",
  field: near(at, r, ball(at, vec(r, r, r))),
  paint: (h) => (gone ? (pearly(h).map((v) => v * 0.86) as Rgb) : pearly(h)),
  ink: PEARL_INK,
});
/** Clear bubbles over everything. */
export function bubble(ctx: Ctx, x: number, y: number, r: number) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#0c5a7c";
  ctx.fillStyle = "rgba(170,244,255,0.45)";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = Math.max(1.6, r * 0.13);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(x, y, r * 0.74, Math.PI * 0.2, Math.PI * 0.62);
  ctx.stroke();
  ctx.restore();
  dot(ctx, x - r * 0.36, y - r * 0.4, r * 0.24, r * 0.16, "#ffffff", -0.6);
}
