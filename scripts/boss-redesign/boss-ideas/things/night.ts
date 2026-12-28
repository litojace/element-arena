// What both of Snoozaku's things share: its eyes, feathers, a stitched sleeping
// eye, and the blast of a snore.
import {
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { EyeColors } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  type Pt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { stroke } from "../marks";
import { plain, type Rgb } from "../materials";
import type { Part } from "../scene";
import { ball, flow, limb, near, posed } from "../shapes";

export const NIGHT_INK: Rgb = [34, 24, 82];
export const NIGHT_EYES: EyeColors = {
  skin: ["#5a4a90", "#8f80c8", "#c4baf0", "#e8e2ff", "#ffffff"],
  iris: ["#2a1c78", "#5c48d0", "#9c8cff", "#e4deff"],
  gleam: "#ffffff",
  dark: "#1e1450",
  sky: "#dfe9ff",
};
export const NIGHTMARE_EYES: EyeColors = {
  ...NIGHT_EYES,
  iris: ["#a80c50", "#ff2c5c", "#ffb03c", "#fff6b0"],
};
export const satin = plain({
  ramp: ["#140e48", "#2a2190", "#4a3fd0", "#8c84ff", "#d4d0ff"],
  sheen: 0.55,
  wet: 0.7,
  rim: 0.3,
  sky: "#cfd0ff",
});
const down = plain({
    ramp: ["#8a86b8", "#c8c6e6", "#f4f3ff", "#ffffff"],
    rim: 0.2,
  }),
  sooty = plain({
    ramp: ["#120c2c", "#2a1f58", "#4c3c90", "#8a78d0"],
    rim: 0.4,
    sky: "#b8a8ff",
  });

/** A feather with its quill at `at`, `long` from end to end. */
export function feather(
  name: string,
  at: Vec,
  long: number,
  roll: number,
  dark = false,
  yaw = 0,
): Part {
  const own = posed(at, { roll, yaw });
  return {
    name,
    field: near(
      at,
      long * 1.1,
      own.field(
        flow([
          [limb(vec(0, 0, 0), vec(0, long * 0.4, 0), 1.6, 2), 0.1],
          [ball(vec(0, long * 0.58, 0), vec(long * 0.2, long * 0.42, 4.2)), 2],
          [
            ball(
              vec(long * 0.09, long * 0.86, 0),
              vec(long * 0.12, long * 0.17, 3.4),
            ),
            6,
          ],
        ]),
      ),
    ),
    paint: (h) => {
      const p = own.own(h.p.x, h.p.y, h.p.z),
        barb = Math.sin((p.y - Math.abs(p.x) * 1.1) * 0.95),
        shaft = Math.abs(p.x) < 1.3 ? 0.16 : 0;
      return (dark ? sooty : down)(h, 0.05 - 0.07 * barb - shaft);
    },
    ink: NIGHT_INK,
  };
}
/** A shut eye with its lashes, in thread. */
export function stitched(
  ctx: Ctx,
  at: Pt,
  side: number,
  k: number,
  color: string,
  thick = 4.4,
) {
  const on = (x: number, y: number) => ({
    x: at.x + x * side * k,
    y: at.y + y * k,
  });
  stroke(ctx, [on(-17, -4), on(0, 13), on(18, -5)], thick * k, color, 0.5);
  for (const [x, y, dx, dy] of [
    [15, -1, 8, 4],
    [7, 4, 5, 9],
    [-3, 5, -0.5, 9.5],
  ])
    stroke(
      ctx,
      [on(x, y), on(x + dx * 0.55, y + dy * 0.5), on(x + dx, y + dy)],
      thick * 0.75 * k,
      color,
      0.3,
    );
}
/** The blast of a snore: rings that widen away from `at`, towards us. */
export function blast(ctx: Ctx, at: Pt, sizes: number[]) {
  for (const [i, r] of sizes.entries()) {
    const fade = 1 - i / (sizes.length + 0.6);
    for (const [from, to] of [
      [-0.2, 0.24],
      [0.76, 1.2],
    ]) {
      const p = new Path2D();
      p.ellipse(at.x, at.y, r * 1.18, r, 0, from * Math.PI, to * Math.PI);
      ctx.save();
      ctx.globalAlpha = fade;
      line(ctx, p, "#33268c", 11 - i);
      line(ctx, p, "#ffffff", 6 - i * 0.7);
      ctx.restore();
    }
  }
}
/** A big soft Z. */
export function zed(ctx: Ctx, at: Pt, size: number, turn: number) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(turn);
  const p = new Path2D(),
    s = size / 2;
  p.moveTo(-s, -s);
  p.lineTo(s, -s);
  p.lineTo(-s, s);
  p.lineTo(s, s);
  line(ctx, p, "#33268c", size * 0.46);
  line(ctx, p, "#ffffff", size * 0.2);
  ctx.restore();
}
