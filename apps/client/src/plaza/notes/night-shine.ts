/**
 * The ringing notes after dark (docs/keeper-notes.md, "What you see"): the
 * night's tint would gray them, so each lifts it round itself and keeps its
 * own color, and so does the light it throws on the stone (drawRinging,
 * notes-art.ts). They come and go as the note does, never a blink.
 *
 * Graphics Low has no map of lights: there a note's colors are laid over it
 * once more before the tint (`nightLift`, notes-art.ts).
 */
import { RIM_HEAD } from "./note-places";
import type { NoteMark } from "./notes-art";

/** How far round a note the night lifts (px): from its flag to its light on
 * the stone; and that circle's middle under the ball's. */
const LIFTS = { round: 50, under: 6 };

/** What keeps its color in the night's map. A note on the rim bobs, but its
 * light stands still: the map is painted again only when a light moves. */
export const nightLights = (marks: readonly NoteMark[]) =>
  marks.map(({ x, y, alpha, rim }) => ({
    x,
    y: (rim ? rim.foot.y - RIM_HEAD : y) + LIFTS.under,
    r: LIFTS.round,
    k: alpha,
  }));
