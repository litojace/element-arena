// Its two ribbons: red paper edged in gold, knotted to the band, rippling to
// a pointed end. Each is in two pieces with a joint between, so it can stream.
import { clamp, smooth, type Rgb } from "../kit/color";
import type { Ctx } from "../kit/brush";
import { blend, tones } from "../kit/solid";
import { paintStrap, type Rung, type StrapSkin } from "../kit/strap";
import { add, unit, vec, type Pt, type Vec } from "../kit/view";
import { bead, type Box } from "./lantern";
import type { Materials } from "./palette";
import { JOINT, LANTERN_VIEWS, knotAt, runOf } from "./shape";
import type { Side } from "./skeleton";

export const RIBBON_BOX: Box = [-150, -150, 150, 150];
/** From its knot to its joint, and from there to its end. */
export type Half = "root" | "tail";
/** How long its pointed end is, and how wide its gold edge. */
const POINT = 0.17,
  GILT = 1.7;

const cross = (a: Vec, b: Vec) =>
  vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
/** Whichever way it runs, one of its faces is toward this. */
const FORWARD = vec(0, 0.5, 0.86);
const wideAt = (s: number) =>
  4.4 + 5.4 * smooth(0, 0.45, s) + 2.4 * smooth(0.6, 1, s);

/** The whole ribbon from its knot, turning about itself as it goes. */
function rungsOf(pose: string, side: Side): Rung[] {
  const run = runOf(pose, side),
    way = side === "L" ? 1 : -1;
  return run.map((at, i) => {
    const s = i / (run.length - 1),
      along = unit(
        add(run[Math.min(run.length - 1, i + 1)], run[Math.max(0, i - 1)], -1),
      ),
      // Broadside to the front, and across that.
      tall = unit(cross(FORWARD, along)),
      flat = cross(along, tall),
      turn = way * (0.45 + 0.7 * Math.sin(s * Math.PI * 2 + 0.2)),
      w = wideAt(s),
      [c, d] = [Math.cos(turn) * w, Math.sin(turn) * w];
    return {
      at,
      half: vec(
        tall.x * c + flat.x * d,
        tall.y * c + flat.y * d,
        tall.z * c + flat.z * d,
      ),
    };
  });
}
/**
 * How far past its joint a half goes, in units, across the ribbon at `u`: both
 * end round it in the same half circle, so no corner sticks out as it bends.
 */
const past = (u: number, w: number) => w * Math.sqrt(1 - u * u);
const longOf = (run: Vec[]) =>
  run.slice(1).reduce((sum, p, i) => {
    const d = add(p, run[i], -1);
    return sum + Math.hypot(d.x, d.y, d.z);
  }, 0);

/** The strip's color; `from`, `to`: the share of the run this piece is. */
function silk(
  m: Materials,
  half: Half,
  long: number,
  [from, to]: [number, number],
) {
  const red = tones(m.ribbon),
    gold = tones(m.gold);
  return ({ s: here, u, w, light, face }: StrapSkin): Rgb | null => {
    const s = from + here * (to - from),
      end = 1 - Math.abs(u) ** 1.6 * POINT - s;
    if (end < 0) return null;
    const beyond = (half === "root" ? s - JOINT : JOINT - s) * long;
    if (beyond > past(u, w)) return null;
    const edge = Math.min((1 - Math.abs(u)) * w, end * 60);
    if (edge < GILT) return gold(0.34 + 0.62 * light);
    // The lantern's own light on it near the knot, a sheen down its middle.
    const t =
      0.24 +
      0.6 * light +
      0.16 * (1 - smooth(0, 0.5, s)) +
      0.1 * Math.cos(u * 2.4) -
      (face < 0 ? 0.12 : 0);
    return blend(
      red(clamp(t)),
      red(0.05),
      0.4 * (1 - smooth(GILT, GILT + 1.6, edge)),
    );
  };
}
/** A ribbon's joint, from its knot, as a view shows it. */
export function jointAt(view: number, pose: string, side: Side): Pt {
  const run = runOf(pose, side),
    p = run[Math.round(JOINT * (run.length - 1))],
    { x, y } = LANTERN_VIEWS[view].at(p);
  return { x, y };
}
/**
 * Where a half melts into the other: the line round the half circle it ends
 * in, only where that would cross the ribbon.
 */
export function seamOf(view: number, pose: string, side: Side, half: Half) {
  const V = LANTERN_VIEWS[view],
    rungs = rungsOf(pose, side),
    mid = Math.round(JOINT * (rungs.length - 1)),
    edge = V.at(rungs[mid].half),
    // Never thinner than it is seen, however it leans at us.
    r = Math.max(4, Math.hypot(edge.x, edge.y)),
    [a, b] = [V.at(rungs[mid - 1].at), V.at(rungs[mid + 1].at)],
    long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    // Seen end on there is little of it, and so little to melt.
    seen = clamp((1.5 * long) / Math.hypot(long, b.z - a.z), 0.2, 1),
    joint = jointAt(view, pose, side),
    from = half === "root" ? { x: 0, y: 0 } : joint,
    along = (d: number) => ({
      x: joint.x - from.x + ((b.x - a.x) / long) * d,
      y: joint.y - from.y + ((b.y - a.y) / long) * d,
    });
  return half === "root"
    ? { ...along((r + 1.5) * seen), r: r * 0.8 * seen, core: 0.35 }
    : { ...along(-r * seen), r: (r + 5) * seen, core: 0.55 };
}
/** Its end, from its joint. */
export function endAt(view: number, pose: string, side: Side): Pt {
  const run = runOf(pose, side),
    joint = jointAt(view, pose, side),
    { x, y } = LANTERN_VIEWS[view].at(run[run.length - 2]);
  return { x: x - joint.x, y: y - joint.y };
}
/** How near its middle is to us: whether it goes before the lantern. */
export function nearness(view: number, pose: string, side: Side) {
  const run = runOf(pose, side),
    knot = knotAt(side);
  return LANTERN_VIEWS[view].at(add(knot, run[Math.round(run.length * 0.6)])).z;
}
export function paintRibbon(
  ctx: Ctx,
  view: number,
  side: Side,
  pose: string,
  half: Half,
  m: Materials,
) {
  const rungs = rungsOf(pose, side),
    last = rungs.length - 1,
    long = longOf(rungs.map(({ at }) => at)),
    // Laid a little past its half circle, which the silk is cut to.
    lap = wideAt(JOINT) * 1.3,
    [from, to] =
      half === "root"
        ? [0, Math.ceil((JOINT + lap / long) * last)]
        : [Math.floor((JOINT - lap / long) * last), last];
  const V = LANTERN_VIEWS[view],
    at = half === "root" ? { x: 0, y: 0 } : jointAt(view, pose, side);
  ctx.save();
  ctx.translate(-at.x, -at.y);
  paintStrap(
    ctx,
    rungs.slice(from, to + 1),
    V,
    silk(m, half, long, [from / last, to / last]),
  );
  ctx.restore();
  if (half === "root") bead(ctx, 0, 0, 5.6, m.gold);
}
