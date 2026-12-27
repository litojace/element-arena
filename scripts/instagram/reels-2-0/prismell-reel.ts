/**
 * Four friends against Prismell: its shield takes nearly every blow, until
 * one of them steps into the light and carries it (next-bosses/PLAN.md on the
 * pictures branch). A friend by the boss passes it on to the heart; with nobody
 * there the court's mirrors would, as they stand when a raid begins. With nobody
 * in the light itself, nothing gets there.
 *
 * A trial of the picture, with the looks of before the bosses' new ones.
 */
import type { Place } from "./script";
import { seenFrom, type Fight } from "./scripted";

/** When (s) the lamp comes on, and the friend stands in its light. */
export const PRISMELL = { lit: 0.2, carries: 1.6 };
/** Its place; the lamp stands at (350, 450) and reaches 300. */
const HOME: Place = [1000, 450];
const IN_THE_LIGHT: Place = [560, 450];

const LIGHT: Omit<Fight, "path"> = {
  on: {
    boss: "prismatail",
    cue: {
      stands: HOME,
      attacks: [{ kind: "light-relay", lands: PRISMELL.lit }],
      facesUs: true,
      chapter: { phase: 1, peril: 3 },
      plain: true,
    },
  },
  // Off its face: the game itself puts them all on one spot there.
  aside: { me: [-118, 45], p2: [-118, -40], p3: [118, -40], p4: [118, 45] },
  seconds: 5,
  // Held for 1.2 s, it bursts the shield.
  blow: PRISMELL.carries + 1.2,
  actors: [
    {
      name: "sky",
      champion: "halcyra",
      starts: [680, 620],
      acts: [
        { at: PRISMELL.carries - 0.7, run: IN_THE_LIGHT },
        { at: PRISMELL.carries + 0.2, look: "boss" },
      ],
    },
    {
      name: "lumi",
      champion: "lumoth",
      starts: [820, 480],
      acts: [{ at: -1, strike: "boss" }],
    },
    {
      name: "zappy_z",
      champion: "voltkit",
      starts: [960, 680],
      acts: [{ at: -1, strike: "boss" }],
    },
    {
      name: "boo",
      champion: "duskveil",
      starts: [1060, 640],
      acts: [{ at: -1, strike: "boss" }],
    },
  ],
};

export const PRISMELL_REEL = seenFrom(LIGHT, {
  // Still: both carriers and the heart, the lamp out of sight.
  "prismell-heart": [
    [0, 790, 470, 1240],
    [5, 790, 470, 1240],
  ],
  // With the light, from the lamp to the heart, all at one slow speed.
  "prismell-follows": [
    [0, 590, 470, 1000],
    [PRISMELL.carries - 0.4, 590, 470, 1000],
    [PRISMELL.carries + 1.6, 890, 470, 1000],
    [5, 890, 470, 1000],
  ],
});
