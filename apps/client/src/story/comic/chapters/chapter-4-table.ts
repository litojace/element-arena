/**
 * Chapter 4, panel 15: round the mortar, the evening after the Keeper. Each
 * friend brings the clue its own land gave, a small picture of it floats up
 * over the table, and out of four true things they make one wrong one. Then
 * what they are looking for gets its name, and one of them doesn't cheer.
 *
 * The player says nothing here, on any page: that silence is its mistake,
 * and chapter 7 pays for it.
 */
import type {
  ComicActor,
  ComicBubble,
  ComicPanel,
  PictureProp,
  ThingInHand,
} from "../comic-types";

type Seat =
  "you" | "wombolder" | "tidefin" | "astrabun" | "auralynx" | "mystowl";
/** Their places on the Nest's deck, round the mortar (heights-nest.ts). */
const SEATS: Record<Seat, { x: number; bottom: number }> = {
  you: { x: 19.5, bottom: 25.5 },
  wombolder: { x: 28, bottom: 24 },
  tidefin: { x: 39.5, bottom: 22.6 },
  astrabun: { x: 60.5, bottom: 22.6 },
  auralynx: { x: 72, bottom: 24 },
  mystowl: { x: 80.5, bottom: 25.5 },
};
/** The mochi they were given, held at the chest. */
const mochi: ThingInHand = {
  picture: "heights-mochi-dawn",
  x: 13,
  up: -5,
  width: 13,
};
const seated = (who: Seat, more: Partial<ComicActor> = {}): ComicActor => ({
  who,
  pose: "sit",
  facing: SEATS[who].x < 50 ? "right" : "left",
  mood: "normal",
  has: mochi,
  spot: { ...SEATS[who], height: 21 },
  ...more,
});
/** Everyone in their seat, some of them doing something. */
const round = (doing: Partial<Record<Seat, Partial<ComicActor>>> = {}) =>
  (Object.keys(SEATS) as Seat[]).map((who) => seated(who, doing[who]));

/** On its bed behind them, awake and small in the evening. */
const awake: ComicActor = {
  who: "snoozaku",
  pose: "idle",
  facing: "down",
  mood: "normal",
  spot: { x: 50, bottom: 36.2, height: 24 },
};
/** Fed, and asleep in earnest. */
const asleep: ComicActor = {
  who: "snoozaku",
  pose: "sit",
  facing: "down",
  spot: awake.spot,
};

/** Wombolder, once the clues have it on its feet. */
const STANDING: Partial<ComicActor> = { pose: "idle", mood: "focus" };

const onTheTable: PictureProp[] = [
  {
    picture: "heights-mortar",
    front: true,
    spot: { x: 50, bottom: 21.6, height: 15 },
  },
  {
    picture: "heights-tea",
    front: true,
    spot: { x: 77.1, bottom: 24, height: 4.4 },
  },
];

/**
 * What each land said, in the order the lands were visited: two on each side
 * of the moon-bed, the last two either side of the moon.
 */
const CLUES = [
  { picture: "clue-mountain", x: 20, bottom: 75 },
  { picture: "clue-sea", x: 37, bottom: 76.5 },
  { picture: "clue-cats", x: 63, bottom: 76.5 },
  { picture: "clue-nest", x: 81, bottom: 75 },
] as const;
const CLUE_HEIGHT = 16.5;
/** The first `n` clues over the table, the last of them coming in at `at`. */
const clues = (n: number, at?: number): PictureProp[] =>
  CLUES.slice(0, n).map(({ picture, x, bottom }, i) => ({
    picture,
    front: true,
    afloat: true,
    spot: { x, bottom, height: CLUE_HEIGHT },
    ...(at !== undefined && i === n - 1 ? { at, over: 900 } : {}),
  }));

const WHOLE_TABLE = { x: 0, y: 7, zoom: 1.3 } as const;
const NEST = { backdrop: "heights-nest", width: 1 } as const;
/** A clue comes up this long after its bubble. */
const CLUE_AFTER = 1000;

