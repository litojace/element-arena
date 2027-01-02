/**
 * What the canvas shows of the Plaza this frame, and whether a thing can
 * reach it. Everything the Plaza draws asks before it draws: a thing far
 * from the camera costs the page's thread as much as one you see
 * (docs/network-performance.md, "The Plaza round the Dash Track").
 */
import { H, W } from "./plaza-scene-layout";
import { PLAZA_MARGIN } from "./plaza-surround";

/** The part of the Plaza a canvas shows, in Plaza px (the camera's glide,
 *  zoom and shake included: it is read from the canvas's transform). */
export interface SeenBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** What `g` shows of the Plaza and the world round it, `room` more on every
 *  side (2 px always, for the edges' anti-aliasing). */
export function seenBy(g: CanvasRenderingContext2D, room = 0): SeenBox {
  const inv = g.getTransform().inverse(),
    c0 = inv.transformPoint({ x: 0, y: 0 }),
    c1 = inv.transformPoint({ x: g.canvas.width, y: g.canvas.height });
  return {
    x0: Math.max(-PLAZA_MARGIN, Math.floor(c0.x) - 2 - room),
    y0: Math.max(-PLAZA_MARGIN, Math.floor(c0.y) - 2 - room),
    x1: Math.min(W + PLAZA_MARGIN, Math.ceil(c1.x) + 2 + room),
    y1: Math.min(H + PLAZA_MARGIN, Math.ceil(c1.y) + 2 + room),
  };
}

/** How far a thing's drawing goes from its spot, in Plaza px: its shadow,
 *  glow and moving parts included. */
export interface Reach {
  /** To the left and right. */
  side: number;
  up: number;
  down: number;
}

/** Whether a thing at (x, y) can show in `seen`. */
export const inSeen = (seen: SeenBox, x: number, y: number, r: Reach) =>
  x + r.side > seen.x0 &&
  x - r.side < seen.x1 &&
  y + r.down > seen.y0 &&
  y - r.up < seen.y1;

/** How far each of the Plaza's small live things goes from its spot. */
export const REACH = {
  /** Somebody standing there, their name included. */
  fighter: { side: 50, up: 110, down: 12 },
  /** A jump pad's glow (46 × 29). */
  pad: { side: 48, up: 31, down: 31 },
  /** A butterfly at 1.3 times its size, its shadow under it. */
  butterfly: { side: 24, up: 18, down: 30 },
  /** A dragonfly 34 px over its shadow. */
  dragonfly: { side: 40, up: 76, down: 12 },
  /** A clap's heart on its way to the runway's star (26 × 26, drawn 24 px
   *  up from its point). */
  heart: { side: 14, up: 25, down: 3 },
  /** Small words with an icon after them, rising from a catch: "+1" and an
   *  orb, the lucky coin's line (Spanish's is the longest, about 270 px
   *  with its coin, in 24 px letters). */
  iconWords: { side: 200, up: 30, down: 12 },
  /** A bird of the flock crossing the Plaza, its shadow far below. */
  flockBird: { side: 40, up: 40, down: 170 },
} as const satisfies Record<string, Reach>;

/** The pond: a jumping fish (50 px) and the ducks at its edge included. */
export const pondReach = (rx: number, ry: number): Reach => ({
  side: rx + 60,
  up: ry + 100,
  down: ry + 60,
});

/**
 * Whether the stage's spotlights can show: the heads on the truss, each
 * cone, and its pool on the ground, `pool` px round where it points.
 */
export function spotlightsSeen(
  seen: SeenBox,
  heads: readonly number[],
  headY: number,
  targets: readonly { x: number; y: number }[],
  pool: number,
) {
  const xs = [
      ...heads.flatMap((x) => [x - 14, x + 14]),
      // (A speck drifts 12 px off its beam.)
      ...targets.flatMap((t) => [t.x - pool - 14, t.x + pool + 14]),
    ],
    ys = [headY - 14, headY + 14, ...targets.map((t) => t.y + pool)];
  return (
    Math.max(...xs) > seen.x0 &&
    Math.min(...xs) < seen.x1 &&
    Math.max(...ys) > seen.y0 &&
    // (A target can stand above the truss: the runway's far end.)
    Math.min(...ys, ...targets.map((t) => t.y - pool)) < seen.y1
  );
}
