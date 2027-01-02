// Where Fawnfare's pieces turn, in art units, from the same geometry the
// drawing uses (anatomy.ts), and which joint each part hangs from.
import {
  context,
  earSpecs,
  forkRoot,
  HOOF_Y,
  neckEnds,
  type Stage,
  type View,
} from "./anatomy";
import {
  BODY_PLANS,
  SIDE_MIDDLE,
  type BodyPlan,
  type Sagittal,
} from "./body-plan";
import { drawingPrefix, shadowStanding } from "./drawing";
import { chime, forkLength } from "./dress";

type Pt = [number, number];

/** What a part follows when the rig poses it. */
export type Joint =
  /** On the ground: the shadow. */
  | "ground"
  /** The body (breathing scales it about its middle). */
  | "body"
  /** A leg: its bones and hoof follow its joints (legs.ts). */
  | "leg"
  /** On the head: it turns about the top of the neck. */
  | "head"
  /** An ear, on the head, about its own root. */
  | "ear"
  /** The ruff of leaves round the neck, just under the head. */
  | "ruff"
  /** The fork, on the head, a beat behind it. */
  | "fork"
  /** The neck: from the shoulders to the head. */
  | "neck"
  /** The bell-flower tail, swinging about its stalk. */
  | "tail";

const JOINTS: Record<string, Joint> = {
  shadow: "ground",
  body: "body",
  tail: "tail",
  neck: "neck",
  neckColor: "neck",
  coat: "ruff",
  antlers: "fork",
  earL: "ear",
  earR: "ear",
  earNear: "ear",
  earFar: "ear",
  head: "head",
  cheeks: "head",
  mouth: "head",
  eyes: "head",
  brows: "head",
  legForeL: "leg",
  legForeR: "leg",
  legHindL: "leg",
  legHindR: "leg",
};
/** The joint a part hangs from. */
export function jointOf(part: string): Joint {
  const joint = JOINTS[part];
  if (!joint) throw Error(`fawnfare joints: no joint for the part "${part}"`);
  return joint;
}

/** A view's joints and anchors. */
export interface Joints {
  plan: BodyPlan;
  /** The ground under its middle: what the whole creature stands on. */
  ground: Pt;
  body: Pt;
  /** The top of the neck: the head and everything on it turn here. */
  head: Pt;
  /** The middle of the skull. */
  skull: Pt;
  /** The neck's root in the shoulders. */
  neckRoot: Pt;
  tail: Pt;
  ears: Record<string, Pt>;
  /** The fork's root, and its tips (where its rings and notes come from). */
  fork: Pt;
  forkTip: Pt;
  /** The middle of the mouth. */
  mouth: Pt;
  /** The lowest of its chin. */
  chin: Pt;
  /** Its shadow as it stands: its middle and half its width. */
  shadow: { at: number; half: number };
  /** The body's middle and the neck's two ends seen from the side: what
   *  every view's moves are worked out on. */
  inside: { body: Sagittal; neckRoot: Sagittal; head: Sagittal };
}

const sagittal = ([x, y]: Pt): Sagittal => ({
  f: SIDE_MIDDLE - x,
  h: HOOF_Y - y,
});

const cache = new Map<string, Joints>();
/** A stage's joints in a view (worked out once). */
export function joints(stage: Stage, view: View): Joints {
  const key = `${stage}/${view}`;
  const known = cache.get(key);
  if (known) return known;
  const c = context(chime, stage, view, drawingPrefix(stage, view));
  const fromSide =
    view === "left"
      ? c
      : context(chime, stage, "left", drawingPrefix(stage, "left"));
  const neck = neckEnds(c);
  const insideNeck = neckEnds(fromSide);
  const { g, cx, cy, hx, hy, u, v } = c;
  const fork = forkRoot(c);
  const side = view === "left";
  const j: Joints = {
    plan: BODY_PLANS[stage],
    ground: [100, HOOF_Y],
    body: side ? [cx, cy] : [100, cy],
    head: neck.top,
    skull: [hx, hy],
    neckRoot: neck.root,
    tail: side
      ? [cx + g.Bx * 0.88, cy - g.B * 0.62 + 4]
      : [100, cy - g.B * 0.66 + 4],
    ears: Object.fromEntries(
      Object.entries(earSpecs(c)).map(([name, { at }]) => [name, at]),
    ),
    fork,
    forkTip: [fork[0], fork[1] - forkLength(stage, u)],
    mouth: side
      ? [hx - 41 * u, hy + 20.5 * v]
      : [100, hy + g.hry * 0.5 + 2.6 + 3 * u],
    chin: side ? [hx - 10 * u, hy + 28.5 * v] : [100, hy + g.hry],
    shadow: shadowStanding(c, view),
    inside: {
      body: sagittal([fromSide.cx, fromSide.cy]),
      neckRoot: sagittal(insideNeck.root),
      head: sagittal(insideNeck.top),
    },
  };
  cache.set(key, j);
  return j;
}

/** Every number of `a` moved `k` of the way to the same one of `b`. */
function between<T>(a: T, b: T, k: number): T {
  if (typeof a === "number") return (a + ((b as number) - a) * k) as T;
  if (Array.isArray(a))
    return a.map((v, i) => between(v, (b as T[])[i], k)) as T;
  return Object.fromEntries(
    Object.entries(a as object).map(([key, v]) => [
      key,
      between(v, (b as Record<string, unknown>)[key], k),
    ]),
  ) as T;
}

/** The joints of a body `mix` of the way from one stage to another (0–1). */
export const jointsBetween = (
  from: Stage,
  to: Stage,
  view: View,
  mix: number,
) =>
  from === to || mix <= 0
    ? joints(from, view)
    : between(joints(from, view), joints(to, view), Math.min(1, mix));
