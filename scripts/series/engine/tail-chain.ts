/**
 * A tail as a chain that bends: its root stays where the drawing has it, its
 * length and thickness never change. Lengths are in the body's own art units
 * from the root, x away from the body and y down; headings in degrees, 0
 * straight away from the body, 90 up.
 */
import type { Point } from "./arms";
import { ease } from "./time";
import { alongSpine } from "../../../apps/client/src/champion-redesign/kit";

export type Spine = readonly (readonly [x: number, y: number, half: number])[];
export interface Station {
  x: number;
  y: number;
  /** Half as thick as it is there. */
  half: number;
  /** Which way it goes on from there, in degrees. */
  heading: number;
}
/** How a scene holds a tail. */
export interface TailPose {
  /** Its headings from the root to the tip, evenly apart along it. */
  bends: readonly number[];
  /** Where what it lies on ends, in rig units out from its figure's foot: past
   *  that it hangs free. */
  edge?: number;
  /** Its flame's size against the game's: 0 is out. (A bead's is always 1.) */
  fire?: number;
  /** How much of its light a bead has, 1 if not told: it never goes out. */
  lit?: number;
  /** The way its tip goes, a second, whose fire is blown back by that: with
   *  the tail, in lengths of it (x out from the body, y down), and with the
   *  body, in the place's own units. */
  goes?: { own: Point; body: Point };
  /** What it is drawn on is itself turned afterwards, by so many degrees,
   *  clockwise: its fire burns upright in the picture all the same. */
  sheetTurns?: number;
  /** Its figure is laid over, by so many degrees to the picture's right, on a
   *  floor so many rig units under its foot, which its tail lies on. */
  laidOver?: { turn: number; under: number };
  /** Rolled up behind its back, as its figure turns from one view to another:
   *  its root and its feet's side are hidden there. */
  behindBack?: boolean;
}
/** What it lies on, in the chain's own units: how far under the root, and
 *  how far out that ends. */
export interface Ground {
  under: number;
  ends?: number;
  /** How far the chain's own picture is turned on it, in degrees, the way its
   *  headings are counted. */
  turn?: number;
}

const LINKS = 40;
/** How much later than its root a tip does as told, in seconds: 3 frames. */
export const TIP_LATE = 0.1;
const DEGREES = 180 / Math.PI;

/** Between `values`, evenly apart, at `share` of the way. (Headings that change
 *  evenly draw one smooth arc after the other.) */
function between(values: readonly number[], share: number) {
  const at = Math.min(1, Math.max(0, share)) * (values.length - 1),
    i = Math.min(values.length - 2, Math.floor(at)),
    k = at - i;
  if (values.length < 2) return values[0];
  return values[i] + (values[i + 1] - values[i]) * k;
}

/** A drawing's own spine as such a chain. */
export function chainOf(spine: Spine): Station[] {
  const fine = alongSpine(spine, 400),
    far = [0];
  for (let i = 1; i < fine.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y),
    );
  const [root] = fine,
    points = Array.from({ length: LINKS + 1 }, (_, n) => {
      const want = (far.at(-1)! * n) / LINKS,
        i = Math.max(
          0,
          far.findIndex((d) => d >= want - 1e-6),
        );
      return {
        x: fine[i].x - root.x,
        y: fine[i].y - root.y,
        half: fine[i].half,
      };
    });
  return points.map((it, i) => {
    const a = points[Math.min(i, LINKS - 1)],
      b = points[Math.min(i, LINKS - 1) + 1];
    return { ...it, heading: Math.atan2(a.y - b.y, b.x - a.x) * DEGREES };
  });
}
/** The headings a chain has, told at `count` places: its drawing's own pose. */
export const bendsOf = (chain: readonly Station[], count = 9) =>
  Array.from(
    { length: count },
    (_, i) => chain[Math.round((i * LINKS) / (count - 1))].heading,
  );

/** How low its lower side is there. */
export const lowestOf = ({ y, half, heading }: Omit<Station, "x">) =>
  y + half * Math.cos(heading / DEGREES);