const clueTold = (
  n: number,
  bubble: ComicBubble & { at: number },
  actors: ComicActor[],
): ComicPanel => ({
  ...NEST,
  ms: bubble.at + 3300,
  cues: [{ at: bubble.at + CLUE_AFTER, cue: "chime", volume: 0.35 }],
  camera: { from: WHOLE_TABLE, to: WHOLE_TABLE, ms: 1 },
  actors,
  props: [...onTheTable, ...clues(n, bubble.at + CLUE_AFTER)],
  bubbles: [bubble],
});

const firstClue = clueTold(
  1,
  {
    who: "wombolder",
    line: "story.ch4.evening.notMountain",
    left: 3,
    right: 56,
    top: 35,
    at: 2600,
  },
  [awake, ...round()],
);
/** Before the first answer, the question they are all here for. */
export const notTheMountain: ComicPanel = {
  ...firstClue,
  cues: [{ at: 0, cue: "breeze", volume: 0.5 }, ...(firstClue.cues ?? [])],
  caption: "story.ch4.evening.thatNight",
  captionAt: 200,
  // Past the clue, up on the left.
  captionLeft: 22,
};
export const notTheSea = clueTold(
  2,
  {
    who: "tidefin",
    line: "story.ch4.evening.notSea",
    left: 14,
    right: 52,
    top: 35,
    at: 500,
  },
  [awake, ...round()],
);
export const hidesBetter = clueTold(
  3,
  {
    who: "mystowl",
    line: "story.ch4.evening.hidesBetter",
    left: 56,
    right: 3,
    top: 35,
    at: 500,
  },
  [awake, ...round()],
);

/** The fourth, from the one who had it: in to Snoozaku over the table. */
export const inMyMouth: ComicPanel = {
  ...NEST,
  ms: 4400,
  cues: [{ at: 2600, cue: "chime", volume: 0.35 }],
  camera: {
    from: WHOLE_TABLE,
    to: { x: 0, y: 11.5, zoom: 1.4 },
    ms: 3000,
  },
  actors: [{ ...awake, moods: [{ at: 1200, mood: "hurt" }] }, ...round()],
  props: [...onTheTable, ...clues(4, 2600)],
  bubbles: [
    {
      who: "snoozaku",
      line: "story.ch4.evening.inMyMouth",
      left: 58,
      right: 20,
      top: 35,
      at: 600,
    },
  ],
};

/** All four together, and what they make of them. */
export const notAKeeper: ComicPanel = {
  ...NEST,
  ms: 4200,
  cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
  camera: { from: WHOLE_TABLE, to: WHOLE_TABLE, ms: 1 },
  actors: [
    asleep,
    // The first to stand up.
    ...round({
      wombolder: { holds: [{ at: 300, pose: "idle" }], mood: "focus" },
    }),
  ],
  props: [...onTheTable, ...clues(4)],
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.notAKeeper",
      left: 15,
      right: 52,
      top: 29,
      at: 600,
    },
  ],
};

/**
 * What is at stake, the only time the story says it. Quiet: no wind, no
 * chime, no clues over the table, no joke.
 */
export const hearNothing: ComicPanel = {
  ...NEST,
  ms: 5600,
  camera: {
    from: { x: 0, y: 9, zoom: 1.4 },
    to: { x: 0, y: 14, zoom: 1.6 },
    ms: 5200,
  },
  actors: [
    asleep,
    ...round({
      wombolder: STANDING,
      tidefin: { mood: "focus" },
      auralynx: { mood: "happy", moods: [{ at: 2600, mood: "normal" }] },
      mystowl: { facing: "right" },
    }),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch4.evening.gettingWorse",
      left: 28,
      right: 40,
      top: 8,
      at: 700,
    },
    {
      who: "auralynx",
      line: "story.ch4.evening.hearNothing",
      left: 58,
      right: 3,
      top: 28,
      at: 2600,
    },
  ],
};
/** … and it lands: close on Wombolder, still, you beside it. */
export const nothingAtAll: ComicPanel = {
  ...NEST,
  ms: 4600,
  camera: {
    from: { x: 40, y: -5, zoom: 2.1 },
    to: { x: 44, y: -7, zoom: 2.3 },
    ms: 4400,
  },
  actors: [
    asleep,
    ...round({
      wombolder: { ...STANDING, mood: "normal" },
      auralynx: { mood: "normal" },
    }),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.nothingAtAll",
      left: 34,
      right: 30,
      top: 10,
      at: 1300,
    },
  ],
};

