/**
 * The 12 Jan Reel: five courts, five tricks, one hero on each (README.md
 * here). Nobody fights: the court does it, by the game's own clock and rules
 * (packages/shared ARENAS). The other side stands far off, out of sight.
 */
import type { Scene } from "./scene";
import type { Place } from "./script";
import { scripted, type Fight } from "./scripted";

type Hero = Pick<Fight["actors"][number], "champion" | "starts" | "acts">;
/** One hero alone on a court. */
const alone = (
  arena: string,
  far: Place,
  hero: Hero,
  rest: Omit<Fight, "on" | "actors">,
): Scene =>
  scripted({
    on: { arena },
    actors: [
      { name: "You", side: 0, ...hero },
      { name: "Far", champion: "terradon", side: 1, starts: far, acts: [] },
    ],
    ...rest,
  });

export const COURT_SCENES: Record<string, Scene> = {
  // The pond surges at 3.5 s and splashes everyone out.
  "court-lily": alone(
    "tide-pools",
    [1450, 780],
    {
      champion: "tidefin",
      starts: [480, 318],
      acts: [
        { at: 0.1, run: [606, 312] },
        { at: 0.8, look: [606, 600] },
      ],
    },
    { opens: 1.5, seconds: 3.4, blow: 2, path: [[0, 625, 332, 470]] },
  ),
  // A burner glows, then flares at 4 s: it hops over the fire.
  "court-kitchen": alone(
    "ember-forge",
    [1450, 780],
    {
      champion: "cindrake",
      starts: [900, 290],
      acts: [
        { at: 0.1, run: [800, 200] },
        { at: 0.9, look: [800, 500] },
        { at: 1.8, jump: true },
      ],
    },
    { opens: 2.1, seconds: 3.2, blow: 1.9, path: [[0, 800, 215, 390]] },
  ),
  // The rails take turns: the first zaps at 4 s.
  "court-neon": alone(
    "neon-rooftop",
    [1450, 780],
    {
      champion: "voltkit",
      starts: [640, 262],
      acts: [
        { at: 0.1, run: [760, 252] },
        { at: 0.9, look: [760, 600] },
      ],
    },
    { opens: 2.1, seconds: 3.2, blow: 1.9, path: [[0, 762, 262, 390]] },
  ),
  // The toy box is down from 7 s, shakes, and pops back up at 12 s.
  "court-toys": alone(
    "shifting-ruins",
    [1450, 780],
    {
      champion: "mystowl",
      starts: [682, 474],
      acts: [
        { at: 0.1, run: [800, 455] },
        { at: 1, look: [800, 800] },
      ],
    },
    { opens: 10, seconds: 3.4, blow: 2, path: [[0, 815, 402, 460]] },
  ),
  // The top band blows left from 4 s, for 3 s.
  "court-sand": alone(
    "sandstorm-canyon",
    [1450, 780],
    {
      champion: "lumoth",
      starts: [1100, 262],
      acts: [
        { at: 0.1, run: [980, 245] },
        { at: 0.9, look: [760, 9000] },
      ],
    },
    {
      opens: 2.4,
      seconds: 4.4,
      blow: 1.6,
      path: [
        [0, 975, 258, 400],
        [1.5, 975, 258, 400],
        [2.1, 915, 258, 400],
        [4.2, 545, 258, 400],
      ],
    },
  ),
};
