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

// Film 2 (LEAD, 26 Dec): the first charge runs left into the SE pillar
// (1065, 595); the second runs up past Astrabun to the top wall, and the
// return comes down into the NE pillar (1065, 305), so the ram ends facing
// us, its dizzy face toward the camera, not its back. After bonk 2 the
// answers come one at a time on clear floor, then the pounds alone; its
// flop holds before the card.
const FIGHTS: Record<string, Fight> = {
  "cragmuff-pillars": {
    on: {
      boss: "grumblecrag",
      cue: {
        stands: [1330, 560],
        attacks: [
          { kind: "charge", lands: FIRST, target: 0 },
          { kind: "charge", lands: SECOND, target: 2 },
        ],
        travels: true,
        chapter: { phase: 2, peril: 3 },
        plain: true,
      },
    },
    seconds: 11.2,
    blow: FIRST + 0.3,
    path: [
      [0, 1185, 480, 930],
      [1.5, 1165, 500, 880],
      [4.2, 1165, 500, 880],
      // Up with it to the top wall where it turns, Astrabun behind the NE
      // pillar in the same picture.
      [5.2, 1160, 300, 820],
      [6.6, 1160, 300, 820],
      [7.3, 1120, 380, 800],
      [9.7, 1108, 290, 700],
      [11.2, 1108, 290, 700],
    ],
    actors: [
      // The first bait: the SE pillar between it and her; she steps down out
      // of the lane once it locks.
      {
        name: "halo",
        champion: "halcyra",
        starts: [955, 608],
        acts: [
          { at: 0.35, run: [967, 718] },
          { at: 3.4, cast: 1, aim: "boss" },
          { at: 7.3, cast: 1, aim: "boss" },
          { at: 7.6, run: [952, 330] },
          { at: 10.4, jump: true },
        ],
      },
      {
        name: "frosty",
        champion: "glacelle",
        starts: [980, 470],
        acts: [
          { at: 1.6, cast: 2, aim: "boss" },
          // Off to the right, clear of Astrabun's hiding place.
          { at: 2.2, run: [1330, 450] },
          { at: 8.2, run: [1205, 385] },
          { at: 10.7, jump: true },
        ],
      },
      // The second bait: no pillar in line, so it runs up past her to the
      // top wall; she hops aside and steps in behind the NE pillar, on the
      // return lane's line. Her third Mochi Pound staggers it (raid.ts
      // crackTricks, TRICKS.poundStagger).
      {
        name: "mochi",
        champion: "astrabun",
        starts: [1200, 380],
        acts: [
          // One hop, out of the lane and in behind the NE pillar.
          { at: 4.4, dash: [990, 440] },
          // Watching the ram from behind the pillar.
          { at: 4.75, look: "boss" },
          { at: 7.2, run: [1040, 248] },
          { at: 9.0, cast: 1, aim: "boss" },
          { at: 9.35, cast: 1, aim: "boss" },
          { at: 9.7, cast: 1, aim: "boss" },
          { at: 10.5, jump: true },
        ],
      },
      {
        name: "boulder",
        champion: "wombolder",
        starts: [1330, 720],
        acts: [
          { at: 2.5, cast: 1, aim: "boss" },
          { at: 6.8, run: [1268, 330] },
          { at: 7.8, cast: 1, aim: "boss" },
          { at: 10.6, jump: true },
        ],
      },
    ],
  },
};

// The cover (LEAD, 26 Dec): the same fight, the camera in close on the
// return run as it comes down at us, Astrabun small behind the pillar in
// front. Only its stills are used.
FIGHTS["cragmuff-cover"] = {
  ...FIGHTS["cragmuff-pillars"],
  path: [
    [0, 1185, 480, 930],
    [6.3, 1160, 300, 820],
    [6.62, 1120, 232, 640],
    [7.2, 1120, 232, 640],
  ],
};

export const CRAGMUFF_REEL: Record<string, Scene> = Object.fromEntries(
  Object.entries(FIGHTS).map(([name, fight]) => [name, scripted(fight)]),
);