export const weFindIt: ComicPanel = {
  ...NEST,
  ms: 4400,
  camera: {
    from: { x: 12, y: 10, zoom: 1.5 },
    to: { x: 14, y: 11, zoom: 1.6 },
    ms: 4000,
  },
  actors: [
    asleep,
    ...round({
      wombolder: STANDING,
      tidefin: { holds: [{ at: 2300, pose: "idle" }], mood: "focus" },
    }),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.weFindIt",
      left: 3,
      right: 50,
      top: 6,
      at: 500,
    },
    {
      who: "tidefin",
      line: "story.ch4.evening.weStopIt",
      left: 36,
      right: 42,
      top: 26,
      at: 2600,
    },
  ],
};

/** Where the page on what is out there leaves the camera, its next's start. */
const NEAR_THE_TEA = { x: -14, y: 11, zoom: 1.6 };
/** Auralynx says what is out there … */
export const everySong: ComicPanel = {
  ...NEST,
  ms: 3800,
  camera: {
    from: { x: -12, y: 10, zoom: 1.5 },
    to: NEAR_THE_TEA,
    ms: 3600,
  },
  actors: [
    asleep,
    ...round({
      wombolder: STANDING,
      tidefin: { pose: "idle", mood: "focus" },
      mystowl: { mood: "happy" },
    }),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "auralynx",
      line: "story.ch4.evening.outThere",
      left: 50,
      right: 3,
      top: 6,
      at: 500,
    },
  ],
};
/** … and Astrabun gives it its name, under its breath. */
export const theWrongNote: ComicPanel = {
  ...NEST,
  ms: 4200,
  cues: [{ at: 2900, cue: "cup" }],
  camera: {
    from: NEAR_THE_TEA,
    to: { x: -20, y: -14, zoom: 1.85 },
    ms: 3800,
  },
  actors: [
    asleep,
    ...round({
      wombolder: STANDING,
      tidefin: { pose: "idle", mood: "focus" },
      // It looks into its tea. There is nothing in the tea.
      mystowl: { mood: "happy", moods: [{ at: 2800, mood: "normal" }] },
    }),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "astrabun",
      line: "story.ch4.evening.theWrongNote",
      voice: "whisper",
      left: 36,
      right: 30,
      top: 14,
      at: 900,
    },
  ],
};

/** Up on its feet behind you, a paw in the air: it is in. */
const cheering = (
  who: Seat,
  x: number,
  bottom: number,
  by = 1.9,
): ComicActor => ({
  who,
  pose: "idle",
  facing: "down",
  mood: "happy",
  reach: { by, at: -600, free: true },
  spot: { x, bottom, height: 24 },
});
/**
 * Close on the one that doesn't cheer. And beside it you look at your own
 * paw: up or down, nobody can tell.
 */
export const areYouIn: ComicPanel = {
  ...NEST,
  ms: 5600,
  camera: {
    from: { x: -20, y: -1, zoom: 1.5 },
    // (All of Tidefin still in it, its gills too.)
    to: { x: -24, y: -7, zoom: 1.72 },
    at: 1800,
    ms: 2600,
  },
  actors: [
    asleep,
    cheering("tidefin", 42.5, 26),
    cheering("wombolder", 50.5, 20),
    cheering("astrabun", 57.5, 26),
    cheering("auralynx", 64.5, 27, 2.2),
    {
      who: "you",
      pose: "idle",
      facing: "down",
      mood: "normal",
      reach: { by: 1.3, at: -600, free: true },
      spot: { x: 72, bottom: 23, height: 25 },
    },
    {
      who: "mystowl",
      pose: "idle",
      facing: "left",
      mood: "normal",
      turns: [{ at: 3000, facing: "down" }],
      spot: { x: 81.5, bottom: 24, height: 25 },
    },
  ],
  // Behind them now: they have stepped in front of it.
  props: [{ ...onTheTable[0], front: false }],
  bubbles: [
    {
      who: "tidefin",
      line: "story.ch4.evening.youIn",
      left: 3,
      right: 60,
      top: 5,
      at: 500,
    },
    {
      who: "mystowl",
      line: "story.ch4.evening.somebodyShould",
      left: 56,
      right: 3,
      top: 5,
      at: 3400,
    },
  ],
};
