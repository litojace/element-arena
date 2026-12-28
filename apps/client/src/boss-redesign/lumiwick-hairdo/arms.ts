// Its arms: two streamers tucked behind the brass hoop, each in two pieces
// with a joint between, so they can comb, wave and trail. They are flat paper,
// so one drawing serves every view: turned, mirrored and drawn shorter.
import type { Ctx, Node } from "../kit/brush";
import type { Pt } from "../kit/view";
import { paintCoil, paintComb } from "./comb";
import { paintRun, smoothRun } from "./streamer";

/** A streamer's run from the hoop, to the viewer's right. */
interface Run {
  points: Node[];
  /** The point its joint is at. */
  joint: number;
  /** The comb at the end of it: where, how turned, and which way its teeth are. */
  comb: Pt & { turn: number; teeth: 1 | -1 };
}
const node = (x: number, y: number, w: number): Node => ({ x, y, w });
export const RUNS = {
  /** Up beside its head, the comb in its hair. */
  comb: {
    points: [
      node(-14, 2, 8),
      node(24, 2, 9),
      node(58, -22, 10),
      node(74, -72, 10),
      node(70, -116, 9.6),
      node(56, -142, 8.6),
      node(48, -148, 8),
    ],
    joint: 3,
    comb: { x: 42, y: -150, turn: -0.3, teeth: 1 },
  },
  /** Out from it, and as straight as paper goes. */
  reach: {
    points: [
      node(-14, -2, 8),
      node(20, 6, 9),
      node(54, 0, 9.8),
      node(88, -10, 9.6),
      node(118, -4, 8.6),
      node(128, 0, 8.2),
    ],
    joint: 2,
    comb: { x: 130, y: 0, turn: 0.1, teeth: -1 },
  },
  /** Hanging, with a drift to it. */
  hang: {
    points: [
      node(-14, 6, 8),
      node(28, -12, 9.5),
      node(52, 6, 9.5),
      node(46, 34, 9),
      node(60, 58, 8.4),
    ],
    joint: 2,
    comb: { x: 58, y: 62, turn: 0.9, teeth: 1 },
  },
} satisfies Record<string, Run>;
export type RunName = keyof typeof RUNS;
export const RUN_NAMES = Object.keys(RUNS) as RunName[];
/** From the hoop to the joint; from there on, free or holding the comb. */
export const HALVES = ["root", "free", "comb"] as const;
export type Half = (typeof HALVES)[number];

const FINE = 12;
export const jointOf = (run: RunName): Pt => {
  const { x, y } = RUNS[run].points[RUNS[run].joint];
  return { x, y };
};
/** Where the comb is, from the joint. */
export const combOf = (run: RunName): Pt => {
  const { comb } = RUNS[run],
    joint = jointOf(run);
  return { x: comb.x - joint.x, y: comb.y - joint.y };
};
/** Where a half melts into the other at the joint, from the half's own joint. */
export function seamOf(run: RunName, half: Half) {
  if (half === "root") return undefined;
  const nodes = smoothRun(RUNS[run].points),
    at = nodes[RUNS[run].joint * FINE],
    before = nodes[RUNS[run].joint * FINE - 3],
    long = Math.hypot(at.x - before.x, at.y - before.y);
  return {
    x: ((before.x - at.x) / long) * at.w,
    y: ((before.y - at.y) / long) * at.w,
    r: at.w * 1.15,
    core: 0.5,
  };
}
export function paintArm(ctx: Ctx, run: RunName, half: Half) {
  const { points, joint, comb } = RUNS[run],
    nodes = smoothRun(points),
    mid = joint * FINE;
  if (half === "root") {
    paintRun(ctx, nodes.slice(0, mid + 1), { end: "round" });
    return;
  }
  const from = jointOf(run);
  ctx.save();
  ctx.translate(-from.x, -from.y);
  paintRun(ctx, nodes.slice(mid), {
    start: "round",
    end: half === "free" ? "fork" : "cut",
    from: mid,
  });
  if (half === "comb") {
    ctx.translate(comb.x, comb.y);
    ctx.rotate(comb.turn);
    ctx.scale(comb.teeth, 1);
    paintComb(ctx);
    paintCoil(ctx);
  }
  ctx.restore();
}
