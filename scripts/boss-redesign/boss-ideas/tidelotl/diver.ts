// D: a fish out of water, the wrong way round. An old brass diving helmet full
// of sea keeps it wet on land, and one sticking plaster keeps the sea in.
import {
  dot,
  inside,
  line,
  linear,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush, stroke } from "../marks";
import { brass, BRASS_INK, plain, smooth, type Rgb } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  ball,
  flow,
  frontOf,
  hoop,
  limb,
  near,
  posed,
  type Field,
} from "../shapes";
import { fatGill, mitt } from "./chubby";
import { drop, INK, lotlEye, skin } from "./lotl";
import { paintPearl } from "./pearl";

const FRONT = viewAt(0, 0);
const HELMET = vec(0, 172, 0),
  WINDOW = vec(0, 170, 58),
  GLASS = { x: 57, y: 53 };
const face = ball(vec(0, 170, 34), vec(GLASS.x + 2, GLASS.y + 2, 38));
const on = (x: number, y: number) => frontOf(face, x, y);
const canvas = plain({
    ramp: ["#6b3f22", "#a86e3c", "#dca564", "#f6d49c", "#fff0d2"],
    grain: 0.05,
    fine: 0.5,
    rim: 0.2,
  }),
  rubber = plain({
    ramp: ["#7a1c10", "#c43c1c", "#f0692e", "#ffa468", "#ffdcc0"],
    sheen: 0.4,
    wet: 0.7,
  }),
  lead = plain({
    ramp: ["#2a3448", "#4c5a74", "#7f8fa8", "#b8c4d4", "#eef4fa"],
    sheen: 0.4,
    wet: 0.6,
  });
const CANVAS_INK: Rgb = [74, 38, 22],
  RUBBER_INK: Rgb = [92, 22, 12],
  LEAD_INK: Rgb = [24, 30, 48];

const ring = (
  at: Vec,
  r: { x: number; y: number },
  thick: number,
  yaw = 0,
  tip = 0,
) => posed(at, { yaw, tip }).field(hoop(r, thick));
/** Bolts set round a ring, as many as it takes. */
const boltsOn = (
  at: Vec,
  r: { x: number; y: number },
  count: number,
  out: number,
): Part[] =>
  Array.from({ length: count }, (_, i): Part => {
    const a = ((i + 0.5) / count) * Math.PI * 2,
      p = vec(at.x + Math.cos(a) * r.x, at.y + Math.sin(a) * r.y, at.z + out);
    return {
      name: `bolt${at.y},${i}`,
      field: near(p, 7, ball(p, vec(4.4, 4.4, 4))),
      paint: (h) => brass(h, 0.08),
      ink: BRASS_INK,
    };
  });
const collar: Field = flow([
  [ball(vec(0, 104, 0), vec(76, 17, 58)), 0.1],
  [ball(vec(0, 114, 0), vec(60, 14, 48)), 8],
]);
const gillsOn = (s: number): Part[] => [
  fatGill(
    `top${s}`,
    vec(74 * s, 188, 10),
    vec(104 * s, 216, 8),
    vec(114 * s, 246, 4),
  ),
  fatGill(
    `mid${s}`,
    vec(78 * s, 178, 12),
    vec(120 * s, 188, 12),
    vec(150 * s, 204, 8),
  ),
  fatGill(
    `low${s}`,
    vec(76 * s, 166, 14),
    vec(114 * s, 158, 16),
    vec(146 * s, 156, 12),
  ),
];
const PARTS: Part[] = [
  {
    name: "suit",
    field: flow([
      [ball(vec(0, 66, 0), vec(68, 48, 52)), 0.1],
      [limb(vec(-32, 44, 6), vec(-35, 20, 8), 27, 24), 10],
      [limb(vec(32, 44, 6), vec(35, 20, 8), 27, 24), 6],
    ]),
    paint: (h) => canvas(h, 0.04),
    ink: CANVAS_INK,
    fold: 6,
  },
  ...[1, -1].flatMap((s): Part[] => [
    {
      name: `boot${s}`,
      field: near(
        vec(39 * s, 12, 18),
        40,
        flow([
          [ball(vec(39 * s, 12, 20), vec(29, 15, 32)), 0.1],
          [limb(vec(36 * s, 14, 6), vec(36 * s, 24, 6), 25, 25), 5],
        ]),
      ),
      paint: (h) => lead(h, 0.04),
      ink: LEAD_INK,
    },
    mitt(
      `sleeve${s}`,
      vec(56 * s, 84, 8),
      vec(88 * s, 72, 20),
      vec(96 * s, 58, 30),
      18,
      (h) => canvas(h, 0.04),
      CANVAS_INK,
    ),
    {
      name: `glove${s}`,
      field: near(
        vec(101 * s, 44, 36),
        34,
        flow([
          [ball(vec(102 * s, 42, 38), vec(22, 22, 21)), 0.1],
          [limb(vec(97 * s, 56, 32), vec(99 * s, 50, 34), 20, 20), 3],
        ]),
      ),
      paint: (h) => rubber(h, 0.05),
      ink: RUBBER_INK,
    },
    {
      name: `port${s}`,
      field: near(
        vec(70 * s, 174, 18),
        40,
        ring(vec(70 * s, 174, 18), { x: 27, y: 27 }, 7.5, 1.05 * s),
      ),
      paint: (h) => brass(h, 0.04),
      ink: BRASS_INK,
    },
  ]),
  {
    name: "collar",
    field: collar,
    paint: (h) => brass(h),
    ink: BRASS_INK,
    fold: 6,
  },
  {
    name: "helmet",
    field: (x, y, z) =>
      Math.max(
        ball(HELMET, vec(82, 78, 72))(x, y, z),
        // Open where the window is.
        -ball(WINDOW, vec(GLASS.x, GLASS.y, 44))(x, y, z),
      ),
    paint: (h) => brass(h, -0.03),
    ink: BRASS_INK,
  },
  {
    name: "window",
    field: ring(WINDOW, { x: GLASS.x + 5, y: GLASS.y + 5 }, 9),
    paint: (h) => brass(h, 0.05),
    ink: BRASS_INK,
  },
  ...boltsOn(WINDOW, { x: GLASS.x + 5, y: GLASS.y + 5 }, 8, 9),
  {
    name: "face",
    field: face,
    paint: (h) => skin(h, smooth(150, 132, h.p.y) * 0.8, 0.6),
    ink: INK,
  },
  ...gillsOn(1),
  ...gillsOn(-1),
];

