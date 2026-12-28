import type { Hold } from "../../boss-redesign/twins-umbrella/shape";
import { faded } from "./pens";
import { disc, limb, solidShape, type G, type Pt, type Stage } from "./shapes";
import { umbrellaFace, type Mood } from "./umbrella-face";
import {
  BRASS,
  heldAt,
  POLES,
  type ClothForm,
  type Tones,
  type Twin,
  type TwinPen,
} from "./umbrella-forms";

/**
 * The Storm Twins small, Fizz and Crackle the two umbrellas, for the feat Twin
 * Spark and the Lightning-strike entrance. Each effect moves them its own way;
 * only the two are shared.
 */
/** How a twin is at one moment. */
export interface Pose {
  /** Where it turns about: its balance, a hand under the cloth. */
  at: Pt;
  size: number;
  lean: number;
  /** 0 to 1: squashed from its tip, as by a bump. */
  hit: number;
  mood: Mood;
  /** How strongly it shows, 0 to 1. */
  shown: number;
  /** How far its light reaches round it, of the usual. */
  light?: number;
  /** Its cloth `k` of the way from its own hold to this one. */
  held?: { hold: Hold; k: number };
}
/** How long a unit is on the screen for its thinnest lines to read. */
const FINE = 0.75;

/** Where a point of its body is from its balance. */
function turnedBy(
  { size, lean, hit }: Pick<Pose, "size" | "lean" | "hit">,
  { x, y }: Pt,
): Pt {
  const across = x * (1 + 0.12 * hit) * size,
    along = y * (1 - 0.16 * hit) * size,
    [c, s] = [Math.cos(lean), Math.sin(lean)];
  return { x: across * c - along * s, y: across * s + along * c };
}
/** Its crook's bowl, where a rope lies, or its rod's tip. */
export type Spot = "hook" | "tip";
/** Where one of its spots is in the scene. */
export function spotOf(o: Twin, pose: Pose, spot: Spot): Pt {
  const p = turnedBy(pose, POLES[o.pre][spot]);
  return { x: pose.at.x + p.x, y: pose.at.y + p.y };
}
/** Where it has to be for one of its spots to be at `to`. */
export function putAt(
  o: Twin,
  pose: Pick<Pose, "size" | "lean" | "hit">,
  spot: Spot,
  to: Pt,
): Pt {
  const p = turnedBy(pose, POLES[o.pre][spot]);
  return { x: to.x - p.x, y: to.y - p.y };
}

export function umbrellaTwin(
  canvas: G,
  s: Stage,
  o: Twin,
  pose: Pose,
  plain: boolean,
) {
  const { at, size, shown, light = 1, held } = pose;
  if (shown <= 0.02) return;
  const pen: TwinPen = {
      g: faded(canvas, shown),
      at: (p) => {
        const q = turnedBy(pose, p);
        return s.at({ x: at.x + q.x, y: at.y + q.y });
      },
      u: s.u * size,
      plain,
      fine: !plain && s.u * size > FINE,
    },
    cloth = heldAt(o.pre, held?.hold ?? "own", held?.k ?? 0, plain),
    // Blown inside out, its rod stands in the cloth and not on it.
    blown = held?.hold === "blown" && held.k > 0.5,
    heart = pen.at({ x: 0, y: -10 });
  pen.g.fillStyle(o.base, plain ? 0.1 : 0.06);
  for (const r of plain ? [36, 30] : [41, 38, 35, 32, 29])
    disc(pen.g, heart.x, heart.y, r * light * pen.u);
  inside(pen, o, cloth);
  pole(pen, o);
  if (blown) rod(pen, o);
  outside(pen, o, cloth);
  if (!blown) rod(pen, o);
  umbrellaFace(pen, o, pose.mood, cloth);
}

/** A round stick along `line`, lit down its left. */
function stick(
  { g, at, u, plain }: TwinPen,
  line: Pt[],
  half: number,
  { base, lit }: Tones,
  ink: number,
  n: number,
) {
  solidShape(g, limb(line, () => half, n).map(at), base, ink, 1.4 * u);
  if (plain) return;
  const glint = limb(line, () => half * 0.3, n).map((p) =>
    at({ x: p.x - half * 0.4, y: p.y - half * 0.2 }),
  );
  g.fillStyle(lit, 0.9).fillPoints(glint, true);
}
/** One straight line of gold from its crown to its carved crook. */
function pole(pen: TwinPen, o: Twin) {
  const { pole, crook } = POLES[o.pre],
    { g, at, u, plain } = pen,
    end = at(crook[crook.length - 1]);
  stick(pen, pole, 1.6, BRASS, o.ink, 3);
  g.fillStyle(o.ink);
  disc(g, end.x, end.y, 3.6 * u);
  stick(pen, crook, 2.4, o.wood, o.ink, plain ? 8 : 14);
  g.fillStyle(o.wood.base);
  disc(g, end.x, end.y, 2.3 * u);
}
/** The rod its current leaves by: a spike with a bead on it. */
function rod({ g, at, u, plain }: TwinPen, o: Twin) {
  const { rod } = POLES[o.pre],
    bead = at(rod[rod.length - 1]);
  solidShape(
    g,
    limb(rod, (k) => 2.7 - 1.7 * k, 4).map(at),
    BRASS.base,
    o.ink,
    1.4 * u,
  );
  g.fillStyle(o.ink);
  disc(g, bead.x, bead.y, 3.7 * u);
  g.fillStyle(BRASS.base);
  disc(g, bead.x, bead.y, 2.4 * u);
  if (plain) return;
  g.fillStyle(BRASS.lit);
  disc(g, bead.x - 0.7 * u, bead.y - 0.7 * u, 1 * u);
}
/** Its lining, seen past the hem. */
function inside({ g, at, u }: TwinPen, o: Twin, { hem, back }: ClothForm) {
  solidShape(g, [...hem, ...back.slice(1, -1)].map(at), o.deep, o.ink, 1.4 * u);
}
/** Its cloth: lit from the upper left, a seam over each wire, a knob on it. */
function outside(
  { g, at, u, plain, fine }: TwinPen,
  o: Twin,
  { sides, hem, wires, knobs, dim, glint }: ClothForm,
) {
  solidShape(
    g,
    [...sides, ...hem.slice(1, -1)].map(at),
    o.base,
    o.ink,
    1.8 * u,
  );
  g.fillStyle(o.shade, 0.8).fillPoints(dim.map(at), true);
  g.fillStyle(o.lit, 0.9).fillPoints(glint.map(at), true);
  if (fine) {
    g.lineStyle(1.1 * u, o.shade);
    for (const wire of wires) g.strokePoints(wire.map(at));
  }
  for (const knob of knobs) {
    const p = at(knob);
    g.fillStyle(o.ink);
    disc(g, p.x, p.y, 2.5 * u);
    g.fillStyle(plain ? BRASS.base : BRASS.lit);
    disc(g, p.x, p.y, 1.4 * u);
  }
}
