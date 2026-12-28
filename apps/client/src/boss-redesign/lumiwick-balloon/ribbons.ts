// Its arms: two red ribbons out from the hoop, one trailing, one round a
// skewer. They are flat paper, so one drawing serves every view, mirrored and
// drawn shorter. Between two ways of holding them lie drawings of the way
// there, so an arm moves and never jumps.
import { line, linear, through, type Ctx, type Node } from "../kit/brush";
import { lerp } from "../kit/color";
import type { Pt } from "../kit/view";
import { LINE } from "./palette";
import { paintRun, paintStreamer, smoothRun } from "./streamer";

/** The viewer's right as it faces us: from where it leaves the hoop. */
const node = (x: number, y: number, w: number): Node => ({ x, y, w });
interface Held {
  /** Where the ribbon goes, always as many points. */
  points: Node[];
  /** From its hand to the end the marshmallow is on, along the skewer. */
  tip: Pt;
}
export const HOLDS = {
  /** Out and round, the marshmallow over the fire. */
  toast: {
    points: [
      node(0, 0, 7),
      node(27, -5, 8.6),
      node(60, 1, 9.6),
      node(82, 23, 9.6),
      node(80, 46, 9),
      node(66, 55, 8.4),
    ],
    tip: { x: -75, y: -17 },
  },
  /** Held up beside it, to be looked at. */
  admire: {
    points: [
      node(0, 0, 7),
      node(28, 4, 8.6),
      node(60, 2, 9.6),
      node(86, -14, 9.6),
      node(94, -38, 9),
      node(82, -52, 8.4),
    ],
    tip: { x: -7, y: -75 },
  },
  /** Thrown up. */
  up: {
    points: [
      node(0, 0, 7),
      node(30, 0, 8.6),
      node(62, -14, 9.6),
      node(82, -44, 9.6),
      node(92, -76, 9),
      node(98, -92, 8.4),
    ],
    tip: { x: 32, y: -68 },
  },
  /** Flung out at somebody, the skewer first. */
  sweep: {
    points: [
      node(0, 0, 7),
      node(26, 8, 8.6),
      node(52, 2, 9.6),
      node(74, -8, 9.6),
      node(94, -8, 9),
      node(104, -4, 8.4),
    ],
    tip: { x: 75, y: 8 },
  },
  /** Both arms about its brazier. */
  wrap: {
    points: [
      node(0, 0, 7),
      node(24, 6, 8.6),
      node(40, 26, 9.6),
      node(38, 48, 9.6),
      node(24, 60, 9),
      node(8, 62, 8.4),
    ],
    tip: { x: 74, y: -16 },
  },
  /** On the floor beside it. */
  slump: {
    points: [
      node(0, 0, 7),
      node(22, 10, 8.6),
      node(36, 30, 9.6),
      node(38, 50, 9.6),
      node(52, 64, 9),
      node(66, 64, 8.4),
    ],
    tip: { x: 73, y: 10 },
  },
} satisfies Record<string, Held>;
/** The other one: free, cut in a fork. */
export const TRAILS = {
  trail: [
    node(0, 0, 7),
    node(32, -12, 9),
    node(60, 4, 9.6),
    node(58, 34, 9.2),
    node(66, 58, 8.8),
    node(82, 76, 8.2),
  ],
  up: [
    node(0, 0, 7),
    node(30, 2, 9),
    node(60, -14, 9.6),
    node(78, -46, 9.2),
    node(104, -66, 8.8),
    node(124, -92, 8.2),
  ],
  sweep: [
    node(0, 0, 7),
    node(28, 8, 9),
    node(58, 0, 9.6),
    node(90, -10, 9.2),
    node(118, -2, 8.8),
    node(142, -10, 8.2),
  ],
  wrap: [
    node(0, 0, 7),
    node(24, 6, 9),
    node(42, 26, 9.6),
    node(40, 48, 9.2),
    node(22, 60, 8.8),
    node(0, 62, 8.2),
  ],
  slump: [
    node(0, 0, 7),
    node(24, 10, 9),
    node(40, 32, 9.6),
    node(48, 56, 9.2),
    node(72, 66, 8.8),
    node(100, 68, 8.2),
  ],
} satisfies Record<string, Node[]>;
export type HoldName = keyof typeof HOLDS;
export type TrailName = keyof typeof TRAILS;

