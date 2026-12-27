// The axolotl of the second round: all round and fat, few and bold shapes.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  type Vec,
  type View,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { stroke } from "../marks";
import { plain, rgb, type Rgb } from "../materials";
import type { Part } from "../scene";
import { ball, curve, flow, limb, near, tube, type Field } from "../shapes";
import { INK, skin } from "./lotl";

const CORAL_INK = rgb("#6a1238") as Rgb;
const coral = plain({
  ramp: ["#8a1c48", "#d63f6c", "#ff6f92", "#ffa3b6", "#ffdce2"],
  sheen: 0.4,
  wet: 0.7,
  rim: 0.3,
  sky: "#ffe9ee",
});
/** A fat gill: a stalk with three plump fingers of frill down each side. */
export function fatGill(name: string, root: Vec, mid: Vec, tip: Vec): Part {
  const spine = curve(
      [root, mid, tip].map((p, i) => ({ ...p, r: [11, 9, 8.5][i] })),
      9,
    ),
    frills: [Field, number][] = [];
  for (const t of [0.3, 0.55, 0.8])
    for (const side of [-1, 1]) {
      const k = Math.round(t * (spine.length - 2)),
        p = spine[k],
        q = spine[k + 1],
        l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        dx = (q.x - p.x) / l,
        dy = (q.y - p.y) / l,
        long = 21 - 6 * Math.abs(t - 0.5);
      frills.push([
        limb(
          p,
          vec(
            p.x + (-dy * side * 0.95 + dx * 0.6) * long,
            p.y + (dx * side * 0.95 + dy * 0.6) * long,
            p.z + 3,
          ),
          6,
          7,
        ),
        3,
      ]);
    }
  return {
    name,
    field: near(
      vec((root.x + tip.x) / 2, (root.y + tip.y) / 2, (root.z + tip.z) / 2),
      Math.hypot(tip.x - root.x, tip.y - root.y) / 2 + 34,
      flow([[tube(spine).field, 0.1], ...frills]),
    ),
    paint: (h) => {
      const far = Math.min(
        1,
        Math.hypot(h.p.x - root.x, h.p.y - root.y) /
          Math.hypot(tip.x - root.x, tip.y - root.y),
      );
      return coral(h, -0.08 + far * 0.18);
    },
    ink: CORAL_INK,
    fold: 5,
  };
}
/** A short fat arm that ends in a round mitt: no fingers, no thumb. */
export function mitt(
  name: string,
  from: Vec,
  elbow: Vec,
  hand: Vec,
  r = 17,
  paint: Part["paint"] = (h) => skin(h, 0, 0),
  ink: Rgb = INK,
): Part {
  return {
    name,
    field: flow([
      [limb(from, elbow, r * 1.05, r), 0.1],
      [limb(elbow, hand, r, r * 0.92), 8],
      [ball(hand, vec(r * 1.22, r * 1.16, r * 1.14)), 6],
    ]),
    paint,
    ink,
  };
}
/** A wide smile from corner to corner. */
export function smile(
  ctx: Ctx,
  view: View,
  on: (x: number, y: number) => Vec,
  {
    wide,
    y,
    deep,
    tilt = 0,
  }: { wide: number; y: number; deep: number; tilt?: number },
  color = "#5a1030",
) {
  const a = view.at(on(-wide, y - tilt)),
    c = view.at(on(wide, y + tilt)),
    b = view.at(on(0, y - deep));
  stroke(
    ctx,
    [a, { x: b.x * 2 - (a.x + c.x) / 2, y: b.y * 2 - (a.y + c.y) / 2 }, c],
    5,
    color,
  );
}
