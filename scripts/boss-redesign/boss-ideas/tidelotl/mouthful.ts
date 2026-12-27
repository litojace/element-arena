// A: it has the whole tide in its mouth and can't hold it much longer: cheeks
// like two balloons, a paw pressed on each, and a leak at the lips.
import {
  dot,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  viewAt,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  blush,
  stroke,
} from "../../../../apps/client/src/boss-redesign/sculpt/marks";
import {
  over,
  rgb,
  smooth,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import {
  paintScene,
  type Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  flow,
  type Field,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";
import { gill, INK, lotlEye, paw, pearl, skin } from "./lotl";
import { SITTING } from "./sitting";
import { pool, stream } from "./water";

const FRONT = viewAt(0, 0);
const CHEEK = { at: vec(74, 120, 42), size: vec(63, 52, 52) };
const cheek = ball(CHEEK.at, CHEEK.size),
  cheek2 = ball(vec(-CHEEK.at.x, CHEEK.at.y, CHEEK.at.z), CHEEK.size);
const head: Field = flow([
  [ball(vec(0, 150, 8), vec(84, 64, 66)), 0.1],
  [cheek, 13],
  [cheek2, 13],
  // The lips, squeezed forward between them.
  [ball(vec(0, 121, 80), vec(13, 11, 14)), 12],
]);
const gillsOn = (side: number): Part[] => [
  gill(`top${side}`, {
    root: vec(56 * side, 192, 0),
    mid: vec(80 * side, 222, -6),
    tip: vec(88 * side, 258, -8),
    plume: 20,
  }),
  gill(`mid${side}`, {
    root: vec(76 * side, 176, -4),
    mid: vec(112 * side, 196, -10),
    tip: vec(144 * side, 222, -12),
    plume: 20,
  }),
  gill(`low${side}`, {
    root: vec(82 * side, 156, -8),
    mid: vec(124 * side, 164, -14),
    tip: vec(162 * side, 172, -16),
    plume: 17,
  }),
];
const PARTS: Part[] = [
  {
    name: "head",
    field: head,
    paint: (h) => {
      const out = Math.min(
          cheek(h.p.x, h.p.y, h.p.z),
          cheek2(h.p.x, h.p.y, h.p.z),
        ),
        // Stretched thin, the skin pales, and shines like a balloon.
        thin = smooth(3, -1, out),
        side = Math.abs(h.p.x) - CHEEK.at.x,
        taut =
          thin *
          smooth(1.1, 0.2, Math.hypot(side / 63, (h.p.y - CHEEK.at.y) / 52)),
        under = smooth(112, 78, h.p.y) * smooth(0.1, 0.6, h.seen.z);
      const c = skin(h, under * 0.8, 1 - thin);
      return over(c, rgb("#c4fff0"), taut * 0.34);
    },
    ink: INK,
    fold: 9,
  },
  ...[1, -1].map((side) =>
    paw(
      `paw${side}`,
      vec(48 * side, 62, 30),
      vec(92 * side, 56, 62),
      vec(88 * side, 89, 88),
      vec(-0.3 * side, 0.94, 0.12),
      1.08,
    ),
  ),
  ...SITTING,
  ...gillsOn(1),
  ...gillsOn(-1),
  ...pearl(vec(0, 190, 62), 14),
];

export function paintMouthful(ctx: Ctx) {
  pool(ctx, 134, 34, 0);
  paintScene(ctx, PARTS, FRONT);
  for (const side of [-1, 1] as const) {
    blush(ctx, FRONT.at(vec(84 * side, 122, 88)), 22, 15, "#ff5f86", 0.62);
    lotlEye(
      ctx,
      FRONT,
      vec(35 * side, 166, 66),
      side,
      {
        lid: 0.02,
        tilt: -0.14,
        lower: 0.12,
        glance: 0.1,
        drop: 0.06,
        pupil: 0.8,
      },
      18.5,
      20,
    );
    // Strained brows, their inner ends pushed up.
    const a = FRONT.at(vec(18 * side, 197, 66)),
      c = FRONT.at(vec(54 * side, 189, 54));
    stroke(
      ctx,
      [a, { x: (a.x + c.x) / 2, y: a.y - 3 }, c],
      2.7,
      "#0a4a5c",
      0.35,
    );
  }
  // The lips: pressed to a tiny ring.
  const m = FRONT.at(vec(0, 122, 94));
  dot(ctx, m.x, m.y, 8.2, 6.6, "#0a4a5c");
  dot(ctx, m.x, m.y, 5.8, 4.4, "#ff9fae");
  dot(ctx, m.x, m.y + 0.4, 3, 2.2, "#7a1f45");
  for (const i of [-1, 1])
    for (const [y, l] of [
      [-6, 6],
      [1, 8],
      [7, 5.4],
    ])
      stroke(
        ctx,
        [
          { x: m.x + i * 11, y: m.y + y * 0.9 },
          { x: m.x + i * (11 + l / 2), y: m.y + y * 1.05 },
          { x: m.x + i * (11 + l), y: m.y + y * 1.4 },
        ],
        0.9,
        "rgba(8,74,92,0.75)",
      );
  stream(ctx, { x: m.x, y: m.y + 1 }, { x: -30, y: 14 });
}
