/**
 * Four friends against Lumiwick: it flies out of reach, until all three fires
 * burn at once (next-bosses/PLAN.md on the pictures branch).
 *
 * A trial of the picture, with the looks of before the bosses' new ones: how
 * wide it must be to hold the three fires and the boss over them.
 */
import type { Place } from "./script";
import { seenFrom, type Fight } from "./scripted";

/** When (s) it flies up. */
export const LUMIWICK = { flies: 0.2 };
/** Its place, right of the three fires. */
const HOME: Place = [1100, 480];
const TOP: Place = [800, 260],
  LEFT: Place = [600, 560],
  RIGHT: Place = [1000, 560];

const FIRES: Omit<Fight, "path"> = {
  on: {
    boss: "emberwing",
    cue: {
      stands: HOME,
      attacks: [{ kind: "brazier-lighting", lands: LUMIWICK.flies }],
      facesUs: true,
      chapter: { phase: 1, peril: 3 },
      plain: true,
    },
  },
  seconds: 6,
  blow: 4,
  // Each stands two seconds by a fire, and all three then burn together.
  actors: [
    {
      name: "inkling",
      champion: "shadopus",
      starts: [800, 640],
      acts: [{ at: 1.2, run: [RIGHT[0] - 40, RIGHT[1] + 35] }],
    },
    {
      name: "mochi",
      champion: "mossloth",
      starts: [700, 690],
      acts: [{ at: 1, run: [LEFT[0] + 40, LEFT[1] + 35] }],
    },
    {
      name: "hoot",
      champion: "mystowl",
      starts: [780, 460],
      acts: [{ at: 1, run: [TOP[0], TOP[1] + 45] }],
    },
    {
      name: "frosty",
      champion: "glacelle",
      starts: [920, 700],
      acts: [{ at: -1, strike: "boss" }],
    },
  ],
};

export const LUMIWICK_REEL = seenFrom(FIRES, {
  // Any closer and it cuts the boss at the right or a fire at the left.
  "lumiwick-fires": [
    [0, 875, 460, 1240],
    [6, 875, 460, 1240],
  ],
});
