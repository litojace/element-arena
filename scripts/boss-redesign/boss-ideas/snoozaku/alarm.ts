// C: the elephant that is an alarm clock. Its ears are the bells and its
// face is the dial. It wakes everybody except itself.
import {
  dot,
  line,
  radial,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { DREAM } from "../../../../apps/client/src/boss-redesign/snoozaku/palette";
import {
  vec,
  viewAt,
  type Pt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush, stroke } from "../marks";
import { brass, BRASS_INK, plain } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  ball,
  flow,
  frontOf,
  hoop,
  limb,
  near,
  posed,
  tube,
  curve,
  type Field,
} from "../shapes";
import {
  asleep,
  coat,
  cream,
  goldStar,
  INK,
  nail,
  nostrils,
  rosy,
  star,
  trunk,
} from "./baku";

const FRONT = viewAt(0, 0);
const MID = vec(0, 134, 0),
  DIAL = 84;
/** The case: a deep round tin, its dial to us. */
const tin: Field = (x, y, z) => {
  const out = Math.hypot(x - MID.x, y - MID.y) - 90,
    deep = Math.abs(z) - 38,
    a = Math.max(out + 16, 0),
    b = Math.max(deep + 16, 0);
  return Math.hypot(a, b) + Math.min(0, Math.max(out + 16, deep + 16)) - 16;
};
const bezel = posed(vec(0, MID.y, 38), {}).field(hoop({ x: 88, y: 88 }, 10.5));
/** Its face swells out of the middle of the dial. */
const face: Field = flow([
  [ball(vec(0, 138, 28), vec(62, 58, 38)), 0.1],
  [ball(vec(-32, 120, 36), vec(28, 24, 30)), 14],
  [ball(vec(32, 120, 36), vec(28, 24, 30)), 14],
]);
const on = (x: number, y: number) => frontOf(face, x, y);
const violet = plain({
  ramp: ["#2a1a66", "#4a32a0", "#7354cf", "#a488f0", "#ddcfff"],
  sheen: 0.4,
  wet: 0.8,
  rim: 0.3,
});
/** The handle over the bells, and the hammer that hits them. */
const HANDLE = tube(
    curve(
      [
        { x: -58, y: 254, z: 0, r: 6 },
        { x: -36, y: 280, z: 0, r: 6 },
        { x: 0, y: 290, z: 0, r: 6 },
        { x: 36, y: 280, z: 0, r: 6 },
        { x: 58, y: 254, z: 0, r: 6 },
      ],
      8,
    ),
  ).field,
  HAMMER = vec(0, 246, 6);
