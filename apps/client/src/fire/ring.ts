// A ring of fire: one low wall in perspective. A low fire runs all the way
// round it without a gap; out of that rise flames of every size, bare stretches
// between them, and a few tall licks that travel round. All of it burns inside
// of its edge, so the edge reads.
import { solidity } from "../boss-skills/kit/stage";
import type { Fx } from "../fx-engine";
import { hash, TAU } from "../fx-kits";
import { smoothstep } from "../animation/fade-curves";
import { flamesTogether, type Flame } from "./burning";
import type { FireTones } from "./tones";

export interface Ring {
  x: number;
  y: number;
  /** Its true edge, a circle: nothing stands on it or past it, but tips behind it. */
  r: number;
  /** How tall its flames are (px), and how much of that now (0 to 1). */
  tall: number;
  high?: number;
  /** How far apart they rise (px). */
  apart: number;
  /** Without the low fire that joins them: they stand on what burns itself. */
  bare?: boolean;
  seed: number;
  time: number;
  tones: FireTones;
  alpha?: number;
  /** How much of its height a flame at (x, y) may have: 0 leaves it out. */
  room?: (x: number, y: number) => number;
  /** No flame rises above this height on the screen (its y): words are there. */
  ceiling?: number;
  /** What stands at `y` is drawn over. */
  depth?: (y: number) => number;
  /** Who must be seen through what burns in front of them. */
  people?: Iterable<{ x: number; y: number }>;
}
interface Spot {
  /** Its way round (radians). */
  a: number;
  seed: number;
  /** 0 to 1 as it comes in between two that were there before it. */
  grown: number;
}
/**
 * Places evenly round a ring, at least `apart` px from one another. As it
 * grows the ones there are stay, and new ones rise between them: never a jump.
 */
export function placesRound(r: number, apart: number) {
  const level = Math.max(0, Math.log2((TAU * Math.max(1, r)) / apart / 6)),
    whole = Math.floor(level),
    count = 6 * 2 ** whole,
    young = smoothstep(0, 0.45, level - whole);
  return {
    /** From one to the next, by how far the new ones have come (px). */
    gap: ((TAU * r) / count) * (whole ? 2 - young : 1),
    spots: Array.from({ length: count }, (_, i): Spot => ({
      // Turned by as much whatever the count, or all would jump as it doubles.
      a: (i / count) * TAU + 0.3,
      seed: hash((i * 8192) / count) * 97,
      grown: whole && i % 2 ? young : 1,
    })),
  };
}
/**
 * How a wall's flame stands at `a`, by its share of width and height: on the
 * ring's sides the wall runs away from the eye, so its flames are slim there
 * and each covers the foot of the one behind.
 */
const onWall = (a: number) => {
  const side = Math.abs(Math.cos(a)) ** 1.5;
  return { wide: 1 - 0.55 * side, tall: 1 + 0.3 * side };
};
/**
 * How wide a flame's foot may be at `a`, or its inner end would hang in the air
 * over the floor inside: that end may stand `front` px in from the edge where
 * the wall is level, `sides` more where the next flame covers it.
 */
const FOOT = { front: 22, sides: 10 };
const footAt = (a: number) => {
  const side = Math.abs(Math.cos(a));
  return (
    (FOOT.front + FOOT.sides * side ** 2 - INSIDE.front) /
    ((INSIDE.sides + 0.5) * Math.max(side, 1e-3))
  );
};
/** How a flame leans: where the wall climbs its foot follows it by this much
 * (radians), and on the sides it leans out. */
const LEAN = { climbs: 0.22, out: 0.12 };
const leanAt = (a: number) =>
  LEAN.out * Math.cos(a) ** 3 - LEAN.climbs * Math.sin(2 * a);
/** A flame is never slimmer than this (height by width): a needle. */
const SLIMMEST = 3.2;
/** Which way the ring runs at `a`, off the level (radians). */
const slopeAt = (a: number) => Math.atan(-Math.cos(a) / Math.sin(a));
/** The low fire: how far apart its pieces are, and how tall: under a ring whose
 * flames are lower than `from`, it is lower as well. */
const RUN = { apart: 34, low: 60, tall: 26, from: 66 };
/** How far a piece of it leans along the ring, of the way that runs there. */
const ALONG = 0.75;
/** How far inside the edge flames stand: at its front (px), and on its sides,
 * where they reach out over it (of their width, and px at the most). */
const INSIDE = { front: 5, sides: 0.42, most: 21 };
/** Less than this of its height left, and a flame fades as well. */
const DIES = 0.55;
/** The low fire never sinks further than this: past it, it fades as it is, or
 * its long pieces would be flat streaks. */
