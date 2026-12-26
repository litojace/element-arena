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
  SECOND = 5.0;

const FIGHTS: Record<string, Fight> = {
  "cragmuff-pillars": {
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1300, 450],
        attacks: [
          { kind: "charge", lands: FIRST, target: 0 },
          { kind: "charge", lands: SECOND, target: 2 },
        ],
        travels: true,
        chapter: { phase: 2, peril: 3 },
      },
    },
    seconds: 9.4,
    blow: FIRST + 0.25,
    // It follows the story: the first bait and pillar, out after it to the
    // wall where it turns, back with it to the second pillar.
    path: [
      [0, 1105, 400, 900],
      [1.4, 1120, 440, 800],
      [4.8, 1150, 520, 800],
      [6.2, 1300, 650, 820],
      [7.9, 1110, 590, 800],
      [9.4, 1100, 560, 760],
    ],
    actors: [
      // The first bait: the pillar between it and her, a step aside after
      // the lane locks.
      {
        name: "halo",
        champion: "halcyra",
        starts: [937, 226],
        acts: [
          { at: 0.55, dash: [822, 96] },
          { at: 3.3, cast: 1, aim: "boss" },
          { at: 8.3, jump: true },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [900, 430],
        acts: [
          { at: 1.4, cast: 2, aim: "boss" },
          { at: 7.3, cast: 0, aim: "boss" },
          { at: 8.4, jump: true },
        ],
      },
      // The second bait: no pillar in line, so it runs past her; she is
      // behind the south-east pillar before it turns round.
      {
        name: "mochi",
        champion: "astrabun",
        starts: [1260, 640],
        acts: [
          { at: 2.2, cast: 1, aim: "boss" },
          // Out of the lane sideways once it locks, round the pillar's foot,
          // and up behind it (the return comes from the wall, 1510, 810).
          { at: 4.45, dash: [1020, 722] },
          { at: 5.2, run: [955, 548] },
          { at: 8.5, jump: true },
        ],
      },
      {
        name: "boulder",
        champion: "wombolder",
        starts: [1350, 300],
        acts: [
          { at: 2.8, cast: 1, aim: "boss" },
          { at: 7.6, cast: 1, aim: "boss" },
          { at: 8.6, jump: true },
        ],
      },
    ],
  },
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([name, fight]) => [name, scripted(fight)]),
);
