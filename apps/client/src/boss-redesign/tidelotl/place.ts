// Where a feature of the head shows in each view: its point on the skin, how
// squarely it faces us, and how much of its width is left.
import { depthAt, surfaceAt } from "../kit/solid";
import { vec, viewAt, type Pt, type Vec } from "../kit/view";
import { HEAD, HEAD_VIEWS } from "./shape";

export interface Placed extends Pt {
  /** 1 square to us, 0 edge-on, less when it faces away. */
  facing: number;
  /** The share of its width across that shows, and how much its line tilts. */
  wide: number;
  tilt: number;
}
/** Seen level, from straight ahead: x and y are the head's own. */
const AHEAD = {
  ...viewAt(0),
  turn: (v: Vec) => v,
  at: (p: Vec) => vec(p.x, -p.y, p.z),
};
const known = new Map<string, { p: Vec; n: Vec }>();
/** The skin's own point in front of (x, y). */
export function skinAt(x: number, y: number) {
  const key = `${x.toFixed(2)},${y.toFixed(2)}`;
  let it = known.get(key);
  if (!it) known.set(key, (it = surfaceAt(HEAD, AHEAD, x, -y)));
  return it;
}
export function onHead(view: number, x: number, y: number): Placed {
  const V = HEAD_VIEWS[view],
    { p, n } = skinAt(x, y),
    at = V.at(p),
    l = Math.hypot(n.x, n.z) || 1,
    across = V.turn(vec(n.z / l, 0, -n.x / l));
  return {
    x: at.x,
    y: at.y,
    facing: V.turn(n).z,
    wide: Math.hypot(across.x, across.y),
    tilt: Math.atan2(-across.y, across.x),
  };
}

/** The skin's point out from the head's middle along `d`, and its way out there. */
export function skinAlong(d: Vec) {
  let [inner, outer] = [20, 160];
  const at = (r: number) => vec(d.x * r, d.y * r, d.z * r);
  for (let i = 0; i < 16; i++) {
    const mid = (inner + outer) / 2;
    if (depthAt(HEAD, at(mid)).depth >= 1) inner = mid;
    else outer = mid;
  }
  const p = at(inner);
  return { p, n: depthAt(HEAD, p).out };
}