const LOWEST = 0.6;
/** This share of the places stays bare. */
const BARE = 0.24;
/** The tall licks that travel round it: how many, and how long a turn takes. */
const LICKS = { count: 3, turn: 7600, taller: 0.8 };

export function fireRing(fx: Fx, o: Ring) {
  const { high = 1, room, people = fx.fighters() } = o,
    { depth: depthAt } = o,
    who = [...people],
    alpha = (o.alpha ?? 1) * smoothstep(0, LOWEST / 1.4, high),
    flames: Flame[] = [];
  const add = ({ a, seed }: Spot, wide: number, tall: number, low: boolean) => {
    const side = Math.abs(Math.cos(a)),
      inside = Math.min(INSIDE.front + INSIDE.sides * side * wide, INSIDE.most),
      out = Math.max(0, o.r - inside),
      foot = { x: o.x + Math.cos(a) * out, y: o.y + Math.sin(a) * out },
      // Where it crosses a block it burns on top of it, not on its side.
      lies = depthAt
        ? { ...foot, ground: foot.y, up: 0 }
        : fx.resting(foot, wide / 2),
      { x } = lies,
      // The low fire lies before the flames it feeds.
      y = lies.y + (low ? 2 : 0),
      runsAlong = low && side < 0.75,
      turn = runsAlong ? ALONG * slopeAt(a) : leanAt(a),
      // Turned, one of its ends stands higher than its middle.
      lifted = (wide / 2) * Math.abs(Math.sin(turn)),
      under = o.ceiling === undefined ? tall : y - lifted - o.ceiling,
      asked = room ? room(foot.x, foot.y) : 1,
      // One with little room sinks and fades; one under a ceiling stays under.
      stands = Math.min(tall * (0.35 + 0.65 * asked), under),
      left = Math.min(asked, under / tall);
    if (left <= 0 || stands < 2) return;
    const depth = depthAt
        ? depthAt(y)
        : fx.restDepth({ ...lies, ground: foot.y + (low ? 2 : 0) }),
      box = {
        left: x - wide / 2,
        right: x + wide / 2,
        top: y - stands,
        bottom: y,
        depth,
      };
    flames.push({
      x,
      y,
      wide,
      tall: stands,
      seed: o.seed + seed,
      time: o.time,
      tones: o.tones,
      alpha:
        alpha *
        smoothstep(0, DIES, left) *
        solidity(box, who, (y) => fx.depthAt(y)),
      turn,
      depth,
      low: runsAlong,
    });
  };
  const run = placesRound(o.r, fx.lavish ? RUN.apart : RUN.low),
    runs = RUN.tall * Math.min(1, 0.2 + (0.8 * o.tall) / RUN.from);
  for (const spot of o.bare ? [] : run.spots) {
    if (spot.grown < 0.05) continue;
    const front = Math.abs(Math.cos(spot.a)) < 0.75;
    add(
      spot,
      // As long as the wall is that way, so none pokes out of it.
      front ? run.gap * 1.5 * Math.abs(Math.sin(spot.a)) + 16 : 32,
      (front ? runs : 1.4 * runs) *
        (0.8 + 0.4 * hash(spot.seed * 3.3 + o.seed)) *
        Math.max(LOWEST, Math.min(1, high * 1.4)) *
        (0.4 + 0.6 * spot.grown),
      true,
    );
  }
  for (const spot of placesRound(o.r, o.apart).spots) {
    const own = hash(spot.seed * 5.7 + o.seed);
    if (own < BARE) continue;
    const size = (own - BARE) / (1 - BARE),
      wall = onWall(spot.a),
      lick =
        Math.max(
          0,
          Math.cos(
            LICKS.count * (spot.a - (o.time / LICKS.turn) * TAU) + o.seed,
          ),
        ) ** 6,
      swell = 1 + 0.16 * Math.sin(spot.a * 3 + o.time / 420 + o.seed),
      // The lower, the broader: a hump beside a spire.
      wide = Math.min(
        footAt(spot.a),
        o.tall *
          (0.8 + 0.8 * hash(spot.seed * 2.9 + o.seed)) *
          wall.wide *
          Math.min(1, 0.3 + high),
      ),
      tall = Math.min(
        wide * SLIMMEST,
        o.tall *
          high *
          swell *
          (0.42 + 0.62 * size + LICKS.taller * lick) *
          wall.tall *
          spot.grown,
      );
    add(spot, wide, tall, false);
  }
  flames.sort((p, q) => p.y - q.y);
  flamesTogether(fx, flames, fx.standDepth(32) - fx.standDepth(0));
}
