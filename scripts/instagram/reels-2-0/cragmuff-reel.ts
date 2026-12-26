/**
 * The 2 Jan Reel on main (plan-2027/2jan-cragmuff-blockout.md on the
 * pictures branch): four friends vs Cragmuff, two charges.
 *
 * 1. "HIDE BEHIND A PILLAR.": it charges Halcyra, who stands with the
 *    north-east pillar (1065, 305) between them and steps aside once the
 *    lane locks; it bonks the stone and its core opens. One answer at a
 *    time.
 * 2. "IT TURNS!": it charges Astrabun with no pillar in line; she hops
 *    aside and it runs past to the wall. In chapter 2 at peril 3 a missed
 *    charge turns round and comes back (raid.ts chargeBack); she has
 *    ducked behind the south-east pillar (1065, 595), and the return run
 *    hits the stone. All four jump for joy round the dizzy ram.
 *
 * Basic moves only: main's ultimates are old drawings. Positions are world
 * units; the pillars' centres come from OBSTACLES (packages/shared).
 */
import type { Scene } from "./scene";
import { scripted, type Fight } from "./scripted";

/** Seconds (the film's) at which each charge sets off down its lane. */
const FIRST = 0.9,
  SECOND = 4.6;

// The lanes run up and down the tall picture (LEAD, 26 Dec), so the ram,
// the bait and the pillar share the frame.
const FIGHTS: Record<string, Fight> = {
  "cragmuff-pillars": {
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1200, 100],
        attacks: [
          { kind: "charge", lands: FIRST, target: 0 },
          { kind: "charge", lands: SECOND, target: 2 },
        ],
        travels: true,
        chapter: { phase: 2, peril: 3 },
        plain: true,
      },
    },
    seconds: 9.25,
    blow: FIRST + 0.2,
    path: [
      [0, 1095, 420, 820],
      [1.4, 1098, 400, 800],
      [3.6, 1110, 490, 820],
      // The whole ram at the wall as it turns, Astrabun and the SE pillar
      // in the same picture.
      [5.3, 1210, 545, 930],
      [6.0, 1210, 545, 930],
      [7.0, 1150, 560, 780],
      // In close as it staggers, so faces show.
      [8.6, 1160, 590, 700],
      [9.25, 1160, 590, 700],
    ],
    actors: [
      // The first bait: the NE pillar (1065, 305) between it and her; she
      // walks out of the lane to the upper left once it locks, and stays in
      // the picture.
      {
        name: "halo",
        champion: "halcyra",
        starts: [1000, 440],
        acts: [
          { at: 0.35, run: [900, 380] },
          { at: 3.2, cast: 1, aim: "boss" },
          { at: 6.0, run: [1030, 455] },
          { at: 7.1, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [955, 250],
        acts: [
          { at: 1.4, cast: 2, aim: "boss" },
          { at: 6.0, run: [1050, 545] },
          { at: 7.4, cast: 2, aim: "boss" },
        ],
      },
      // The second bait: no pillar in line, so it runs past her to the wall;
      // she hops over the SE pillar's top and steps in right behind it, on
      // the return lane's line. Her Mochi Pound's third blow ends it: it
      // staggers (raid.ts crackTricks, TRICKS.poundStagger).
      {
        name: "mochi",
        champion: "astrabun",
        starts: [1200, 560],
        acts: [
          { at: 2.0, cast: 1, aim: "boss" },
          { at: 4.1, dash: [1050, 500] },
          { at: 4.45, run: [985, 535] },
          { at: 6.9, run: [1062, 705] },
          { at: 7.9, cast: 1, aim: "boss" },
          { at: 8.25, cast: 1, aim: "boss" },
          { at: 8.6, cast: 1, aim: "boss" },
        ],
      },
      {
        name: "boulder",
        champion: "wombolder",
        starts: [1290, 360],
        acts: [
          { at: 2.6, cast: 1, aim: "boss" },
          { at: 6.0, run: [1270, 560] },
          { at: 7.7, cast: 1, aim: "boss" },
        ],
      },
    ],
  },
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([name, fight]) => [name, scripted(fight)]),
);
