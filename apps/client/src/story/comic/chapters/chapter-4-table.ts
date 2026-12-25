/**
 * Chapter 4, panel 15: round the mortar, the evening after the Keeper. Each
 * friend brings the clue its own land gave, a small picture of it floats up
 * over the table, and out of four true things they make one wrong one. Then
 * what they are looking for gets its name, and one of them doesn't cheer.
 *
 * The player says nothing here, on any page: that silence is its mistake,
 * and chapter 7 pays for it.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type {
  ComicActor,
  ComicBubble,
  ComicPanel,
  Facing,
  PictureProp,
  ThingInHand,
} from "../comic-types";

type Seat =
  "you" | "wombolder" | "tidefin" | "astrabun" | "auralynx" | "mystowl";
/** Their places across the Nest's deck, three each side of the mortar. */
const SEATS: Record<Seat, number> = {
  you: 21.7,
  wombolder: 30.5,
  tidefin: 40.5,
  astrabun: 59.5,
  auralynx: 69.5,
  mystowl: 78.3,
};
/** Where each one's mochi is, from its chest as it faces right: on its near
 *  paw, or on the deck before one with wings. */
const MOCHI_AT: Record<Seat, Pick<ThingInHand, "x" | "up">> = {
  you: { x: 10, up: -7 },
  wombolder: { x: 14, up: -10 },
  tidefin: { x: 10, up: -6 },
  astrabun: { x: 12, up: -5 },
  auralynx: { x: 11, up: -5 },
  mystowl: { x: 20, up: -19 },
};
/** The mochi they were given, and nothing else in those hands. */
const mochiOf = (who: Seat): ThingInHand => ({
  picture: "heights-mochi-dawn",
  width: 13,
  ...MOCHI_AT[who],
  ...(who === "you" ? {} : { fillsHands: true }),
});
/** Listeners look at who speaks; who speaks, and all of them if it is
 *  Snoozaku, look at the middle of the table. */
const looksAt = (who: Seat, speaker?: Seat): Facing => {
  const to = speaker && speaker !== who ? SEATS[speaker] : 50;
  return SEATS[who] < to ? "right" : "left";
};
const seated = (who: Seat, more: Partial<ComicActor> = {}): ComicActor => ({
  who,
  pose: "sit",
  mood: "normal",
  has: mochiOf(who),
  spot: { x: SEATS[who], bottom: HEIGHTS_GROUND.nestDeck, height: 21 },
  ...more,
});
/** Who the table listens to, from the start or from `at` on. */
interface Talk {
  who: Seat;
  then?: { who: Seat; at: number };
}
/** Everyone in their seat, some of them doing something, all of them turned
 *  to who speaks. */
const round = (
  talk?: Talk,
  doing: Partial<Record<Seat, Partial<ComicActor>>> = {},
) =>
  (Object.keys(SEATS) as Seat[]).map((who) => {
    const facing = looksAt(who, talk?.who);
    const next = talk?.then && looksAt(who, talk.then.who);
    return seated(who, {
      facing,
      ...(talk?.then && next && next !== facing
        ? { turns: [{ at: talk.then.at, facing: next }] }
        : {}),
      ...doing[who],
    });
  });

/** On its bed behind them, awake and small in the evening. */
const awake: ComicActor = {
  who: "snoozaku",
  pose: "idle",
  facing: "down",
  mood: "normal",
  on: "the bed",
  spot: { x: 50, bottom: 36.2, height: 24 },
};
/** Fed, and asleep in earnest. */
const asleep: ComicActor = {
  who: "snoozaku",
  pose: "sit",
  facing: "down",
  on: "the bed",
  spot: awake.spot,
};

/** Wombolder, once the clues have it on its feet. */
const STANDING: Partial<ComicActor> = { pose: "idle", mood: "focus" };

const onTheTable: PictureProp[] = [
  {
    picture: "heights-mortar",
    front: true,
    spot: { x: 50, bottom: HEIGHTS_GROUND.nestMortar, height: 15 },
  },
  {
    picture: "heights-tea",
    front: true,
    spot: { x: 74.4, bottom: HEIGHTS_GROUND.nestDeck - 1.2, height: 4.4 },
  },
];

/**
 * What each land said, in the order the lands were visited: two on each side
 * of the moon-bed, the last two either side of the moon.
 */
const CLUES = [
  { picture: "clue-mountain", x: 16, bottom: 69.5 },
  { picture: "clue-sea", x: 35, bottom: 74.5 },
  { picture: "clue-cats", x: 62.4, bottom: 74.5 },
  { picture: "clue-nest", x: 84, bottom: 69.5 },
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

const WHOLE_TABLE = { x: 0, y: 4, zoom: 1.2 } as const;
/** The table lower and nearer, more night over it for the narrator's words. */
const NARRATED = { x: 6, y: 12.5, zoom: 1.25 } as const;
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
    left: 20,
    right: 66,
    top: 35,
    at: 2600,
  },
  [awake, ...round({ who: "wombolder" })],
);
/** Before the first answer, the question they are all here for. */
export const notTheMountain: ComicPanel = {
  ...firstClue,
  cues: [{ at: 0, cue: "breeze", volume: 0.5 }, ...(firstClue.cues ?? [])],
  caption: "story.ch4.evening.thatNight",
  captionAt: 200,
  // Over the bed's moon and the clue, and short of the real moon's glow.
  camera: { from: NARRATED, to: NARRATED, ms: 1 },
  captionLeft: 2,
  captionRight: 22,
  captionTop: 2,
};
export const notTheSea = clueTold(
  2,
  {
    who: "tidefin",
    line: "story.ch4.evening.notSea",
    left: 30,
    right: 50,
    top: 35,
    at: 500,
  },
  [awake, ...round({ who: "tidefin" })],
);
export const hidesBetter = clueTold(
  3,
  {
    who: "mystowl",
    line: "story.ch4.evening.hidesBetter",
    left: 74,
    right: 6,
    top: 35,
    at: 500,
  },
  [awake, ...round({ who: "mystowl" })],
);

