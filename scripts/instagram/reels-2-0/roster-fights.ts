/** Reel 1's fight, second by second (scripted.ts). */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { OPENS } from "./openings";
import type { Act, Place } from "./script";
import { openedEarly, scripted, type Fight } from "./scripted";

/** Slots in characters.ts: Astrabun's jump through the air, Sunbara's fruit. */
const MOON_HOP = 0,
  YUZU_TOSS = 0;
/** Where it basks. They run round and round it. */
const BASKS: Place = [310, 345];
/** Towards us. */
const US: Place = [310, 900];
/** The middle of the ring they run (its pictures are taller than its feet are
 * deep), and how far apart the spots are that they run by (degrees). */
const RING = { middle: [310, 335], step: 30 } as const;

/**
 * Runs round the ring for `seconds`, clockwise from `from` degrees: a new spot
 * ahead of it before it reaches the last, or it would stop at each. `speed`:
 * how fast it goes round (world units a second), at most its own.
 */
function rounds(
  at: number,
  seconds: number,
  { radius, from, speed }: { radius: number; from: number; speed: number },
): Act[] {
  const every = (RING.step * Math.PI * radius) / 180 / speed;
  return Array.from({ length: Math.round(seconds / every) }, (_, i) => {
    const angle = ((from + RING.step * (i + 1.6)) * Math.PI) / 180;
    return {
      at: at + i * every,
      run: [
        Math.round(RING.middle[0] + radius * Math.cos(angle)),
        Math.round(RING.middle[1] + radius * Math.sin(angle)),
      ],
    };
  });
}

/** When each is knocked out (s): on the song's beats 3, 8 and 13. */
export const KNOCK_OUTS = [1.23, 3.29, 5.34] as const;

/**
 * One match of four, each for itself, last one standing. A bunny chases a mouse
 * round somebody who is basking there. It gets it with its mallet, and hops. A
 * bird gets the bunny, and hops. The bird pokes the one who basks: a fruit on
 * the head, and that one basks on, the last one standing.
 */
const HILL: Fight = {
  on: { arena: "classic", ffa: true },
  seconds: 7.7,
  warm: 40,
  blow: KNOCK_OUTS[0],
  path: [
    // The ring whole in the opening's window.
    [0, 310, 414, 590],
    [0.9, 333, 415, 525],
    // All three who are out lie whole in the last picture.
    [5.75, 333, 415, 525],
    [6.6, 322, 390, 515],
  ],
  actors: [
    {
      name: "biscuit",
      champion: "sunbara",
      starts: BASKS,
      acts: [
        { at: -OPENS, look: US },
        { at: 5.2, cast: YUZU_TOSS, aim: "p4" },
        { at: 5.75, look: US },
      ],
    },
    {
      name: "zappy_z",
      champion: "voltkit",
      health: 0.08,
      falls: true,
      starts: [250, 250],
      acts: [
        ...rounds(-2.6, 3.15, { radius: 108, from: -125, speed: 265 }),
        { at: 0.6, run: [405, 560] },
      ],
    },
    {
      name: "mochi_",
      champion: "astrabun",
      health: 0.2,
      falls: true,
      starts: [215, 400],
      acts: [
        ...rounds(-2.6, 2.9, { radius: 98, from: 135, speed: 245 }),
        // Out of the ring, and there before the mouse is.
        { at: 0.5, cast: MOON_HOP, aim: [365, 600] },
        { at: 1.23, strike: "p2" },
        { at: 1.35, strike: null },
        { at: 1.5, look: US },
        { at: 1.75, jump: true },
        { at: 3.05, jump: true },
      ],
    },
    {
      name: "plume",
      champion: "halcyra",
      health: 0.05,
      falls: true,
      // Below the picture, till the bunny has hopped and looks the other way.
      starts: [440, 760],
      acts: [
        { at: 1.95, run: [432, 640] },
        // Turned to it before the lance, or its lane would swing round.
        { at: 2.45, look: "p3" },
        { at: 2.67, cast: ULT_SLOT, aim: "p3" },
        { at: 3.7, look: US },
        { at: 3.85, jump: true },
        { at: 4.1, run: [370, 510] },
        { at: 4.5, strike: "me" },
        { at: 5, strike: null },
      ],
    },
  ],
};

export const ROSTER_SCENES = {
  "roster-hill": scripted(openedEarly(OPENS, HILL)),
};
