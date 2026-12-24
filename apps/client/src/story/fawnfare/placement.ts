// Where each of Fawnfare's pieces goes for a pose: a pure function, so the
// rig only copies its numbers onto images. Every piece is drawn in the
// 200-unit art box and placed by its pivot (the joint it turns about):
// at rest, each piece sits exactly where the approved drawing has it.
import type { Stage, View } from "./anatomy";
import { FACES } from "./face";
import { joints, jointOf, type Joints } from "./joints";
import { folded, raised, stageArt } from "./pieces";
import type { LegPose, Pose } from "./poses";

type Pt = [number, number];

/** One piece, placed. Positions in art units from the ground's middle. */
export interface Placement {
  part: string;
  frame: string;
  /** The point of the piece's drawing (art units) it turns about. */
  pivot: Pt;
  x: number;
  y: number;
  /** Radians, clockwise on screen. */
  rot: number;
  sx: number;
  sy: number;
}

/** The right view is the left one mirrored. */
export type Facing = View | "right";
/** The view drawn for a facing. */
export const drawnView = (facing: Facing): View =>
  facing === "right" ? "left" : facing;

const turn = (p: Pt, about: Pt, a: number): Pt => {
  if (!a) return p;
  const c = Math.cos(a),
    s = Math.sin(a);
  const dx = p[0] - about[0],
    dy = p[1] - about[1];
  return [about[0] + dx * c - dy * s, about[1] + dx * s + dy * c];
};
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const angle = (v: Pt) => Math.atan2(v[1], v[0]);
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const between = (a: Pt, b: Pt, k: number): Pt => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
];
const length = (v: Pt) => Math.hypot(v[0], v[1]) || 1;

/** Its brow, this far from the root of the buds to the mouth. */
const BROW = 0.4;
/**
 * A neck reaching all the way out: this much thicker; the ruff this far up
 * it, over its middle by this much (art units) and as much wider.
 */
const NECK = { thicker: 1.2, ruff: { along: 0.92, over: 5, wider: 1.25 } };
/** How far a raised leg may stretch or shrink to reach. */
const REACH: [number, number] = [0.8, 1.2];

