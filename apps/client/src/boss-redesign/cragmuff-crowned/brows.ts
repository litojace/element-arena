// Its brows: each a few tufts of cream wool that grow from the nose outward and
// lie on the lid, heavy when it is cross.
import { inside, line, through, type Ctx } from "../kit/brush";
import { alpha, clamp } from "../kit/color";
import type { Eye } from "../kit/eye";
import type { Pt } from "../kit/view";
import type { Stuff } from "./palette";

/** A lock of a brow, in its eye's own sizes: along it from the nose outward, and up. */
interface Tuft {
  from: Pt;
  bend: Pt;
  to: Pt;
  /** How thick at its root, its middle, and its tip. */
  thick: [number, number, number];
}
/** Lying on the lid, as when it is furious. The furthest back first. */
const BROW: Tuft[] = [
  {
    from: { x: 0, y: 1.05 },
    bend: { x: 0.75, y: 1.7 },
    to: { x: 1.02, y: 2.5 },
    thick: [0.2, 0.24, 0.01],
  },
  {
    from: { x: 0, y: 0.92 },
    bend: { x: 0.95, y: 1.3 },
    to: { x: 1.58, y: 1.74 },
    thick: [0.22, 0.22, 0.01],
  },
  {
    from: { x: -1.08, y: 0.22 },
    bend: { x: 0.05, y: 1.18 },
    to: { x: 1.42, y: 2.2 },
    thick: [0.26, 0.4, 0.01],
  },
  // The end by his nose turns up.
  {
    from: { x: -0.8, y: 0.34 },
    bend: { x: -1.3, y: 0.1 },
    to: { x: -1.5, y: 0.7 },
    thick: [0.24, 0.17, 0.01],
  },
];
/** How high its end by the nose and its outer end are over their place on the lid. */
export type Lift = [nose: number, outer: number];
const STEPS = 22;
/** Where a place beside the eye shows round the head, and how squarely. */
export type Round = (by: Pt) => Pt & { facing: number };
/** Hair this square to us or less is going round the head's edge. */
const EDGE = 0.16;
/** The middle of a tuft and how thick it is, from its root to its tip: as from
 *  the front, or `round` the head as far as we see it. */
function spineOf(
  { at, w, h, out }: Eye,
  { from, bend, to, thick }: Tuft,
  [nose, outer]: Lift,
  round?: Round,
) {
  const raised = (x: number) => nose + (outer - nose) * clamp((x + 1) / 2.2),
    mix = (a: number, b: number, c: number, t: number) =>
      a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t,
    flat = (t: number): Pt => {
      const x = mix(from.x, bend.x, to.x, t);
      return {
        x: at.x + x * w * out,
        y: at.y - mix(from.y, bend.y, to.y, t) * h - raised(x),
      };
    },
    steps = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS),
    gone = round ? steps.findIndex((t) => round(flat(t)).facing < EDGE) : -1,
    reach = gone < 0 ? 1 : steps[Math.max(0, gone - 1)];
  return steps.map((t) => {
    const { x, y } = round ? round(flat(t * reach)) : flat(t);
    return { x, y, r: mix(thick[0], thick[1] * 1.3, thick[2], t) * h };
  });
}
/** How far across the screen to our right a brow goes. */
export const browEnds = (eye: Eye, round?: Round) =>
  Math.max(
    ...BROW.flatMap((tuft) =>
      spineOf(eye, tuft, [0, 0], round).map(({ x }) => x),
    ),
  );
function tuftShape(eye: Eye, tuft: Tuft, lift: Lift, round?: Round) {
  const spine = spineOf(eye, tuft, lift, round),
    edge = (side: 1 | -1) =>
      spine.map(({ x, y, r }, i) => {
        const a = spine[Math.max(0, i - 1)],
          b = spine[Math.min(STEPS, i + 1)],
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        return {
          x: x - ((b.y - a.y) / l) * r * side,
          y: y + ((b.x - a.x) / l) * r * side,
        };
      }),
    shape = new Path2D();
  // Its root is round.
  const { x, y, r } = spine[0],
    [first] = edge(1),
    start = Math.atan2(first.y - y, first.x - x),
    root = Array.from({ length: 9 }, (_, i) => {
      const a = start + (Math.PI * (9 - i)) / 9;
      return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
    });
  [...edge(1), ...edge(-1).reverse(), ...root].forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();
  return { shape, spine };
}
export function paintBrow(
  ctx: Ctx,
  eye: Eye,
  lift: Lift,
  m: Stuff,
  round?: Round,
) {
  const tufts = BROW.map((tuft) => tuftShape(eye, tuft, lift, round));
  ctx.lineJoin = "round";
  for (const { shape } of tufts) line(ctx, shape, m.line, 3.4);
  for (const { shape, spine } of tufts) {
    ctx.fillStyle = m.cream[4];
    ctx.fill(shape);
    inside(ctx, shape, () => {
      // Shaded under, and combed along.
      const lay = (off: number, color: string, wide: number) =>
        line(
          ctx,
          through(spine.map(({ x, y, r }) => ({ x, y: y + r * off }))),
          color,
          wide,
        );
      lay(1, alpha(m.cream[1], 0.75), 3.4);
      lay(0.35, alpha(m.cream[2], 0.9), 0.9);
      lay(-0.25, alpha(m.cream[2], 0.8), 0.8);
      lay(-0.75, m.cream[5], 1.8);
    });
  }
}
