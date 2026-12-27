/**
 * Four friends against the Storm Twins, who must fall together.
 *
 * `twins-late`: Fizz falls under the Reel's opening, and its bar counts down
 * till it gets up. They all turn to Crackle, jump its clap, and are too slow.
 * `twins-both`: another try, both nearly beaten. Halcyra steps back until they
 * stand in one line, and one Focus Shot goes through the two of them.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { BossCue } from "./boss";
import type { Act, Place } from "./script";
import { scripted, type Fight } from "./scripted";

/** Fizz to the left, Crackle to the right (boss.ts TWINS_APART). */
const STANDS: Place = [845, 400];
const FIZZ = "raid-boss",
  CRACKLE = "raid-crackle";
/** Halcyra's second move. */
const FOCUS_SHOT = 1;

/** When (s) Crackle claps and Fizz gets up, in the first try; when Halcyra
 * fires, in the second. */
export const TWINS = { claps: 4.6, rises: 8.3, fires: 2.8 };

const cue: Omit<BossCue, "attacks" | "health"> = {
  stands: STANDS,
  facesUs: true,
  // The last chapter: one that falls gets up again seven seconds later.
  chapter: { phase: 3, peril: 3 },
  plain: true,
};
/** Beside each twin's face, on its outer side, one under the other. */
const aside: Fight["aside"] = {
  me: [-105, -85],
  p2: [-105, -20],
  p3: [-105, 45],
  p4: [-105, 110],
};

/** It fights round `ground`: Fizz till it is down, then Crackle (from `next`),
 * off the ground as that one claps. Then it sees who got up, hops with fright
 * `after` the first of them (s), and runs to `flees`. */
const late = (
  ground: Place,
  roam: number,
  { after, flees, next = ground }: Fright,
): Act[] => [
  { at: -1.6, fight: ground, roam },
  { at: 1.2, fight: next, roam, foe: CRACKLE },
  { at: TWINS.claps - 0.2, jump: true },
  { at: TWINS.rises + 0.2, fight: null },
  { at: TWINS.rises + 0.2, look: FIZZ },
  { at: TWINS.rises + 0.4 + after, jump: true },
  { at: TWINS.rises + 0.95 + after, look: null },
  { at: TWINS.rises + 0.95 + after, run: flees },
];
type Fright = { after: number; flees: Place; next?: Place };
/** It wears `foe` down, and stops for Halcyra's shot. */
const both = (ground: Place, roam: number, foe: string): Act[] => [
  { at: -1.6, fight: ground, roam, foe },
  { at: TWINS.fires - 0.6, fight: null },
  { at: TWINS.fires - 0.6, look: foe },
];
/** Wide: both twins whole, all four friends, and room for the shot. */
const path: Fight["path"] = [[0, 820, 450, 1150]];

const LATE: Fight = {
  on: {
    boss: "storm-twins",
    cue: {
      ...cue,
      attacks: [{ kind: "thunderclap", lands: TWINS.claps }],
      health: [0.0418, 0.155],
    },
  },
  seconds: 10,
  blow: TWINS.claps,
  bossBar: 0,
  aside,
  actors: [
    {
      name: "arrow",
      champion: "halcyra",
      starts: [630, 570],
      acts: late([640, 580], 65, { after: 0.08, flees: [570, 760] }),
    },
    {
      name: "wick",
      champion: "duskveil",
      starts: [765, 660],
      acts: late([765, 650], 65, { after: 0.16, flees: [735, 830] }),
    },
    {
      name: "moss",
      champion: "terradon",
      starts: [790, 525],
      acts: [
        ...late([790, 525], 50, {
          after: 0,
          flees: [885, 740],
          next: [920, 540],
        }),
        { at: 6.8, cast: ULT_SLOT, aim: CRACKLE },
      ],
    },
    {
      name: "sol",
      champion: "sunbara",
      starts: [1015, 660],
      acts: late([1015, 660], 65, { after: 0.24, flees: [1050, 830] }),
    },
  ],
  path,
};

const BOTH: Fight = {
  on: {
    boss: "storm-twins",
    cue: { ...cue, attacks: [], health: [0.055, 0.036] },
  },
  seconds: 5.4,
  blow: TWINS.fires,
  // There from the cut on, as it was before it.
  bossBar: -1,
  aside,
  actors: [
    {
      name: "arrow",
      champion: "halcyra",
      starts: [590, 520],
      acts: [
        { at: -1.6, strike: FIZZ },
        { at: TWINS.fires - 1.6, strike: null },
        // Back, till the two of them stand in one line.
        { at: TWINS.fires - 1.6, run: [575, 400] },
        { at: TWINS.fires - 0.4, cast: FOCUS_SHOT, aim: CRACKLE },
      ],
    },
    {
      name: "wick",
      champion: "duskveil",
      starts: [700, 620],
      acts: both([700, 620], 60, FIZZ),
    },
    {
      name: "moss",
      champion: "terradon",
      starts: [845, 530],
      acts: both([860, 525], 50, CRACKLE),
    },
    {
      name: "sol",
      champion: "sunbara",
      starts: [980, 610],
      acts: both([980, 610], 60, CRACKLE),
    },
  ],
  path,
};

export const STORM_TWINS_REEL = {
  "twins-late": scripted(LATE),
  "twins-both": scripted(BOTH),
};
