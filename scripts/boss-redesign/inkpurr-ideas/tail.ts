// The tail of both ideas: ink running the wrong way. It leaves the body
// thick, swings out and back, thins to a thread and pours into the crescent.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import { paintCrescent, paintDrop } from "./features";
import { ball, curve, flow, limb, tube, type Field } from "./field";
import { paintField } from "./march";
import { outlined } from "./piece";
import { wetInk, type Glow } from "./wet-ink";

type Knot = [x: number, y: number, z: number, r: number];
export interface Tail {
  /** From its root up to where the shared top begins. */
  root: Knot[];
  /** How far up its top sits. */
  up: number;
  /** Where a drop hangs under it. */
  drip: [x: number, y: number, z: number];
}
const TOP: Knot[] = [
  [140, 112, -38, 9.6],
  [116, 142, -36, 7.6],
  [114, 172, -36, 5.4],
  [130, 194, -36, 3.6],
  [147, 199, -36, 2.4],
];
const MOON = { x: 150, y: 227, r: 26 };
/** Drops that have torn off and rise beside it. */
const RISING: [x: number, y: number, r: number][] = [
  [140, 164, 4.6],
  [97, 178, 3.4],
  [158, 184, 2.6],
  [104, 202, 2.2],
];

export function paintTail(ctx: Ctx, view: View, tail: Tail, glow?: Glow) {
  const knots = [
      ...tail.root,
      ...TOP.map(([x, y, z, r]): Knot => [x, y + tail.up, z, r]),
    ],
    stream = curve(
      knots.map(([x, y, z, r]) => ({ ...vec(x, y, z), r })),
      24,
    ),
    [dx, dy, dz] = tail.drip;
  // It swells and thins on its way, as a poured thread does.
  const beaded = stream.map((p, i) => ({
    ...p,
    r: p.r * (1 + 0.05 * Math.sin(i * 0.27)),
  }));
  const thread = tube(beaded),
    solid: Field = flow([
      [thread.field, 0.1],
      [limb(vec(dx, dy, dz), vec(dx, dy - 15, dz), 6, 2.6), 9],
      [ball(vec(dx, dy - 18, dz), vec(5, 6, 5)), 4],
    ]);
  outlined(ctx, 2.4, (c) =>
    paintField(
      c,
      solid,
      view,
      (hit) => {
        // Two bright currents climb it, twisting round.
        const { way, across } = thread.place(hit.p),
          current = (at: number, wide: number) =>
            Math.max(0, 1 - Math.abs(across - at) / wide),
          flowing =
            current(0.5 * Math.sin(way * 9 + 0.5), 0.24) +
            0.7 * current(0.55 * Math.sin(way * 9 + 2.4), 0.15);
        return wetInk(hit, glow, { lift: flowing * 0.3 });
      },
      { feel: 2.2 },
    ),
  );
  const at = (x: number, y: number) => view.at(vec(x, y + tail.up, -36));
  paintCrescent(ctx, at(MOON.x, MOON.y), MOON.r, -2.5);
  for (const [x, y, r] of RISING) paintDrop(ctx, at(x, y), r, 1.3, true);
}
