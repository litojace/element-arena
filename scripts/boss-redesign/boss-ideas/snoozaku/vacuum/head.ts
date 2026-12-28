// Its head: the baku 2.0 knows, plush, round-eared, in its starry nightcap.
import { alpha } from "../../../../../apps/client/src/boss-redesign/kit/color";
import {
  line,
  through,
  type Ctx,
} from "../../../../../apps/client/src/boss-redesign/kit/brush";
import {
  openEye,
  type Lash,
  type Look,
} from "../../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  type Vec,
  type View,
} from "../../../../../apps/client/src/boss-redesign/kit/view";
import { DREAM } from "../../../../../apps/client/src/boss-redesign/snoozaku/palette";
import { bent, blush, stroke } from "../../marks";
import { plain, type Rgb } from "../../materials";
import type { Part } from "../../scene";
import {
  ball,
  curve,
  flow,
  frontOf,
  hoop,
  limb,
  near,
  posed,
  star,
  tube,
  type Field,
} from "../../shapes";
import { asleep, coat, ear, goldStar, INK } from "../baku";

const WOOL_INK: Rgb = [96, 58, 72];
const skull: Field = flow([
  [ball(vec(0, 180, 2), vec(84, 52, 62)), 0.1],
  [ball(vec(-36, 164, 26), vec(38, 29, 38)), 14],
  [ball(vec(36, 164, 26), vec(38, 29, 38)), 14],
]);
const knit = plain({
    ramp: DREAM.knit,
    rim: 0.35,
    sky: DREAM.sky,
    grain: 0.05,
    fine: 0.6,
  }),
  tuft = plain({ ramp: DREAM.wool, rim: 0.2, grain: 0.09, fine: 0.35 });
const BRIM = 214;
/** Where the cap's tail lies: down beside its head, or flung up. */
export type Tail = "down" | "flung";
const TAILS: Record<Tail, (Vec & { r: number })[]> = {
  down: [
    { x: 4, y: 240, z: -4, r: 40 },
    { x: -26, y: 268, z: -4, r: 30 },
    { x: -66, y: 270, z: 0, r: 22 },
    { x: -98, y: 246, z: 4, r: 15 },
    { x: -108, y: 222, z: 6, r: 11 },
  ],
  flung: [
    { x: -2, y: 240, z: -4, r: 40 },
    { x: -26, y: 266, z: -6, r: 29 },
    { x: -62, y: 278, z: -6, r: 21 },
    { x: -98, y: 270, z: -6, r: 15 },
    { x: -126, y: 276, z: -4, r: 11 },
  ],
};
export function head(tail: Tail): Part[] {
  const path = TAILS[tail],
    end = path[path.length - 1],
    prior = path[path.length - 2],
    l = Math.hypot(end.x - prior.x, end.y - prior.y),
    bob = vec(
      end.x + ((end.x - prior.x) / l) * 12,
      end.y + ((end.y - prior.y) / l) * 12,
      end.z,
    ),
    cap: Field = flow([
      [
        (x, y, z) =>
          Math.max(ball(vec(0, 212, -2), vec(66, 44, 54))(x, y, z), 208 - y),
        0.1,
      ],
      [tube(curve(path, 9)).field, 14],
    ]);
  return [
    { name: "head", field: skull, paint: (h) => coat(h, 0.03), ink: INK },
    ear(vec(-82, 186, -8), 25, -1),
    ear(vec(82, 186, -8), 25, 1),
    { name: "cap", field: cap, paint: (h) => knit(h, 0.03), ink: INK, fold: 8 },
    {
      name: "brim",
      field: near(
        vec(0, BRIM, 0),
        90,
        posed(vec(0, BRIM, -1), { tip: Math.PI / 2 }).field(
          hoop({ x: 67, y: 54 }, 12),
        ),
      ),
      paint: (h) =>
        tuft(
          h,
          0.05 + 0.07 * Math.sin(Math.atan2(h.p.z, h.p.x) * 26 + h.p.y * 0.22),
        ),
      ink: WOOL_INK,
    },
    {
      name: "bob",
      field: near(bob, 26, ball(bob, vec(18, 18, 17))),
      paint: (h) => tuft(h, 0.08),
      ink: WOOL_INK,
    },
    ...[
      [22, 240, 11],
      [-26, 262, 10],
    ].map(([x, y, r]): Part => {
      const at = frontOf(cap, x, y, 1);
      return goldStar(
        `sewn${x}`,
        near(at, 18, posed(at, { tip: -0.3 }).field(star(r, 4))),
        0.05,
      );
    }),
  ];
}
/** A thick arm with a round mitt at its end: no finger, no thumb. */
export const mitt = (name: string, from: Vec, elbow: Vec, hand: Vec): Part => ({
  name,
  field: flow([
    [limb(from, elbow, 18, 18), 0.1],
    [limb(elbow, hand, 18, 17), 15],
    [ball(hand, vec(22, 21, 20)), 6],
  ]),
  paint: (h) => coat(h, 0.04),
  ink: INK,
});

/** Two short lashes: sleepy, not made up. */
const LASHES: Lash[] = [
  [0, 0.3, 0.02, 2.4],
  [2, 0.24, -0.16, 2],
];
export interface Face {
  /** How its eyes are, or fast asleep. */
  eyes: Look | "asleep";
  /** Burning, as 2.0's are when it rages. */
  blaze?: boolean;
  /** Its brows: how far their inner ends come down. */
  brow?: number;
  /** One corner of it: its nose lies over the other. None behind a full bag. */
  mouth?: "smile" | "grit";
}
/** Paint its face; `on` sets a point of the head where the head is. */
export function paintFace(
  ctx: Ctx,
  view: View,
  face: Face,
  sides: (-1 | 1)[] = [-1, 1],
  on: (p: Vec) => Vec = (p) => p,
) {
  const at = (x: number, y: number) => view.at(on(frontOf(skull, x, y)));
  // Eyes narrow as the head turns from us, never to a line.
  const turned = 0.5 + 0.5 * Math.abs(Math.cos(view.yaw));
  for (const s of sides) {
    blush(ctx, at(54 * s, 160), 15 * turned, 10, DREAM.blush, 0.75);
    if (face.eyes === "asleep")
      asleep(ctx, (x, y) => at(39 * s + x, 180 + y), s);
    else
      openEye(
        ctx,
        {
          at: at(39 * s, 182),
          w: 21 * turned,
          h: 20,
          out: s,
          plump: true,
          lashes: LASHES,
        },
        face.eyes,
        {
          skin: DREAM.fur,
          iris: face.blaze ? DREAM.blaze : DREAM.iris,
          gleam: DREAM.gleam,
          dark: DREAM.dark,
          sky: DREAM.sky,
        },
      );
    if (face.brow !== undefined)
      stroke(
        ctx,
        [
          at(17 * s, 203 - face.brow),
          at(36 * s, 208 - face.brow * 0.4),
          at(60 * s, 203 + face.brow * 0.3),
        ],
        8,
        alpha(DREAM.brow, 1),
        0.35,
      );
    if (s === 1 || !face.mouth) continue;
    const lips =
      face.mouth === "smile"
        ? ([at(21 * s, 149), at(31 * s, 138), at(43 * s, 150)] as const)
        : ([at(21 * s, 141), at(33 * s, 154), at(47 * s, 140)] as const);
    line(
      ctx,
      through(Array.from({ length: 9 }, (_, i) => bent(...lips, i / 8))),
      DREAM.dark,
      4,
    );
  }
}
