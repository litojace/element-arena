// The approved front face laid on a turned body: each point of the front
// picture goes to the skin behind it, round with the body, and back to the
// screen. What Blender renders (scripts/boss-redesign/face-blender), point by
// point, so a place never has to be read off a render and typed in.
import type { Bend } from "../kit/bent";
import type { Ctx } from "../kit/brush";
import { add, DEG, vec, type Pt, type Vec, type View } from "../kit/view";
import { outOf, type Field } from "./field";

export interface FrontFace {
  skin: Field;
  /** As the camera sees the body; the first is the front. */
  views: View[];
  /** Degrees the face slides round its body, back toward us, in each view. */
  slid?: number[];
  /** How far ahead the upright line lies that it slides round. */
  axis?: number;
}
export interface Laid extends Pt {
  /** 1 square to us, 0 on the outline, less round behind it. */
  facing: number;
}
/** Clear in front of any body. */
const CLEAR = 260;

/** From `from` along `way` until the skin. */
function hit(skin: Field, from: Vec, way: Vec, inside = false): Vec {
  let p = from;
  for (let i = 0, gone = 0; i < 160 && gone < CLEAR * 2; i++) {
    const off = skin(p.x, p.y, p.z) * (inside ? -1 : 1);
    if (off < 0.02) break;
    const step = Math.max(0.05, off * 0.7);
    gone += step;
    p = add(p, way, step);
  }
  return p;
}
/** The body's own direction that a view turns into `q`. */
const turnedBack = (view: View, q: Vec): Vec => {
  const [x, y, z] = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)].map((axis) => {
    const t = view.turn(axis);
    return t.x * q.x + t.y * q.y + t.z * q.z;
  });
  return vec(x, y, z);
};
/** Where a place of the front picture shows in each view. */
export function laidOn({ skin, views, slid = [], axis = 0 }: FrontFace) {
  const ahead = turnedBack(views[0], vec(0, 0, -1)),
    known = new Map<string, Vec>();
  function skinBehind(at: Pt): Vec {
    const key = `${at.x.toFixed(2)},${at.y.toFixed(2)}`;
    let p = known.get(key);
    if (!p)
      known.set(
        key,
        (p = hit(skin, turnedBack(views[0], vec(at.x, -at.y, CLEAR)), ahead)),
      );
    return p;
  }
  return (view: number, at: Pt): Laid => {
    let p = skinBehind(at);
    if (slid[view]) {
      const round = Math.atan2(p.x, p.z - axis) - slid[view] * DEG;
      p = hit(
        skin,
        vec(0, p.y, axis),
        vec(Math.sin(round), 0, Math.cos(round)),
        true,
      );
    }
    const V = views[view],
      { x, y } = view ? V.at(p) : at;
    return { x, y, facing: V.turn(outOf(skin, p.x, p.y, p.z, 1)).z };
  };
}
export type OnFront = ReturnType<typeof laidOn>;

/** A place beside `middle`, or where the outline cuts off the way to it. */
function inSight(on: OnFront, view: number, middle: Pt, by: Pt): Laid {
  const way = Math.sign(by.x) || 1;
  for (let x = by.x; ; x -= way * 0.5) {
    const p = on(view, { x: middle.x + x, y: middle.y + by.y });
    if (p.facing > 0.06 || x * way <= 0) return p;
  }
}
/** How a small drawing lies on the skin there: its middle, and where a step
 *  across it and a step down it go. Two eyes so laid line up with each other. */
export interface Lying extends Pt {
  across: Pt;
  down: Pt;
}
export function lieOn(
  on: OnFront,
  view: number,
  at: Pt,
  { w, h }: { w: number; h: number },
): Lying {
  if (!view) return { ...at, across: { x: 1, y: 0 }, down: { x: 0, y: 1 } };
  const [l, r] = [-w, w].map((x) => inSight(on, view, at, { x, y: 0 })),
    [t, b] = [-h, h].map((y) => on(view, { x: at.x, y: at.y + y }));
  return {
    x: (l.x + r.x) / 2,
    y: on(view, at).y,
    across: { x: (r.x - l.x) / (2 * w), y: (r.y - l.y) / (2 * w) },
    down: { x: (b.x - t.x) / (2 * h), y: (b.y - t.y) / (2 * h) },
  };
}
/** From here on, draw about the origin as it is from the front: it shows as it lies. */
export const layOn = (ctx: Ctx, { x, y, across, down }: Lying) =>
  ctx.transform(across.x, across.y, down.x, down.y, x, y);
/** A feature with less than this of its width in sight is round the corner. */
export const SLIVER = 0.2;
/**
 * Bends a drawing made about `middle` of the front as the body turns it. What
 * would go round behind the outline stays on it.
 */
export function bendOn(on: OnFront, view: number, middle: Pt): Bend {
  const home = on(view, middle);
  return (by) => {
    const { x, y } = inSight(on, view, middle, by);
    return { x: x - home.x, y: y - home.y };
  };
}
