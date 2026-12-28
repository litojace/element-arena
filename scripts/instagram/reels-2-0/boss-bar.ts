/**
 * The boss's own name and health bar over a filmed raid (README.md here): a
 * stranger sees how far the party is, and that it wins. Where it lies, when it
 * comes, and where the words go under it.
 */
import { KEEP } from "../reel-page";
import { PAGE, PART } from "./plan";

/** In the frame's pixels: in the middle, clear of the Reel's edges. */
const BAR = { width: 800, height: 104 };

/** The same in the filmed page's CSS px, for open-fight.ts. */
export const BOSS_BAR = {
  left: PART.x + (PART.width - BAR.width / PAGE.scale) / 2,
  top: KEEP.top / PAGE.scale,
  width: BAR.width / PAGE.scale,
  // Its name as large as a move's on a phone held upright.
  larger: 1.8,
};
/** How far down the words sit in a Reel with the bar. */
export const UNDER_BAR = KEEP.top + BAR.height;
/** The same under two bars, one under the other (the Storm Twins'). */
export const UNDER_TWO_BARS = UNDER_BAR + 52;

/** Seconds it takes to come, and to go. */
const COMES = 0.3;
/** How much of it shows (0 to 1) at `seconds`, if it comes at `from` and goes at
 * `until`. */
export const barShown = (from: number, seconds: number, until = Infinity) =>
  Math.min(1, Math.max(0, Math.min(seconds - from, until - seconds) / COMES));

/** Where a line goes when a boss's fight fills the picture under its bar: on
 * the bare floor below, of one size (px). */
export const ON_FLOOR = { top: 1470, most: 80 };
