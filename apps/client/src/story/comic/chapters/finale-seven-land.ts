/**
 * The end of the finale's comic after its third stage (finale-seed.ts): why
 * everybody leaned all season, and the seven Keepers coming down into the
 * hall (docs/story/finale.md on claude/story-design, panel 13, with F6, F7
 * and F13 of docs/story/read-through/finale.md on claude/story-read-through).
 */
import { splashAt } from "./chapter-2-waters";
import { arrived } from "./arrived";
import { CLOUD_COMES } from "../backdrops/roots";
import type {
  ComicActor,
  ComicCast,
  ComicPage,
  ComicPanel,
  PanelSpot,
} from "../comic-types";
import { inCard } from "../scenery/seven-cards";
import { QUAKE_JOLT_MS } from "../cues/quakes";
import { HALL_ROW, JUST_OFF } from "./hall-rows";

/** Each Keeper in its picture: how tall, and how far it leans, waiting. */
const IN_PICTURES: readonly (readonly [
  ComicCast,
  height: number,
  wobble: number,
])[] = [
  ["cragmuff", 17, -5],
  ["tidelotl", 18, 6],
  ["inkpurr", 18, -6],
  ["snoozaku", 17, 5],
  ["prismell", 20, -5],
  ["lumiwick", 19, 7],
];
const TWINS = [
  ["fizz", 13, -7, -1.4],
  ["crackle", 13, 7, 1.5],
] as const;
/** They wobble one after another; they lean in together. */
const WOBBLES = { at: 2300, each: 220, ms: 420 };
const LISTENS = { at: 1500, ms: 900, lean: 9 };

/** All as they are in it: tipping as we watch, tipped still, or listening. */
const pictured = (all: "wobble" | "tipped" | "lean"): ComicActor[] => {
  const one = (
    who: ComicCast,
    i: number,
    height: number,
    wobble: number,
    aside = 0,
  ): ComicActor => {
    const { x, bottom } = inCard(i);
    return {
      who,
      pose: "idle",
      facing: "right",
      layer: "mid",
      noShadow: "in a dream",
      lean: all === "lean" ? LISTENS.lean : wobble,
      leans: {
        wobble: { at: WOBBLES.at + i * WOBBLES.each, ms: WOBBLES.ms },
        tipped: undefined,
        lean: { at: LISTENS.at, ms: LISTENS.ms },
      }[all],
      on: "its picture",
      spot: { x: x + aside, bottom, height },
    };
  };
  return [
    ...IN_PICTURES.map(([who, height, wobble], i) =>
      one(who, i, height, wobble),
    ),
    ...TWINS.map(([who, height, wobble, aside]) =>
      one(who, IN_PICTURES.length, height, wobble, aside),
    ),
  ];
};