/** Each piece of a view placed for a pose, back to front, and its anchors. */
export function placeFawn(stage: Stage, facing: Facing, pose: Pose) {
  const view = drawnView(facing);
  const art = stageArt(stage);
  const j = joints(stage, view);
  const { root, body, head } = pose;
  // The face's own tilt turns the head in the front view (face.ts).
  const headRot =
    head.rot +
    (view === "down" ? (FACES[pose.expression].tilt * Math.PI) / 180 : 0);
  const B = (p: Pt) => add(turn(p, j.seat, body.rot), [body.dx, body.dy]);
  const H = (p: Pt) => B(add(turn(p, j.head, headRot), [head.dx, head.dy]));
  const placements: Placement[] = [];
  const raisedLast: Placement[] = [];
  const put = (
    part: string,
    pivot: Pt,
    at: Pt,
    rot: number,
    sx = 1,
    sy = 1,
    frame = art.frameOf(
      view,
      part,
      part === "eyes" ? pose.eyes : pose.expression,
    ),
    list = placements,
  ) => {
    if (frame)
      list.push({ part, frame, pivot, x: at[0], y: at[1], rot, sx, sy });
  };
  // The neck, from its root in the body to the head, wherever that has gone.
  const neckFrom = B(j.neckRoot),
    neckNow = sub(H(j.head), neckFrom),
    neckWas = sub(j.head, j.neckRoot);
  const neckTurn = angle(neckNow) - angle(neckWas);
  for (const part of art.order[view]) {
    switch (jointOf(part)) {
      case "ground":
        put(part, j.ground, add(j.ground, [root.dx, root.dy]), 0);
        break;
      case "body":
        put(part, j.body, B(j.body), body.rot, body.sx, body.sy);
        break;
      case "head":
        put(part, j.head, H(j.head), body.rot + headRot);
        break;
      case "fork":
        put(part, j.fork, H(j.fork), body.rot + headRot + pose.fork);
        break;
      case "ruff": {
        // Between the body and the head: it follows the head half way, or
        // sits round a neck that reaches out.
        const under = B(add(j.head, [head.dx * 0.8, head.dy * 0.8]));
        const up = length(neckNow);
        const round = add(between(neckFrom, H(j.head), NECK.ruff.along), [
          (-neckNow[1] / up) * NECK.ruff.over,
          (neckNow[0] / up) * NECK.ruff.over,
        ]);
        const rot = body.rot + headRot * 0.5;
        const wide = 1 + (NECK.ruff.wider - 1) * pose.reach;
        put(
          part,
          j.head,
          between(under, round, pose.reach),
          rot + (neckTurn - rot) * pose.reach,
          wide,
          wide,
        );
        break;
      }
      case "tail":
        put(part, j.tail, B(j.tail), body.rot + pose.tail);
        break;
      case "neck": {
        const long = length(neckNow) / length(neckWas);
        // (Its drawing leans: about square, so one scale fits both ways.)
        const thick = 1 + (NECK.thicker - 1) * pose.reach;
        put(part, j.neckRoot, neckFrom, neckTurn, long * thick, long * thick);
        break;
      }
      case "leg": {
        const legPose: LegPose = pose.legs[part] ?? {
          kind: "plant",
          dx: 0,
          lift: 0,
        };
        placeLeg(part, legPose);
        break;
      }
    }
  }
  function placeLeg(part: string, l: LegPose) {
    const spec = j.legs[part];
    const top = B(spec.top);
    const hoof: Pt = [spec.hoofX, spec.hoofY];
    const was = sub(hoof, spec.top);
    if (l.kind === "hidden") return;
    if (l.kind === "fold") {
      // Upright whatever the body's lean, stretched so the hoof rests on
      // the ground: its top stays under the thigh.
      const sy = (spec.hoofY - top[1]) / (spec.hoofY - spec.top[1]);
      put(
        part,
        spec.top,
        top,
        0,
        1,
        sy,
        art.frameOf(view, folded(part), pose.expression),
      );
      return;
    }
    if (l.kind === "turn") {
      put(part, spec.top, top, body.rot + l.rot, 1, l.sy);
      return;
    }
    const target =
      l.kind === "plant" ? add(hoof, [l.dx, -l.lift]) : add(H(j.mouth), l.by);
    const now = sub(target, top);
    let s = length(now) / length(was);
    if (l.kind === "reach") s = Math.min(REACH[1], Math.max(REACH[0], s));
    const rot = angle(now) - angle(was);
    if (l.kind === "plant") put(part, spec.top, top, rot, 1, s);
    else
      put(
        part,
        spec.top,
        top,
        rot,
        1,
        s,
        art.frameOf(view, raised(part), pose.expression),
        raisedLast,
      );
  }
  // Raised legs are in front of everything, the far one first.
  const mirror = facing === "right";
  const all = [...placements, ...raisedLast];
  const anchor = (p: Pt) => {
    const a = rooted({ ...ANCHOR, x: p[0], y: p[1] }, j, root, mirror);
    return { x: a.x, y: a.y };
  };
  const tip = turn(j.forkTip, j.fork, pose.fork);
  return {
    pieces: all.map((p) => rooted(p, j, root, mirror)),
    /** Where its rings and notes start, its head, its mouth and the brow it bumps with. */
    anchors: {
      forkTip: anchor(H(tip)),
      head: anchor(H(j.head)),
      mouth: anchor(H(j.mouth)),
      brow: anchor(H(between(j.fork, j.mouth, BROW))),
    },
  };
}
const ANCHOR: Placement = {
  part: "anchor",
  frame: "",
  pivot: [0, 0],
  x: 0,
  y: 0,
  rot: 0,
  sx: 1,
  sy: 1,
};

/** The whole creature's move, and the mirror for the right view. */
function rooted(
  p: Placement,
  j: Joints,
  root: Pose["root"],
  mirror: boolean,
): Placement {
  // The shadow stays flat on the ground (its move is in its place already).
  const at: Pt =
    p.part === "shadow"
      ? [p.x, p.y]
      : add(turn([p.x, p.y], j.ground, root.rot), [root.dx, root.dy]);
  const x = at[0] - j.ground[0],
    y = at[1] - j.ground[1];
  const rot = p.part === "shadow" ? 0 : p.rot + root.rot;
  return mirror
    ? { ...p, x: -x, y, rot: -rot, sx: -p.sx }
    : { ...p, x, y, rot };
}
