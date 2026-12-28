/**
 * Four friends against Prismell, the mirror ball: its shield takes nearly every
 * blow, until one of them steps into the light and carries it (next-bosses/
 * PLAN.md on the pictures branch). A friend by the boss passes it on to the
 * heart; with nobody there the court's mirrors would, as they stand when a raid
 * begins. With nobody in the light itself, nothing gets there.
 *
 * Two fights: in `prismell-shield` a storm and Halcyra's lance do next to
 * nothing, and it laughs; in `prismell-light` Halcyra carries the light, the
 * shield bursts, and the same two come again. One fight would need twenty
 * seconds between the two.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { BossCue } from "./boss";
import type { Act, Place } from "./script";
import { scripted, type Actor, type Fight } from "./scripted";

/** What the lance takes, as the game shows it: on the shield, and once it has
 * burst. */
export const TAKES = { shielded: 3, open: 64 };
/** When (s) things happen in the fight on the shield. */
export const SHIELD = {
  /** The first bolt of the storm: its cloud is in its place by the start. */
  bolt: 0.13,
  /** The lance; the other three stop and look at what it did. */
  lands: 2.93,
  ends: 4.33,
};
/** When (s) things happen in the fight that breaks it. */
export const PRISMELL = {
  lit: -0.2,
  /** Halcyra is in the light, and has to carry it for 1.2 s. */
  carries: 1,
  bursts: 2.2,
  /** A friend's storm; after its last bolt the same lance again, on a beat. */
  storm: 2.35,
  lands: 5.8,
  /** Before the game closes the shield, 5 s after it burst. */
  ends: 7.1,
};
/** Its place; the lamp stands at (350, 450) and reaches 300. */
const HOME: Place = [1000, 450];
const IN_THE_LIGHT: Place = [560, 450];

const on: { boss: string; cue: BossCue } = {
  boss: "prismatail",
  cue: {
    stands: HOME,
    attacks: [{ kind: "light-relay", lands: PRISMELL.lit }],
    facesUs: true,
    chapter: { phase: 1, peril: 3 },
    plain: true,
  },
};
/** Off its face: the game itself puts them all on one spot there. The lance's
 * number is the point: on the bare side, off the lance itself. */
const aside: Fight["aside"] = {
  me: [125, -15],
  p2: [-118, -40],
  p3: [118, -40],
  p4: [118, 45],
};

const STRIKES: Act[] = [{ at: -1, strike: "boss" }];
const ultimate = (at: number): Act => ({ at, cast: ULT_SLOT, aim: "boss" });
/** From its cast to its first bolt, and from the lance's to its landing (s). */
const STORM_TAKES = 1.02;
const LANCE_TAKES = 0.63;
/** The storm, between two blows: in the middle of one the game does not hear the
 * cast. */
const storm = (at: number): Act[] => [
  { at: at - 0.3, strike: null },
  ultimate(at),
  { at: at + 0.3, strike: "boss" },
];
/** They hold their fire as the lance comes, their last shots already in. */
const holds = (lands: number): Act => ({ at: lands - 0.35, strike: null });
const STARES = holds(SHIELD.lands);
/** The second time they hop for joy, one after the other. */
const cheers = (after: number): Act[] => [
  holds(PRISMELL.lands),
  { at: PRISMELL.lands + 0.25 + after, jump: true },
  { at: PRISMELL.lands + 0.85 + after, jump: true },
];
type Part = { starts: Place; acts: Act[] };
/** The party: who carries the light, who passes it on, and the two in front. */
const party = (sky: Part, lumi: Part, zappy: Act[], boo = STRIKES): Actor[] => [
  { name: "sky", champion: "halcyra", ...sky },
  { name: "lumi", champion: "lumoth", ...lumi },
  // To the side: its storm's cloud gathers over its own head.
  { name: "zappy_z", champion: "voltkit", starts: [1120, 690], acts: zappy },
  { name: "boo", champion: "duskveil", starts: [955, 690], acts: boo },
];

export const PRISMELL_REEL = {
  "prismell-shield": scripted({
    on,
    aside,
    bossBar: 0,
    seconds: SHIELD.ends,
    blow: SHIELD.bolt,
    actors: party(
      {
        starts: [690, 480],
        acts: [
          { at: -1.6, look: "boss" },
          ultimate(SHIELD.lands - LANCE_TAKES),
        ],
      },
      { starts: [800, 330], acts: [...STRIKES, STARES] },
      [...storm(SHIELD.bolt - STORM_TAKES), STARES],
      [...STRIKES, STARES],
    ),
    path: [[0, 890, 470, 1000]],
  }),
  // With the light, from the lamp to the heart, all at one slow speed.
  "prismell-light": scripted({
    on,
    aside,
    // Once the camera has come to it.
    bossBar: PRISMELL.bursts + 0.3,
    seconds: PRISMELL.ends,
    blow: PRISMELL.bursts,
    actors: party(
      {
        // Already on its way as the picture opens.
        starts: [858, 696],
        acts: [
          { at: -0.12, run: IN_THE_LIGHT },
          { at: PRISMELL.carries + 0.3, look: "boss" },
          { at: PRISMELL.bursts + 0.05, run: [700, 480] },
          ultimate(PRISMELL.lands - LANCE_TAKES),
          { at: PRISMELL.lands + 0.5, jump: true },
        ],
      },
      // Out of the lance's way once the light is through.
      {
        starts: [820, 480],
        acts: [
          ...STRIKES,
          { at: PRISMELL.bursts + 0.1, run: [830, 330] },
          ...cheers(0),
        ],
      },
      [...STRIKES, ...storm(PRISMELL.storm), ...cheers(0.2)],
      [...STRIKES, ...cheers(0.1)],
    ),
    path: [
      [0, 570, 470, 1000],
      [PRISMELL.carries - 0.4, 570, 470, 1000],
      [PRISMELL.carries + 1.7, 890, 470, 1000],
      [PRISMELL.ends, 890, 470, 1000],
    ],
  }),
};