const bell = (s: number): Part[] => {
  const at = vec(60 * s, 228, 4),
    turn = posed(at, { roll: 0.52 * s }),
    dome: Field = turn.field((x, y, z) => {
      const shell = ball(vec(0, 0, 0), vec(43, 40, 38))(x, y, z);
      return Math.max(shell, -y - 4);
    }),
    flare = turn.field((x, y, z) => {
      const k = Math.hypot(x / 45, z / 40) || 1e-6;
      return Math.hypot(Math.hypot(x, z) * (1 - 1 / k), y + 5) - 5.5;
    });
  return [
    {
      name: `post${s}`,
      field: limb(vec(44 * s, 196, 2), vec(58 * s, 222, 4), 7, 7),
      paint: (h) => brass(h, -0.05),
      ink: BRASS_INK,
    },
    {
      name: `bell${s}`,
      field: near(at, 56, dome),
      paint: (h) => brass(h),
      ink: BRASS_INK,
    },
    {
      name: `flare${s}`,
      field: near(at, 56, flare),
      paint: (h) => brass(h, 0.05),
      ink: BRASS_INK,
    },
  ];
};
const leg = (s: number): Part[] => [
  {
    name: `leg${s}`,
    field: near(
      vec(46 * s, 28, 14),
      46,
      flow([
        [limb(vec(40 * s, 56, 8), vec(48 * s, 24, 16), 25, 27), 0.1],
        [ball(vec(50 * s, 14, 20), vec(31, 14, 28)), 8],
      ]),
    ),
    paint: (h) => coat(h),
    ink: INK,
  },
  ...[-1, 0, 1].map((i): Part => {
    const at = vec(50 * s + i * 16, 9, 46 - Math.abs(i) * 5);
    return {
      name: `nail${s},${i}`,
      field: near(at, 12, ball(at, vec(7.4, 7, 5))),
      paint: (h) => nail(h, 0.1),
      ink: INK,
    };
  }),
];
const arm = (s: number): Part => ({
  name: `arm${s}`,
  field: flow([
    [limb(vec(82 * s, 122, 10), vec(106 * s, 96, 24), 17, 18), 0.1],
    [ball(vec(110 * s, 86, 28), vec(20, 20, 19)), 6],
  ]),
  paint: (h) => coat(h),
  ink: INK,
});
const HEART = frontOf(bezel, 0, 46, 5);
const PARTS: Part[] = [
  {
    name: "tin",
    field: tin,
    paint: (h) => {
      const r = Math.hypot(h.p.x - MID.x, h.p.y - MID.y);
      return h.p.z > 34 && r < DIAL + 2 ? cream(h, 0.12) : violet(h);
    },
    ink: INK,
  },
  { name: "bezel", field: bezel, paint: (h) => brass(h, 0.03), ink: BRASS_INK },
  { name: "face", field: face, paint: (h) => coat(h, 0.03), ink: INK },
  ...trunk(
    [
      { x: 0, y: 140, z: 62, r: 20 },
      { x: -1, y: 120, z: 84, r: 18 },
      { x: 0, y: 100, z: 90, r: 15.5 },
      { x: 12, y: 85, z: 86, r: 13.5 },
      { x: 32, y: 80, z: 86, r: 12.5 },
      { x: 48, y: 89, z: 88, r: 12 },
    ],
    vec(50, 93, 88),
  ),
  {
    name: "handle",
    field: HANDLE,
    paint: (h) => brass(h, -0.03),
    ink: BRASS_INK,
  },
  {
    name: "hammer",
    field: near(
      HAMMER,
      36,
      flow([
        [limb(vec(0, 214, 4), HAMMER, 5, 5), 0.1],
        [limb(vec(-11, 248, 6), vec(11, 248, 6), 9.5, 9.5), 2],
      ]),
    ),
    paint: (h) => rosy(h, 0.06),
    ink: [92, 20, 60],
  },
  ...bell(1),
  ...bell(-1),
  ...leg(1),
  ...leg(-1),
  arm(1),
  arm(-1),
  goldStar(
    "heart",
    near(HEART, 24, posed(HEART, { tip: 0.05 }).field(star(18, 8))),
    0.05,
  ),
];
/** Twelve plain strokes: a dial that tells no time, and hints at no rune. */
function strokes(ctx: Ctx) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      big = i % 3 === 0;
    // Its heart and its trunk's end hang over these three.
    if (i >= 4 && i <= 6) continue;
    const p = new Path2D(),
      q = (r: number) =>
        FRONT.at(vec(MID.x + Math.sin(a) * r, MID.y + Math.cos(a) * r, 39));
    p.moveTo(q(big ? 66 : 69).x, q(big ? 66 : 69).y);
    p.lineTo(q(75).x, q(75).y);
    line(ctx, p, DREAM.line, big ? 5.4 : 3.6);
  }
}
/** The bubble it blows in its sleep. */
function snore(ctx: Ctx, at: Pt, r: number) {
  const ball = new Path2D();
  ball.arc(at.x, at.y, r, 0, Math.PI * 2);
  line(ctx, ball, "#4a3a9c", 4.4);
  ctx.fillStyle = radial(
    ctx,
    { x: at.x - r * 0.2, y: at.y - r * 0.2 },
    r * 1.2,
    [
      [0, "#e8f6ff"],
      [0.6, "#b8dcff"],
      [1, "#8fb0ff"],
    ],
  );
  ctx.fill(ball);
  dot(ctx, at.x - r * 0.36, at.y - r * 0.42, r * 0.3, r * 0.2, "#ffffff", -0.6);
  dot(
    ctx,
    at.x + r * 0.42,
    at.y + r * 0.44,
    r * 0.13,
    r * 0.1,
    "#ffffff",
    -0.6,
  );
}
export function paintAlarm(ctx: Ctx) {
  floorShade(ctx, 0, 6, 132, 38, "#241a4a", 0.62);
  paintScene(ctx, PARTS, FRONT);
  strokes(ctx);
  const at = (p: Vec) => FRONT.at(p);
  for (const s of [-1, 1]) {
    blush(ctx, at(on(43 * s, 121)), 14, 10, DREAM.blush, 0.75);
    asleep(ctx, (x, y) => at(on(35 * s + x, 150 + y)), s);
    stroke(
      ctx,
      [at(on(18 * s, 118)), at(on(26 * s, 106)), at(on(37 * s, 117))],
      3.4,
      DREAM.mouth,
    );
  }
  nostrils(ctx, at(vec(52, 95, 100)), 0.7);
  snore(ctx, at(vec(86, 114, 100)), 22);
}