/** The fourth, from the one who had it: in to Snoozaku over the table. */
export const inMyMouth: ComicPanel = {
  ...NEST,
  ms: 4400,
  cues: [{ at: 2600, cue: "chime", volume: 0.35 }],
  camera: {
    from: WHOLE_TABLE,
    to: { x: 0, y: 4, zoom: 1.24 },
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
    ...round(
      { who: "wombolder" },
      {
        wombolder: { holds: [{ at: 300, pose: "idle" }], mood: "focus" },
      },
    ),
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
    // (Round all of them, to the last beak.)
    from: { x: 0, y: 1, zoom: 1.26 },
    to: { x: 0, y: -3, zoom: 1.4 },
    ms: 5200,
  },
  actors: [
    asleep,
    ...round(
      { who: "tidefin", then: { who: "auralynx", at: 2400 } },
      {
        wombolder: STANDING,
        tidefin: { mood: "focus" },
        auralynx: { mood: "happy", moods: [{ at: 2600, mood: "normal" }] },
        // It knows more than it says, and looks away.
        mystowl: { facing: "right", turns: undefined },
      },
    ),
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
    from: { x: 40, y: -20, zoom: 2.1 },
    to: { x: 44, y: -26, zoom: 2.3 },
    ms: 4400,
  },
  actors: [
    asleep,
    ...round(
      { who: "wombolder" },
      {
        wombolder: { ...STANDING, mood: "normal" },
        auralynx: { mood: "normal" },
      },
    ),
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
    // On the two who speak, up to Astrabun: Auralynx is out of the picture.
    // (The moon and the nest's hanging stars are out of it too, above.)
    from: { x: 27, y: -19, zoom: 1.65 },
    to: { x: 26, y: -20, zoom: 1.72 },
    ms: 4000,
  },
  actors: [
    asleep,
    ...round(
      { who: "wombolder", then: { who: "tidefin", at: 2300 } },
      {
        wombolder: STANDING,
        tidefin: { holds: [{ at: 2300, pose: "idle" }], mood: "focus" },
      },
    ),
  ],
  props: onTheTable,
  bubbles: [
    {
      who: "wombolder",
      line: "story.ch4.evening.weFindIt",
      left: 36,
      right: 42,
      top: 6,
      at: 500,
    },
    {
      who: "tidefin",
      line: "story.ch4.evening.weStopIt",
      left: 56,
      right: 24,
      top: 14,
      at: 2600,
    },
  ],
};

/** Where the page on what is out there leaves the camera, its next's start. */
const NEAR_THE_TEA = { x: -24.8, y: -10, zoom: 1.75 };
/** Auralynx says what is out there … */
export const everySong: ComicPanel = {
  ...NEST,
  ms: 3800,
  camera: {
    // From Tidefin's tail to the lamps: Wombolder is out of the picture.
    from: { x: -26.2, y: -7, zoom: 1.65 },
    to: NEAR_THE_TEA,
    ms: 3600,
  },
  actors: [
    asleep,
    ...round(
      { who: "auralynx" },
      {
        wombolder: STANDING,
        tidefin: { pose: "idle", mood: "focus" },
        mystowl: { mood: "happy" },
      },
    ),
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
    to: { x: -23.4, y: -14, zoom: 1.85 },
    ms: 3800,
  },
  actors: [
    asleep,
    ...round(
      { who: "astrabun" },
      {
        wombolder: STANDING,
        tidefin: { pose: "idle", mood: "focus" },
        // It looks into its tea. There is nothing in the tea.
        mystowl: { mood: "happy", moods: [{ at: 2800, mood: "normal" }] },
      },
    ),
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

/** Up on its feet in a row with you, a paw out, turned to Mystowl: it is in. */
const cheering = (who: Seat, x: number, by = 1.9): ComicActor => ({
  who,
  pose: "idle",
  facing: "right",
  mood: "happy",
  reach: { by, at: -600, free: true },
  spot: { x, bottom: HEIGHTS_GROUND.nestDeck, height: 24 },
});
/**
 * Close on the one that doesn't cheer. And beside it you look at your own
 * paw: up or down, nobody can tell.
 */
export const areYouIn: ComicPanel = {
  ...NEST,
  ms: 5600,
  camera: {
    from: { x: 0, y: -5, zoom: 1.5 },
    // (All of Tidefin still in it, its gills too.)
    to: { x: 0, y: -11, zoom: 1.72 },
    at: 1800,
    ms: 2600,
  },
  actors: [
    asleep,
    cheering("tidefin", 28.5),
    cheering("wombolder", 36.5),
    cheering("astrabun", 43.5),
    cheering("auralynx", 56, 2.2),
    {
      who: "you",
      pose: "idle",
      facing: "down",
      mood: "normal",
      reach: { by: 1.3, at: -600, free: true },
      spot: { x: 63.5, bottom: HEIGHTS_GROUND.nestDeck, height: 25 },
    },
    {
      who: "mystowl",
      pose: "idle",
      facing: "left",
      mood: "normal",
      turns: [{ at: 3000, facing: "down" }],
      spot: { x: 72.5, bottom: HEIGHTS_GROUND.nestDeck, height: 25 },
    },
  ],
  props: [onTheTable[0]],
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
      left: 78,
      right: 0,
      top: 5,
      at: 3400,
    },
  ],
};