const middle = () => FRONT.at(vec(0, WINDOW.y, WINDOW.z + 6));
/** The sea inside, to just under the top of the pane. */
function sea(ctx: Ctx) {
  const c = middle(),
    round = new Path2D();
  round.ellipse(c.x, c.y, GLASS.x - 3, GLASS.y - 4, 0, 0, Math.PI * 2);
  inside(ctx, round, () => {
    const top = c.y - GLASS.y * 0.66,
      water = new Path2D();
    water.moveTo(c.x - 70, c.y + 70);
    for (let i = 0; i <= 30; i++)
      water.lineTo(c.x - 70 + i * 4.7, top + Math.sin(i * 0.75) * 2.4);
    water.lineTo(c.x + 71, c.y + 70);
    water.closePath();
    ctx.fillStyle = linear(ctx, { x: 0, y: top }, { x: 0, y: c.y + GLASS.y }, [
      [0, "rgba(120,236,255,0.2)"],
      [1, "rgba(20,120,160,0.2)"],
    ]);
    ctx.fill(water);
    const surface = new Path2D();
    for (let i = 0; i <= 30; i++)
      surface.lineTo(c.x - 70 + i * 4.7, top + Math.sin(i * 0.75) * 2.4);
    line(ctx, surface, "rgba(240,255,255,0.95)", 2.6);
    for (const [x, y, r] of [
      [40, 4, 4],
      [44, -10, 2.8],
      [37, -21, 3.4],
    ]) {
      const b = new Path2D();
      b.arc(c.x + x, c.y + y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(214,252,255,0.45)";
      ctx.fill(b);
      line(ctx, b, "rgba(255,255,255,0.9)", 1.2);
    }
  });
}
/** The sky on the glass, over everything in it. */
function gleam(ctx: Ctx) {
  const c = middle();
  // The window across the street, on the glass.
  const shine = new Path2D();
  shine.ellipse(
    c.x,
    c.y,
    GLASS.x - 10,
    GLASS.y - 11,
    0,
    Math.PI * 1.03,
    Math.PI * 1.3,
  );
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 6;
  ctx.stroke(shine);
  ctx.restore();
  dot(
    ctx,
    c.x - 17,
    c.y - GLASS.y + 11,
    3.6,
    2.8,
    "rgba(255,255,255,0.85)",
    -0.2,
  );
}
/** Two strips of plaster, crossed over the crack. */
function plaster(ctx: Ctx, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  for (const turn of [0.5, -0.75]) {
    ctx.save();
    ctx.rotate(turn);
    const strip = new Path2D();
    strip.roundRect(-16, -5.4, 32, 10.8, 5);
    line(ctx, strip, "#7a4630", 3.4);
    ctx.fillStyle = linear(ctx, { x: 0, y: -6 }, { x: 0, y: 6 }, [
      [0, "#ffe9d0"],
      [1, "#efbd94"],
    ]);
    ctx.fill(strip);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) dot(ctx, i * 10.5, j * 1.9, 0.9, 0.9, "#b87a58");
    ctx.restore();
  }
  ctx.restore();
}
export function paintDiver(ctx: Ctx) {
  floorShade(ctx, 0, 4, 118, 36, "#0a3440", 0.62);
  paintScene(ctx, PARTS, FRONT);
  const at = (p: Vec) => FRONT.at(p);
  sea(ctx);
  for (const side of [-1, 1] as const) {
    blush(ctx, at(on(38 * side, 147)), 13, 9, "#ff5f86", 0.9);
    lotlEye(
      ctx,
      FRONT,
      on(24 * side, 170),
      side,
      { lid: 0, tilt: -0.12, lower: 0, glance: 0.08, drop: 0.04, pupil: 0.72 },
      19.5,
      22,
    );
  }
  // A small worried mouth.
  stroke(
    ctx,
    [at(on(-10, 140)), at(on(0, 153)), at(on(10, 140))],
    4.4,
    "#5a1030",
  );
  gleam(ctx);
  paintPearl(ctx, at(vec(0, 240, 38)), 12.5);
  const crack = at(vec(35, 129, 74));
  plaster(ctx, crack.x, crack.y);
  drop(ctx, crack.x + 8, crack.y + 24, 4, 0);
}