/** The links laid end to end along those headings, its root so far `up`. */
function laid(rest: readonly Station[], headings: readonly number[], up = 0) {
  let at = { x: 0, y: -up };
  return headings.map((heading, i): Station => {
    const here = { ...at, half: rest[i].half, heading },
      next = rest[i + 1] ?? rest[i],
      // (Each link as long as its own: one held as drawn lies as drawn.)
      step = Math.hypot(next.x - rest[i].x, next.y - rest[i].y);
    at = {
      x: at.x + step * Math.cos(heading / DEGREES),
      y: at.y - step * Math.sin(heading / DEGREES),
    };
    return here;
  });
}
/** How a tail gives way to what it lies on: so many times over, each time so
 *  many degrees for an art unit too deep, by the links up to `ALONG` before
 *  the deep one and evened out over them, so that it bends and never folds. */
const GIVES = { times: 60, degrees: 1.1, along: 12 } as const;

/** Past a root that stays as drawn it comes free over so much of its length. */
const FREES = 0.25;

/** The same links with their picture turned by so many degrees. */
export function turned(chain: readonly Station[], by: number): Station[] {
  const [cos, sin] = [Math.cos(by / DEGREES), Math.sin(by / DEGREES)];
  return chain.map(({ x, y, half, heading }) => ({
    ...{ half, heading: heading + by },
    ...{ x: x * cos + y * sin, y: y * cos - x * sin },
  }));
}

/** The same tail held as `pose` says. What would go through the ground lies
 *  along it instead. */
export function posed(
  rest: readonly Station[],
  { bends }: Pick<TailPose, "bends">,
  ground?: Ground,
  still = 0,
): Station[] {
  const { turn = 0 } = ground ?? {};
  if (!turn) return posedUpright(rest, bends, ground, still);
  // (With its floor level, then back as its figure is turned.)
  const level = posedUpright(
    turned(rest, turn),
    bends.map((it) => it + turn),
    ground,
    still,
  );
  return turned(level, -turn);
}
function posedUpright(
  rest: readonly Station[],
  bends: readonly number[],
  ground?: Ground,
  /** This share of it, from the root, stays as it is drawn: it lies on the
   *  body there. */
  still = 0,
): Station[] {
  const free = rest.map((_, i) =>
      still ? ease(i / LINKS, still, still + FREES) : 1,
    ),
    told = rest.map(
      ({ heading }, i) =>
        heading + (between(bends, i / LINKS) - heading) * free[i],
    ),
    lifted = told.map(() => 0);
  if (!ground) return laid(rest, told);
  const { under, ends = Infinity } = ground,
    // Its root lies on the ground too when its body sits down on it: inside
    // the body, that much higher. (On a back it stays as drawn.)
    [{ half }] = rest,
    up = still
      ? 0
      : Math.max(0, lowestOf({ y: 0, half, heading: told[0] }) - under);
  let chain = laid(rest, told, up);
  for (let n = 0; n < GIVES.times; n++) {
    const deep = chain.map(({ x, y, half }) =>
      x < ends ? Math.max(0, y + half - under) : 0,
    );
    if (Math.max(...deep) < 0.1) break;
    deep.forEach((by, i) => {
      for (let back = 0; back < GIVES.along; back++) {
        // Most in the middle of the stretch, nothing at its ends.
        const share = Math.sin((Math.PI * (back + 1)) / (GIVES.along + 1));
        if (by && i > back)
          lifted[i - back - 1] += (GIVES.degrees * by * share ** 2) / 4;
      }
    });
    chain = laid(
      rest,
      told.map((it, i) => it + lifted[i] * free[i]),
      up,
    );
  }
  return chain;
}

/** What a tail does at `t` that follows `told` a moment late, its tip last. */
export function following(told: (t: number) => TailPose, t: number): TailPose {
  const { length } = told(t).bends;
  return {
    ...told(t),
    bends: Array.from({ length }, (_, i) => {
      const share = length > 1 ? i / (length - 1) : 0,
        then = told(t - TIP_LATE * share).bends;
      if (then.length !== length)
        throw new Error(
          `A tail told ${length} bends at ${t} s had ${then.length} a moment before`,
        );
      return then[i];
    }),
  };
}
