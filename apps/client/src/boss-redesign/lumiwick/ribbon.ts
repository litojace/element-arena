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
/** Its halves overlap by this share of its run, so no gap opens as it bends. */
const LAP = 0.13;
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
/** The strip's color; `from`, `to`: the share of the run this piece is. */
function silk(m: Materials, from: number, to: number) {
  const red = tones(m.ribbon),
    gold = tones(m.gold);
  return ({ s: here, u, w, light, face }: StrapSkin): Rgb | null => {
    const s = from + here * (to - from),
      end = 1 - Math.abs(u) ** 1.6 * POINT - s;
    if (end < 0) return null;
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
/** Where a half melts into the other: its cut end, so neither's edge shows. */
export function seamOf(view: number, pose: string, side: Side, half: Half) {
  const run = runOf(pose, side),
    [from, past] =
      half === "root"
        ? [{ x: 0, y: 0 }, JOINT + LAP]
        : [jointAt(view, pose, side), JOINT - LAP],
    { x, y } = LANTERN_VIEWS[view].at(run[Math.round(past * (run.length - 1))]);
  return { x: x - from.x, y: y - from.y, r: half === "root" ? 8 : 9 };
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
    joint = Math.round(JOINT * last),
    lap = Math.round(LAP * last),
    [from, to] = half === "root" ? [0, joint + lap] : [joint - lap, last];
  const V = LANTERN_VIEWS[view],
    at = half === "root" ? { x: 0, y: 0 } : jointAt(view, pose, side);
  ctx.save();
  ctx.translate(-at.x, -at.y);
  paintStrap(
    ctx,
    rungs.slice(from, to + 1),
    V,
    silk(m, from / last, to / last),
  );
  ctx.restore();
  if (half === "root") bead(ctx, 0, 0, 5.6, m.gold);
}
