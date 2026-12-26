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
    seconds: 9.0,
    blow: FIRST + 0.2,
    path: [
      [0, 1110, 420, 820],
      [1.4, 1115, 400, 780],
      [3.6, 1130, 490, 800],
      // The whole ram at the wall as it turns, Astrabun and the SE pillar
      // in the same picture.
      [5.3, 1228, 540, 880],
      [6.0, 1228, 540, 880],
      [7.0, 1130, 500, 800],
      [9.0, 1115, 490, 770],
    ],
    actors: [
      // The first bait: the NE pillar (1065, 305) between it and her; a step
      // aside once the lane locks, still in the picture.
      {
        name: "halo",
        champion: "halcyra",
        starts: [1000, 440],
        acts: [
          { at: 0.35, run: [1075, 480] },
          { at: 3.2, cast: 1, aim: "boss" },
          { at: 7.4, jump: true },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [955, 250],
        acts: [
          { at: 1.4, cast: 2, aim: "boss" },
          { at: 7.0, cast: 0, aim: "boss" },
          { at: 7.6, jump: true },
        ],
      },
      // The second bait: no pillar in line, so it runs past her to the wall;
      // her one hop leaves the SE pillar (1065, 595) between them for the
      // return.
      {
        name: "mochi",
        champion: "astrabun",
        starts: [1200, 560],
        acts: [
          { at: 2.0, cast: 1, aim: "boss" },
          { at: 4.1, dash: [1010, 500] },
          { at: 7.8, jump: true },
        ],
      },
      {
        name: "boulder",
        champion: "wombolder",
        starts: [1285, 270],
        acts: [
          { at: 2.6, cast: 1, aim: "boss" },
          { at: 7.2, cast: 1, aim: "boss" },
          { at: 8.0, jump: true },
        ],
      },
    ],
  },
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([name, fight]) => [name, scripted(fight)]),
);