/** The changes its battle makes, each drawn at these shares of the way. */
export const WAYS: [from: HoldName, to: HoldName][] = [
  ["toast", "admire"],
  ["toast", "up"],
  ["toast", "sweep"],
  ["toast", "wrap"],
  ["toast", "slump"],
  ["up", "sweep"],
  ["wrap", "up"],
  ["slump", "up"],
];
export const SHARES = [0.25, 0.5, 0.75] as const;

const nodeBetween = (a: Node, b: Node, t: number): Node => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
});
export function heldBetween(from: HoldName, to: HoldName, t: number): Held {
  const [a, b] = [HOLDS[from], HOLDS[to]],
    // The skewer swings round its hand; it never grows or shrinks.
    way = ({ x, y }: Pt) => Math.atan2(y, x),
    turn = Math.atan2(
      Math.sin(way(b.tip) - way(a.tip)),
      Math.cos(way(b.tip) - way(a.tip)),
    ),
    at = way(a.tip) + turn * t,
    long = Math.hypot(a.tip.x, a.tip.y);
  return {
    points: a.points.map((p, i) => nodeBetween(p, b.points[i], t)),
    tip: { x: Math.cos(at) * long, y: Math.sin(at) * long },
  };
}
export const trailBetween = (from: TrailName, to: TrailName, t: number) =>
  TRAILS[from].map((p, i) => nodeBetween(p, TRAILS[to][i], t));

/** Where the marshmallow is, from the hoop, and which way its skewer lies. */
export function mallowOf({ points, tip }: Held) {
  const hand = points[points.length - 1];
  return {
    x: hand.x + tip.x,
    y: hand.y + tip.y,
    turn: Math.atan2(-tip.y, -tip.x),
  };
}
/** How far the skewer sticks out past its hand. */
const BUTT = 0.34;
export function paintHeld(ctx: Ctx, held: Held) {
  const { points, tip } = held,
    hand = points[points.length - 1],
    nodes = smoothRun(points);
  paintRun(ctx, nodes, { start: "round", end: "round" });
  const stick = through([
    { x: hand.x - tip.x * BUTT, y: hand.y - tip.y * BUTT },
    { x: hand.x + tip.x, y: hand.y + tip.y },
  ]);
  line(ctx, stick, LINE, 7.6);
  line(ctx, stick, "#8a4a1c", 3.6);
  ctx.save();
  ctx.translate(-0.6, -0.8);
  line(ctx, stick, "#d99a58", 1.3);
  ctx.restore();
  // Its end goes round and round the skewer, each turn over the last.
  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(Math.atan2(tip.y, tip.x));
  for (const x of [-9, 0, 9])
    paintStreamer(
      ctx,
      [node(x - 2.6, -9, 5.6), node(x, 0, 6.6), node(x + 2.6, 9, 5.6)],
      { start: "round", end: "round" },
    );
  ctx.restore();
}
export const paintTrail = (ctx: Ctx, points: Node[]) =>
  paintStreamer(ctx, points, { start: "round" });

/** The brass eye in the hoop a ribbon is drawn through. */
export function paintEyelet(ctx: Ctx) {
  const ring = new Path2D();
  ring.ellipse(0, 0, 7.6, 9.6, 0, 0, Math.PI * 2);
  line(ctx, ring, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -6, y: -9 }, { x: 6, y: 9 }, [
    [0, "#fff2ae"],
    [0.5, "#eba62c"],
    [1, "#9a560c"],
  ]);
  ctx.fill(ring);
  const glint = new Path2D();
  glint.ellipse(-2, -3.4, 2.2, 3, 0.4, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,253,240,0.9)";
  ctx.fill(glint);
}
