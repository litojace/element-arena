// Where Fawnfare's pieces turn, in art units, from the same geometry the
// drawing uses (anatomy.ts), and which joint each part hangs from.
import {
  forkRoot,
  HOOF_Y,
  legSpecs,
  STAGES,
  type LegSpec,
  type Stage,
  type View,
} from "./anatomy";
import { fawnDrawing } from "./drawing";
import { forkLength } from "./dress";

type Pt = [number, number];

/** What a part follows when the rig poses it. */
export type Joint =
  /** On the ground: the shadow. */
  | "ground"
  /** The body (breathing scales it about its middle). */
  | "body"
  /** A leg, turning about its top under the body. */
  | "leg"
  /** On the head: it turns about the top of the neck. */
  | "head"
  /** The ruff of leaves round the neck: between the body and the head. */
  | "ruff"
  /** The fork, on the head, a beat behind it. */
  | "fork"
  /** The neck (side view): from the body to the head. */
  | "neck"
  /** The bell-flower tail, swinging about its stalk. */
  | "tail";

const HEAD_PARTS = new Set([
  "ears",
  "ear",
  "earFar",
  "head",
  "cheeks",
  "mouth",
  "eyes",
  "brows",
]);
/** The joint a part hangs from. */
export function jointOf(part: string): Joint {
  if (part === "shadow") return "ground";
  if (part.startsWith("leg")) return "leg";
  if (part === "antlers") return "fork";
  if (part === "coat") return "ruff";
  if (part === "neck") return "neck";
  if (part === "tail") return "tail";
  if (part === "body") return "body";
  if (HEAD_PARTS.has(part)) return "head";
  throw Error(`fawnfare joints: no joint for the part "${part}"`);
}

/** A view's joints and anchors. */
export interface Joints {
  /** The ground under its middle: what the whole creature turns about. */
  ground: Pt;
  body: Pt;
  /** Where the hind end sits down (the side view's hip, the rump's floor). */
  seat: Pt;
  /** The top of the neck: the head and everything on it turn here. */
  head: Pt;
  /** The neck's root in the body (side view; the head's joint elsewhere). */
  neckRoot: Pt;
  tail: Pt;
  /** The fork's root, and its tips (where its rings and notes come from). */
  fork: Pt;
  forkTip: Pt;
  /** The middle of the mouth: where its hooves go when it hums. */
  mouth: Pt;
  legs: Record<string, LegSpec>;
}

const cache = new Map<string, Joints>();
/** A stage's joints in a view (worked out once). */
export function joints(stage: Stage, view: View): Joints {
  const key = `${stage}/${view}`;
  const known = cache.get(key);
  if (known) return known;
  const { ctx: c } = fawnDrawing(stage, view);
  const g = STAGES[stage];
  const { cx, cy, hx, hy, u, v } = c;
  const fork = forkRoot(c);
  const side = view === "left";
  const j: Joints = {
    ground: [100, HOOF_Y],
    body: side ? [cx, cy] : [100, cy],
    seat: side ? [cx + g.Bx * 0.62, cy + g.B * 0.85] : [100, cy + g.B * 0.9],
    head: side ? [hx + 6 * u, hy + 14 * v] : [100, hy + g.hry * 0.85],
    neckRoot: side
      ? [cx - g.Bx * 0.62, cy - g.B * 0.15]
      : [100, hy + g.hry * 0.85],
    tail: side
      ? [cx + g.Bx * 0.86, cy - g.B * 0.5 + 4]
      : [100, cy - g.B * 0.55 + 4],
    fork,
    forkTip: [fork[0], fork[1] - forkLength(stage, u)],
    mouth: side
      ? [hx - 41 * u, hy + 20.5 * v]
      : [100, hy + g.hry * 0.5 + 2.6 + 3 * u],
    legs: legSpecs(c),
  };
  cache.set(key, j);
  return j;
}
