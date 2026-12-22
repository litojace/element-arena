/**
 * The stone a brazier stands on: an eight-sided plinth of three visible
 * faces, lit from the upper left, and the shadow it throws on its dais.
 */
import { TAU, crackLine, rng, speckle, type Ctx } from "./kit";

/** A level of the plinth: how high, and half how wide. */
export interface Level {
  y: number;
  w: number;
}
/** The front face's share of the width, and how far it comes forward. */
const FRONT = 0.42,
  FORWARD = 0.2;
/** Left (lit), front and right (shaded), each from its top to its foot. */
const FACES: [string, string][] = [
  ["#94806f", "#6b594d"],
  ["#6e5c50", "#4b3d35"],
  ["#40342d", "#261d19"],
];

/** The near edge of a level, left to right. */
const edge = ({ y, w }: Level): [number, number][] => [
  [-w, y],
  [-w * FRONT, y + w * FORWARD],
  [w * FRONT, y + w * FORWARD],
  [w, y],
];
function polygon(ctx: Ctx, points: [number, number][]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
/** The three faces between two levels. */
function faces(ctx: Ctx, top: Level, foot: Level) {
  const a = edge(top),
    b = edge(foot);
  FACES.forEach(([light, dark], i) => {
    const g = ctx.createLinearGradient(0, top.y, 0, foot.y + foot.w * FORWARD);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    polygon(ctx, [a[i], a[i + 1], b[i + 1], b[i]]);
    ctx.fill();
  });
  // The corners between the faces: a worn, lit edge on the light's side.
  for (const [i, color] of [
    [1, "rgba(255,232,204,0.4)"],
    [2, "rgba(255,232,204,0.16)"],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(...a[i]);
    ctx.lineTo(...b[i]);
    ctx.stroke();
  }
}
/** A slab's top, seen from above: a ledge that catches the light. */
function ledge(ctx: Ctx, top: Level, light: string, dark: string) {
  const near = edge(top);
  const g = ctx.createLinearGradient(-top.w, 0, top.w, 0);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  polygon(ctx, [
    ...near,
    [top.w * FRONT, top.y - top.w * FORWARD],
    [-top.w * FRONT, top.y - top.w * FORWARD],
  ]);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,236,210,0.5)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  near
    .slice(0, 3)
    .forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

/** A plinth: its foot slab, its shaft and its cap, from the floor up. */
export function plinth(
  ctx: Ctx,
  o: { cap: Level; shaft: Level; foot: Level; floor: Level; seed: number },
) {
  const r = rng(o.seed);
  const capFoot = { y: o.cap.y + 4, w: o.cap.w },
    shaftTop = { y: capFoot.y, w: o.shaft.w - 1 };
  faces(ctx, o.foot, o.floor);
  ledge(ctx, o.foot, "#a08b79", "#4d3f36");
  faces(ctx, shaftTop, o.shaft);
  // The cap's shadow on the shaft.
  const g = ctx.createLinearGradient(0, shaftTop.y, 0, shaftTop.y + 8);
  g.addColorStop(0, "rgba(8,4,3,0.6)");
  g.addColorStop(1, "rgba(8,4,3,0)");
  ctx.fillStyle = g;
  polygon(ctx, [
    ...edge(shaftTop),
    ...edge({ y: shaftTop.y + 7, w: o.shaft.w - 0.5 }).reverse(),
  ]);
  ctx.fill();
  faces(ctx, o.cap, capFoot);
  ledge(ctx, o.cap, "#a89381", "#55463c");
  // Grain, two cracks and chipped corners, on the stone only.
  ctx.save();
  polygon(ctx, [...edge(o.floor), [o.foot.w, o.foot.y], [-o.foot.w, o.foot.y]]);
  ctx.clip();
  speckle(
    ctx,
    r,
    -24,
    o.foot.y - 4,
    48,
    14,
    110,
    "rgba(255,230,200,0.16)",
    "rgba(0,0,0,0.26)",
    0.9,
  );
  ctx.restore();
  crackLine(
    ctx,
    r,
    -o.shaft.w * 0.7,
    capFoot.y + 3,
    1.3,
    3,
    2.6,
    0.7,
    "rgba(10,5,3,0.75)",
  );
  crackLine(
    ctx,
    r,
    o.foot.w * 0.2,
    o.foot.y + 5,
    1.7,
    2,
    2,
    0.7,
    "rgba(10,5,3,0.75)",
  );
}

/**
 * The plinth's shadow on the dais: dark and tight where the stone meets the
 * floor, then a soft one thrown down and to the right, away from the light.
 */
export function plinthShadow(ctx: Ctx) {
  for (const [x, y, rx, ry, stops] of [
    [11, 32, 46, 15, [0.5, 0.26, 0]],
    [2, 29, 29, 10.5, [0.9, 0.62, 0]],
  ] as const) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(6,3,2,${stops[0]})`);
    g.addColorStop(0.7, `rgba(6,3,2,${stops[1]})`);
    g.addColorStop(1, `rgba(6,3,2,${stops[2]})`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}
