/**
 * The lantern of chapter 3's Keeper phase, "Lights On" (docs/story/
 * chapter-3.md, section 8): what the room tells the game of it
 * (`raid.story.lantern`), and the empty posts along the Lantern Yard's north
 * wall it can hang on. The light it throws is one of the raid's own lights
 * (`raid.lights`, `carried`), so whatever stands in it casts its shadow as
 * in any lantern's.
 */
export interface StoryLantern {
  x: number;
  y: number;
  /** Who carries it: nobody while it lies on the ground or hangs. */
  held?: string;
  /** On the ground: when it goes out, and the seconds it had when it fell. */
  outAt?: number;
  lasts?: number;
  /** It hangs on a post: the last of the phase. */
  hung?: true;
}

/** The empty posts: the real Inkpurr hides beside one of them. */
export const LANTERN_POSTS: readonly { x: number; y: number }[] = [
  { x: 480, y: 232 },
  { x: 800, y: 232 },
  { x: 1120, y: 232 },
];
/**
 * Where the real one curls up, from its post: behind it and to the side, so
 * the lantern hung there throws its shadow up the yard, ears uppermost.
 */
export const LANTERN_HIDER = { dx: 76, dy: -40 } as const;
