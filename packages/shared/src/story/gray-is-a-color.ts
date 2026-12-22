/**
 * Chapter 5's story phase, "Gray Is a Color" (docs/story/chapter-5.md on
 * claude/story-design, section 8): its numbers, and what the room tells the
 * screen of it (`raid.story.glass`). The room plays it in
 * apps/server/src/story/keepers/gray-is-a-color.ts; the screen draws it in
 * apps/client/src/story/keepers/prismell-fx.ts.
 */
import { PRISMATAIL, angleDifference } from "../raid-prismatail.js";

export const GRAY_IS_A_COLOR = {
  /** It begins at this share of Prismell's health. */
  at: 0.05,
  /** The window's panes, and how long the beam fills each (s). */
  panes: 7,
  paneSeconds: 1.5,
  /** The light's way: the skylight, Halcyra, Lumoth, then your ring. */
  source: PRISMATAIL.source,
  links: { halcyra: { x: 400, y: 450 }, lumoth: { x: 680, y: 450 } },
  ring: { x: 945, y: 480, radius: 65 },
  /** The sunburst window stands here, and Prismell right in front of it. */
  glass: { x: 1045, y: 240 },
  keeper: { x: 1018, y: 330 },
  /** The Glare's eye opens beside the window, over neither it nor your ring. */
  eye: { x: 760, y: 190 },
  /** How fast it walks there, its light turned all the way up (px/s). */
  walk: 220,
  /** Your aim is on the glass (and on the Glare) within this of it (radians). */
  cone: Math.PI / 6,
  /** Out of your ring this long, the beam breaks (s). */
  strayed: 1,
  /** The Glare flashes this often once you hold the light; its wind-up (s). */
  glare: { every: 4, encoreEvery: 3.5, windup: 1.8, easedWindup: 2.6 },
  /** Three lances fan at you this often; radians between two of them. */
  lances: { every: 6, count: 3, spread: 0.75 },
  /** Halcyra cuts this fan of each go (the second). */
  cutFan: 2,
  /** The last pane lit, the gray rainbow spreads and holds this long (s). */
  ending: 3.2,
} as const;

/** What the screen needs of the phase, besides the raid's own state. */
export interface GrayIsAColorState {
  /** You hold the light: the beam reaches your ring with you in it. */
  held: boolean;
  /** The last pane lit then (room time): the rainbow comes out, gray. */
  wonAt?: number;
}

interface Spot {
  x: number;
  y: number;
}

/**
 * Whether someone at `from`, facing `angle`, faces the glass: the window or
 * the Keeper in front of it. The same test fills the panes and blinds you
 * when the Glare flashes: "aiming at the window is aiming at Prismell".
 */
export const facesGlass = (from: Spot, angle: number, keeper: Spot) =>
  [GRAY_IS_A_COLOR.glass, keeper].some(
    (to) =>
      angleDifference(angle, Math.atan2(to.y - from.y, to.x - from.x)) <=
      GRAY_IS_A_COLOR.cone,
  );

/** Whether someone stands in your ring. */
export const inGlassRing = (at: Spot) =>
  Math.hypot(at.x - GRAY_IS_A_COLOR.ring.x, at.y - GRAY_IS_A_COLOR.ring.y) <=
  GRAY_IS_A_COLOR.ring.radius;
