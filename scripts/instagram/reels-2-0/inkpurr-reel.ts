/**
 * Four friends against Inkpurr: five cats, and only one has a shadow.
 *
 * 1. Under the Reel's opening one cat bursts into five, round the friends. The
 *    real one is by the lower lantern, and has a shadow; a copy is by the upper
 *    one, and has none.
 * 2. For three seconds nobody strikes and the camera is still: whoever watches
 *    can find it. The friends peer at four of them, never at the real one.
 * 3. Pyranda hits a copy. It pops, and a curse clings to Pyranda.
 * 4. They see the shadow, and run to it. Six hits in a row, a beat apart, and
 *    the copies vanish.
 * 5. Lumoth's flare ends the night: it melts into its puddle.
 *
 * Neither Cragmuff's story nor Tidelotl's: here the viewer knows more than the
 * friends do.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import { beatFrames } from "./beats";
import { FPS } from "./plan";
import type { Act, Place } from "./script";
import { scripted, type Fight } from "./scripted";

/** When (s) it splits, Pyranda hits the copy, and the last of the six hits
 * lands. */
export const INKPURR = { splits: 1, wrong: 5.9, found: 9.4 };

/** Its eyes are shut and its face is whole for a sixth of a second, before that
 * melts into the puddle too: slowly, to be seen. */
export const ASLEEP = { from: 13.1, seconds: 1.7, rate: 0.06 };

/** The six hits land a beat of the song apart. */
const BEAT = beatFrames("spire") / FPS;
/** One basic attack, felt on hit `n` of the six, `flies` seconds after it is
 * pressed. */
const strikes = (n: number, flies: number): Act[] => {
  const at = INKPURR.found - (6 - n) * BEAT - flies;
  return [
    { at, strike: "boss" },
    { at: at + 2 / FPS, strike: null },
  ];
};

/** The copy they hit, the real one, and where the one cat stood before. */
const COPY: Place = [800, 430],
  REAL: Place = [445, 655],
  FIRST: Place = [620, 430];

/** Till it splits they fight the one cat there is, and then stare at where it
 * was: a look at the boss would follow the real one, and give it away. */
const before: Act[] = [
  { at: -1.6, strike: "boss" },
  { at: INKPURR.splits - 0.2, strike: null },
  { at: INKPURR.splits - 0.2, look: FIRST },
];
/** Its core is open: all at it, till the flare bursts. */
const finish: Act[] = [
  { at: INKPURR.found + 0.3, strike: "boss" },
  { at: INKPURR.found + 2.4, strike: null },
];
const looks = (at: number, look: Place): Act => ({ at, look });

const STORY: Fight = {
  on: {
    boss: "gloomshade",
    cue: {
      stands: FIRST,
      attacks: [{ kind: "split", lands: INKPURR.splits }],
      travels: true,
      facesUs: true,
      // The last chapter: it splits again each time its core closes.
      chapter: { phase: 3, peril: 3 },
      plain: true,
      // All five land on one half of the court, the real one at (445, 655) by
      // the lower lantern, a copy by the upper one, and stay for five seconds.
      run: 916493,
      health: 0.098,
    },
  },
  seconds: 13.4,
  slow: ASLEEP,
  blow: INKPURR.found,
  bossBar: 0,
  // Empty by then: the last picture is the sleeping cat's.
  bossBarUntil: 13,
  // It looks at us: their numbers on both sides of its face.
  aside: { me: [-118, -40], p2: [-118, 45], p3: [118, -40], p4: [118, 45] },
  actors: [
    {
      name: "lumi",
      champion: "lumoth",
      starts: [560, 560],
      acts: [
        ...before,
        { at: 1.2, run: [690, 280] },
        looks(1.2, [800, 210]),
        { at: 3, run: [605, 235] },
        looks(3, [445, 225]),
        { at: 4.6, run: [625, 320] },
        looks(4.6, COPY),
        { at: 6.3, run: [600, 510] },
        looks(6.3, REAL),
        ...strikes(1, 0.07),
        ...strikes(5, 0.07),
        { at: INKPURR.found + 0.2, cast: ULT_SLOT, aim: "boss" },
      ],
    },
    {
      name: "ember",
      champion: "pyranda",
      starts: [690, 560],
      acts: [
        ...before,
        { at: 1.2, run: [665, 465] },
        looks(1.2, COPY),
        { at: 2.9, run: [650, 400] },
        { at: 4.3, run: [665, 465] },
        { at: INKPURR.wrong - 0.2, strike: COPY },
        { at: INKPURR.wrong - 0.13, strike: null },
        // Into the lantern's light, which lifts the curse: ahead of the
        // others, whom it would spread to, and clear of the words.
        { at: 6.1, run: [600, 700] },
        { at: 7.15, run: [390, 708] },
        looks(7.15, REAL),
        ...strikes(4, 0),
        ...finish,
      ],
    },
    {
      name: "bubbles",
      champion: "tidefin",
      starts: [500, 500],
      acts: [
        ...before,
        { at: 1.2, run: [555, 290] },
        looks(1.2, [445, 225]),
        { at: 2.7, run: [560, 400] },
        looks(2.7, COPY),
        { at: 4.2, run: [530, 330] },
        looks(4.2, [445, 225]),
        { at: 6.4, run: [500, 500] },
        looks(6.4, REAL),
        ...strikes(2, 0.05),
        ...strikes(6, 0.04),
        ...finish,
      ],
    },
    {
      name: "shardy",
      champion: "auralynx",
      starts: [745, 480],
      acts: [
        ...before,
        { at: 1.2, run: [690, 610] },
        looks(1.2, [800, 690]),
        { at: 3.4, run: [672, 560] },
        { at: 4.8, run: [690, 630] },
        { at: 7.35, run: [562, 620] },
        looks(6.5, REAL),
        ...strikes(3, 0),
        ...finish,
      ],
    },
  ],
  path: [
    // Still, so that whoever watches can look for the shadow, and wide enough
    // for the fake that drifts off to the right until it vanishes.
    [0, 640, 412, 1240],
    // Once the flare is over, in on the cat asleep, its puddle whole.
    [13.2, 640, 412, 1240],
    [13.65, 457, 650, 660],
  ],
};

export const INKPURR_REEL = { "inkpurr-yard": scripted(STORY) };