/** F6, page two · why they all leaned: seven small pictures, one Keeper each. */
export const LEANED_IN: readonly ComicPage[] = [
  {
    id: "seven-wobbled",
    panels: [
      {
        backdrop: "hum-cards",
        width: 1,
        ms: 5200,
        actors: pictured("wobble"),
        bubbles: [
          {
            who: "auralynx",
            line: "story.finale.newVoice",
            offstage: "left",
            left: 3,
            right: 57,
            top: 5,
            at: 600,
          },
        ],
      },
    ],
  },
  {
    // A page of its own: with both, the second lay over Cragmuff's picture.
    id: "tried-to-hush",
    panels: [
      {
        backdrop: "hum-cards",
        width: 1,
        ms: 4800,
        actors: pictured("tipped"),
        bubbles: [
          {
            who: "auralynx",
            line: "story.finale.triedToHush",
            offstage: "left",
            left: 3,
            right: 50,
            top: 5,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    id: "seven-leaned-in",
    panels: [
      {
        backdrop: "hum-cards",
        width: 1,
        ms: 8200,
        actors: pictured("lean"),
        bubbles: [
          {
            who: "auralynx",
            line: "story.finale.leanedIn",
            offstage: "left",
            left: 3,
            right: 55,
            top: 5,
            at: 600,
          },
          {
            who: "coilemur",
            line: "story.finale.standStraight",
            offstage: "right",
            left: 58,
            right: 3,
            top: 4,
            at: 4000,
          },
        ],
      },
    ],
  },
];

/** When each touches down, half a second after the one before it. */
const lands = (nth: number) => 400 + nth * 530;
/** Dropped from the roof: how long it falls. */
const FALL = 420;
const dropped = (nth: number, from = 95): Partial<ComicActor> => ({
  begins: { up: from },
  legs: [{ at: lands(nth) - FALL, ms: FALL, to: { up: 0 } }],
});

/** Lumiwick over Lumoth, on its string: one x, so the string always meets. */
const KITE = { x: 74.5, comes: { from: 34, ms: 1100 } } as const;
const LUMOTH: PanelSpot = {
  x: KITE.x,
  aside: 0.62,
  bottom: HALL_ROW.near,
  height: 30,
};
const LUMIWICK: PanelSpot = { x: KITE.x, bottom: 34, height: 34 };
const kiteComes: Pick<ComicActor, "begins" | "legs" | "stillComes"> = {
  begins: { x: KITE.comes.from },
  // (Its string flies in between them.)
  stillComes: { at: lands(5) - 400, ms: 400, lowOnly: true },
  legs: [{ at: lands(5) - KITE.comes.ms, ms: KITE.comes.ms, to: { x: 0 } }],
};

/** A very large nose, an inch from a very small one. */
const holdingItsRoof = {
  // Close: a very large nose, an inch from a very small one.
  backdrop: "root-cavern",
  width: 1,
  ms: 6800,
  lamp: { from: 0.85 },
  camera: {
    from: { x: 0, y: -2, zoom: 1.1 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 2600,
  },
  actors: [
    {
      who: "cragmuff",
      pose: "sit",
      facing: "right",
      spot: { x: 29, bottom: HALL_ROW.near, height: 58 },
    },
    {
      who: "fawnfare",
      pose: "idle",
      facing: "left",
      mood: "hurt",
      moods: [{ at: 3400, mood: "normal" }],
      spot: { x: 54.5, bottom: HALL_ROW.near, height: 32 },
    },
    {
      who: "you",
      // What it holds lay over the fawn's eye, held ahead.
      armsLow: true,
      pose: "idle",
      facing: "left",
      spot: { x: 67.5, bottom: HALL_ROW.near, height: 50 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "left",
      spot: { x: 87, bottom: HALL_ROW.near, height: 50 },
    },
  ],
  bubbles: [
    {
      who: "cragmuff",
      line: "story.finale.holdingItsRoof",
      left: 4,
      right: 56,
      top: 4,
      at: 900,
    },
    {
      who: "wombolder",
      line: "story.finale.wobblyBit",
      left: 62,
      right: 3,
      top: 8,
      at: 4000,
    },
  ],
} satisfies ComicPanel;

/** … and the ground gives a small kick, to show them. */
const KICKS = 700;
const itWasKicking: ComicPanel = {
  ...holdingItsRoof,
  ms: 4800,
  camera: undefined,
  cues: [{ at: KICKS - QUAKE_JOLT_MS.quake, cue: "quake" }],
  shake: { at: KICKS, strength: "light" },
  props: [
    {
      picture: "pebbles-a",
      spot: { x: 45, bottom: 6, height: 9 },
      motion: { kind: "hop", at: KICKS },
    },
    {
      picture: "pebbles-b",
      spot: { x: 75, bottom: 5, height: 9 },
      motion: { kind: "hop", at: KICKS + 90 },
    },
  ],
  actors: arrived(holdingItsRoof.actors),
  bubbles: [
    {
      who: "cragmuff",
      line: "story.finale.wasKicking",
      left: 40,
      right: 34,
      top: 10,
      at: 1700,
    },
  ],
};

/** Panel 13, over four pages: they land; the mountain; the candle; the plan. */
export const SEVEN_LAND: readonly ComicPage[] = [
  {
    id: "seven-land",
    panels: [
      {
        backdrop: "root-landing",
        width: 1,
        ms: 5600,
        lamp: { from: 0.85, to: 1, at: lands(0), ms: lands(6) - lands(0) },
        shake: { at: lands(0), strength: "light" },
        // The stones are still again before the splash. (The others come
        // down without a knock.)
        cues: [
          { at: lands(0), cue: "settle", cutAfter: 500 },
          { at: lands(1), cue: "splash", cutAfter: 900 },
          { at: lands(6), cue: "touchDown" },
        ],
        props: [
          {
            picture: "landing-puddle",
            spot: { x: 36.5, bottom: 3.5, height: 11 },
            at: lands(1) - 60,
            over: 260,
          },
          {
            picture: "landing-spotlight",
            spot: { x: 61.5, bottom: 22, height: 90 },
            at: lands(4) - 700,
            over: 500,
          },
          {
            picture: "landing-string",
            spot: { x: KITE.x, bottom: 9, height: 34 },
            slide: {
              from: { x: KITE.comes.from, y: 0 },
              at: lands(5) - KITE.comes.ms,
              ms: KITE.comes.ms,
              asLeg: true,
            },
          },
        ],
        // (Behind who lands in it, so that it goes up round them.)
        waters: [splashAt({ x: 36.5, bottom: 7, size: 0.5 }, lands(1), {})],
        puffs: [
          { of: "dust", x: 17, bottom: 8, size: 26, at: lands(0), ms: 1300 },
          { of: "dust", x: 89, bottom: 26, size: 16, at: lands(6), ms: 1000 },
        ],
        actors: [
          {
            // Asleep, on its cloud (the backdrop's), the whole way down.
            who: "snoozaku",
            pose: "sit",
            facing: "right",
            layer: "mid",
            noShadow: "in the air",
            begins: { up: CLOUD_COMES.from },
            legs: [{ at: CLOUD_COMES.at, ms: CLOUD_COMES.ms, to: { up: 0 } }],
            on: "its cloud",
            spot: { x: 43, bottom: 50, height: 25 },
          },
          {
            who: "inkpurr",
            pose: "idle",
            facing: "right",
            rise: { at: lands(2) - 500, ms: 700 },
            spot: { x: 30, bottom: HALL_ROW.far, height: 29 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            begins: { up: 90 },
            legs: [{ at: lands(4) - 800, ms: 800, to: { up: 0 } }],
            spot: { x: 61.5, bottom: HALL_ROW.far, height: 35 },
          },
          {
            who: "fawnfare",
            pose: "idle",
            facing: "left",
            mood: "hurt",
            spot: { x: 51.8, bottom: HALL_ROW.near, height: 22 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 49, bottom: HALL_ROW.near, height: 35 },
          },
          {
            who: "fizz",
            pose: "idle",
            facing: "left",
            mood: "happy",
            ...dropped(6),
            floats: 9,
            on: "the air",
            spot: { x: 84.5, bottom: 27, height: 21 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "left",
            ...dropped(6),
            floats: 9,
            on: "the air",
            spot: { x: 92.5, bottom: 25, height: 21 },
          },
          {
            // Straight through the wall.
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            begins: { x: -38 },
            legs: [{ at: 0, ms: lands(0), to: { x: 0 }, gait: "run" }],
            spot: { x: 16, bottom: HALL_ROW.near, height: 45 },
          },
          {
            who: "tidelotl",
            pose: "idle",
            facing: "right",
            mood: "happy",
            ...dropped(1),
            spot: { x: 36.5, bottom: HALL_ROW.near, height: 34 },
          },
          {
            who: "lumiwick",
            pose: "idle",
            facing: "left",
            ...kiteComes,
            // (A clear shadow, though it hangs high: a kite.)
            floats: 18,
            on: "the air",
            spot: LUMIWICK,
          },
          {
            who: "lumoth",
            pose: "idle",
            facing: "left",
            ...kiteComes,
            spot: LUMOTH,
          },
        ],
      },
    ],
  },
  { id: "holding-its-roof", panels: [holdingItsRoof] },
  { id: "was-kicking", panels: [itWasKicking] },
  {
    id: "small-light",
    panels: [
      {
        // It lands as softly as it can, no brighter than who it looks at.
        backdrop: "root-cavern",
        width: 1,
        ms: 9400,
        lamp: { from: 0.8 },
        actors: [
          {
            who: "fawnfare",
            pose: "idle",
            facing: "right",
            spot: { x: 33, bottom: HALL_ROW.near, height: 32 },
          },
          {
            who: "you",
            armsLow: true,
            pose: "idle",
            facing: "right",
            spot: { x: 22, bottom: HALL_ROW.near, height: 50 },
          },
          {
            who: "lumiwick",
            pose: "sit",
            facing: "left",
            light: 0.15,
            mood: "focus",
            moods: [{ at: 7600, mood: "happy" }],
            begins: { up: 22 },
            legs: [{ at: 0, ms: 1500, to: { up: 0 } }],
            on: "the air",
            spot: { x: 57, bottom: HALL_ROW.near, height: 58 },
          },
          {
            who: "pyranda",
            pose: "idle",
            facing: "left",
            spot: { x: 84, bottom: HALL_ROW.near, height: 48 },
          },
        ],
        bubbles: [
          {
            who: "lumiwick",
            line: "story.finale.smallLight",
            left: 4,
            right: 54,
            top: 5,
            at: 1200,
          },
          {
            who: "pyranda",
            line: "story.finale.didntSnuff",
            left: 68,
            right: 3,
            top: 12,
            at: 5000,
          },
          {
            who: "lumiwick",
            line: "story.finale.hahGood",
            left: 30,
            right: 44,
            top: 21,
            at: 7400,
          },
        ],
      },
    ],
  },
  {
    id: "one-each",
    panels: [
      {
        // F7 · why seven Keepers play one note each, and why it is you.
        backdrop: "root-cavern",
        width: 1,
        ms: 8000,
        lamp: { from: 0.9 },
        actors: [
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            spot: { x: 18, bottom: HALL_ROW.near, height: 56 },
          },
          {
            who: "fawnfare",
            pose: "idle",
            facing: "left",
            spot: { x: 55, bottom: HALL_ROW.near, height: 30 },
          },
          {
            who: "you",
            armsLow: true,
            pose: "idle",
            facing: "right",
            spot: { x: 42, bottom: HALL_ROW.near, height: 46 },
          },
          {
            who: "fizz",
            pose: "idle",
            facing: "left",
            mood: "happy",
            floats: JUST_OFF,
            spot: { x: 70, bottom: HALL_ROW.near, height: 38 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "left",
            floats: JUST_OFF,
            spot: { x: 87, bottom: HALL_ROW.near, height: 38 },
          },
        ],
        bubbles: [
          {
            who: "cragmuff",
            line: "story.finale.whereItGoes",
            left: 4,
            right: 60,
            top: 5,
            at: 600,
          },
          {
            who: "fizz",
            line: "story.finale.oneEach",
            left: 46,
            right: 22,
            top: 5,
            at: 3200,
            voice: "shout",
          },
          {
            who: "crackle",
            line: "story.finale.leaveAGap",
            left: 76,
            right: 3,
            top: 22,
            at: 5600,
          },
        ],
      },
    ],
  },
  {
    id: "walk-it-through",
    panels: [
      {
        // Its nose down to you: it has to be the one who danced with them all.
        backdrop: "root-cavern",
        width: 1,
        ms: 5600,
        lamp: { from: 0.95 },
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.1 },
          ms: 5000,
        },
        actors: [
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            spot: { x: 26, bottom: HALL_ROW.near, height: 72 },
          },
          {
            who: "fawnfare",
            pose: "idle",
            facing: "left",
            spot: { x: 75, bottom: HALL_ROW.near, height: 34 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 65, bottom: HALL_ROW.near, height: 54 },
          },
        ],
        bubbles: [
          {
            who: "cragmuff",
            line: "story.finale.walkItThrough",
            left: 44,
            right: 18,
            top: 5,
            at: 700,
          },
        ],
      },
    ],
  },
];
