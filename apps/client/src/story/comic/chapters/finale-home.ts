/**
 * The morning after (docs/story/read-through/finale.md on
 * claude/story-read-through, F18 and F19): the seven Keepers go home, each
 * its own way, and the road to the Coliseum is open again.
 */
import type { GuestId } from "../cast";
import type {
  ComicActor,
  ComicBubble,
  ComicPage,
  ComicPanel,
} from "../comic-types";
import { TUNED } from "./finale-name";

const MORNING = {
  backdrop: "vale-dawn",
  width: 1,
  cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
} satisfies Partial<ComicPanel>;

const keeper = (
  who: GuestId,
  spot: ComicActor["spot"],
  facing: ComicActor["facing"],
  more: Partial<ComicActor> = {},
): ComicActor => ({ who, pose: "idle", facing, spot, ...more });

/** Those who stay, seen from behind, seeing them off. */
const STAYING: readonly ComicActor[] = [
  {
    who: "you",
    pose: "idle",
    facing: "up",
    spot: { x: 47, bottom: 6, height: 38 },
  },
  {
    who: "fawnfare",
    pose: "idle",
    facing: "up",
    ...TUNED,
    spot: { x: 56, bottom: 6, height: 27 },
  },
];

/** Up they go, and say so from there. */
const RISES = {
  begins: { up: -6 },
  legs: [{ at: 100, ms: 1100, to: { up: 0 } }],
} satisfies Partial<ComicActor>;

/** Two set off: what they are, and a line each, left then right. */
const setOff = (
  id: string,
  ms: number,
  actors: readonly ComicActor[],
  bubbles: ComicBubble[],
  caption?: ComicPanel["caption"],
): ComicPage => ({
  id,
  panels: [{ ...MORNING, ms, actors: [...actors], bubbles, caption }],
});

export const GOING_HOME: readonly ComicPage[] = [
  setOff(
    "everybody-visits",
    7600,
    [
      ...STAYING,
      keeper("tidelotl", { x: 17, bottom: 12, height: 57 }, "right", {
        mood: "happy",
      }),
      keeper("lumiwick", { x: 84, bottom: 42, height: 38 }, "left", {
        on: "the air",
        noShadow: "in the air",
        // It takes off, and calls down.
        begins: { x: -4, up: -8 },
        legs: [{ at: 2400, ms: 1600, to: { x: 0, up: 0 } }],
      }),
    ],
    [
      {
        who: "tidelotl",
        line: "story.finale.byRoyalOrder",
        left: 6,
        right: 58,
        top: 14,
        at: 600,
      },
      {
        who: "lumiwick",
        line: "story.finale.tuesdays",
        left: 58,
        right: 4,
        top: 14,
        at: 4200,
      },
    ],
    // The page before was the evening's party.
    "story.finale.nextMorning",
  ),
  setOff(
    "dont-knock",
    8200,
    [
      ...STAYING,
      keeper("snoozaku", { x: 17, bottom: 11, height: 58 }, "right", {
        pose: "sit",
      }),
      keeper("cragmuff", { x: 82, bottom: 11, height: 56 }, "left"),
    ],
    [
      {
        who: "snoozaku",
        line: "story.finale.bestNap",
        left: 24,
        right: 48,
        top: 5,
        at: 600,
      },
      {
        who: "cragmuff",
        line: "story.finale.dontKnock",
        left: 56,
        right: 8,
        top: 6,
        at: 3800,
      },
    ],
  ),
  setOff(
    "i-exit",
    7600,
    [
      ...STAYING,
      // Two of it. The right one goes.
      keeper("inkpurr", { x: 12, bottom: 12, height: 40 }, "right"),
      keeper("inkpurr", { x: 29, bottom: 12, height: 40 }, "right", {
        mood: "happy",
      }),
      keeper("prismell", { x: 79.5, bottom: 12, height: 60 }, "right", {
        // It slides off, and says so.
        begins: { x: -2.5 },
        legs: [{ at: 2200, ms: 1800, to: { x: 0 } }],
      }),
    ],
    [
      {
        who: "inkpurr",
        from: 3,
        line: "story.finale.onlyOneOfMe",
        left: 14,
        right: 56,
        top: 6,
        at: 600,
      },
      {
        who: "prismell",
        line: "story.finale.iExit",
        left: 56,
        right: 14,
        top: 6,
        at: 3800,
      },
    ],
  ),
  setOff(
    "just-off",
    6000,
    [
      ...STAYING,
      keeper("crackle", { x: 33, bottom: 50, height: 28 }, "right", {
        on: "the air",
        noShadow: "in the air",
        ...RISES,
      }),
      keeper("fizz", { x: 67, bottom: 50, height: 28 }, "left", {
        on: "the air",
        noShadow: "in the air",
        mood: "happy",
        ...RISES,
      }),
    ],
    [
      {
        who: "crackle",
        line: "story.finale.wereOff",
        left: 6,
        right: 70,
        top: 10,
        at: 1100,
      },
      {
        who: "fizz",
        line: "story.finale.notOffKey",
        voice: "shout",
        left: 72,
        right: 2,
        top: 6,
        at: 2400,
      },
    ],
  ),
];

/** F19 · the road is clear, and the match you came for is still there. */
export const RACE_YOU_THERE: readonly ComicPage[] = [
  {
    id: "roads-open",
    panels: [
      {
        ...MORNING,
        backdrop: "vale-gates-open",
        ms: 6400,
        camera: {
          from: { x: 0, y: 0, zoom: 1 },
          to: { x: -3, y: -2, zoom: 1.12 },
          ms: 6400,
        },
        actors: [
          {
            who: "wombolder",
            pose: "idle",
            facing: "right",
            mood: "happy",
            spot: { x: 24, bottom: 8, height: 46 },
          },
          {
            who: "you",
            pose: "idle",
            // To him: the running starts on the next page.
            facing: "left",
            mood: "happy",
            spot: { x: 54, bottom: 8, height: 44 },
          },
        ],
        bubbles: [
          {
            who: "wombolder",
            line: "story.finale.roadsOpen",
            left: 4,
            right: 62,
            top: 6,
            at: 700,
          },
          {
            who: "wombolder",
            line: "story.finale.stillOneMatch",
            left: 24,
            right: 46,
            top: 10,
            at: 3300,
          },
        ],
      },
    ],
    replies: [
      { id: "wholeVillage", line: "story.finale.wholeVillage" },
      { id: "raceYou", line: "story.finale.raceYou" },
    ],
  },
  {
    id: "good-at-waiting",
    panels: [
      {
        backdrop: "gate-open",
        width: 1,
        ms: 5600,
        cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
        actors: [
          {
            who: "wombolder",
            pose: "idle",
            facing: "right",
            begins: { x: -44 },
            legs: [{ at: 700, ms: 2000, to: { x: 0 }, gait: "run" }],
            spot: { x: 23, bottom: 8, height: 40 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "right",
            mood: "happy",
            begins: { x: -56 },
            legs: [{ at: 200, ms: 1800, to: { x: 0 }, gait: "run" }],
            spot: { x: 42, bottom: 8, height: 40 },
          },
          {
            who: "tidefin",
            pose: "sit",
            facing: "left",
            mood: "happy",
            spot: { x: 61, bottom: 8, height: 40 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.finale.goodAtWaiting",
            left: 58,
            right: 4,
            top: 5,
            at: 2600,
          },
        ],
      },
    ],
  },
];
