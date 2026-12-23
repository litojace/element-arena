/**
 * The finale after its third stage (docs/story/finale.md on
 * claude/story-design, "After T3", with F4b, F5 and F6 of
 * docs/story/read-through/finale.md on claude/story-read-through): the
 * Echoes sit down, the gardener comes, and what the song was short of.
 */
import type { CharacterId } from "@arena/shared";
import { BACK_TO_NOW } from "../backdrops/roots";
import { arrived } from "./arrived";
import { LEANED_IN, SEVEN_LAND } from "./finale-seven-land";
import { HALL_ROW } from "./hall-rows";
import type {
  Comic,
  ComicActor,
  ComicSound,
  Facing,
  PanelSpot,
  ThingInHand,
  ComicPanel,
} from "../comic-types";

/** The last ring of Echoes, round the back: whom, where, when it sits. */
const RING: readonly (readonly [
  CharacterId,
  x: number,
  bottom: number,
  sits: number,
])[] = [
  ["coilemur", 41, HALL_ROW.far, 800],
  ["duskveil", 51.5, HALL_ROW.far, 500],
  ["pyranda", 59, HALL_ROW.far, 700],
  ["halcyra", 64, HALL_ROW.far, 1000],
];
/** It listens, its head to one side; then it is sitting. */
const sitsToListen = ([who, x, bottom, at]: (typeof RING)[number]): [
  ComicActor,
  ComicActor,
] => {
  const it = {
    who,
    facing: x < 44 ? "right" : x > 56 ? "left" : "down",
    layer: "mid",
    echo: true,
    noShadow: true,
    spot: { x, bottom, height: 26 },
  } as const;
  const sits = { at, ms: 380 };
  return [
    { ...it, pose: "idle", lean: x < 50 ? 6 : -6, leaves: sits },
    { ...it, pose: "sit", spot: { ...it.spot, height: 23 }, comes: sits },
  ];
};

/** On its brow, as if that were a rock. */
const SNAIL: ThingInHand = {
  picture: "resting-snail",
  x: 19,
  up: 43,
  width: 17,
  tilt: 24,
};
/** The same place with Mossloth lying down: what it has doesn't lean with it. */
const SNAIL_LYING: ThingInHand = {
  ...SNAIL,
  x: -18,
  up: 43,
  tilt: 0,
};
/** Mossloth flat out across Terradon's back; `on`: where Terradon stands. */
const flatOutOn = (on: PanelSpot): PanelSpot => ({
  x: on.x,
  aside: 0.4,
  bottom: on.bottom + on.height * 0.5,
  height: on.height * 0.6,
});
/** At its own pace, and nobody helps. */
const WALKS_IN = { from: 55, ms: 4000 };
const RIDER_STOPS: PanelSpot = { x: 63, bottom: HALL_ROW.near, height: 44 };

/** The two of them by the nest and the watering can, the same way round as
 *  ever. (Nobody sits in the nest: it is the baby's.) */
const SIDE_BY_SIDE = { terradon: 20, mossloth: 54 } as const;
const seated = (
  who: keyof typeof SIDE_BY_SIDE,
  more: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "sit",
  facing: who === "terradon" ? "right" : "left",
  spot: { x: SIDE_BY_SIDE[who], bottom: HALL_ROW.near, height: 49 },
  ...(who === "mossloth" && { has: SNAIL }),
  ...more,
});
/**
 * And a hundred years ago: smaller, dizzy, delighted. In the picture's own
 * percent, near where they sit now at every width.
 */
const longAgo = (who: "terradon" | "mossloth", x: number): ComicActor => ({
  who,
  pose: "sit",
  facing: who === "terradon" ? "right" : "left",
  mood: "dizzy",
  layer: "mid",
  faded: true,
  noShadow: true,
  spot: { x, bottom: HALL_ROW.mid, height: 30 },
  leaves: { at: BACK_TO_NOW.at, ms: BACK_TO_NOW.over },
});

/** Panel 12: the seven names, one after another, and then nothing. */
const NAMES = ["do", "re", "mi", "fa", "sol", "la", "ti"] as const;
const SUNG = { from: 600, each: 560 };
const sungAt = (nth: number) => SUNG.from + nth * SUNG.each;
/** Where each stands: even gaps between words of different lengths. */
const NAME_AT = [16, 27, 37.5, 48, 59.5, 71.5, 82] as const;
const names = (): ComicSound[] =>
  NAMES.map((name, i) => ({
    text: { line: `story.note.${name}` },
    note: i,
    x: NAME_AT[i],
    bottom: 78 + (i % 2) * 3,
    tilt: i % 2 ? 4 : -4,
    size: "loud",
    at: sungAt(i),
  }));
/** They all lean in for the one that doesn't come. */
const LEANS_IN = { at: sungAt(6) + 250, ms: 600 };

/** Those in the ring's far half: stills, sitting. */
const FAR_HALF: readonly (readonly [CharacterId, number, number])[] = [
  ["tidefin", 34, HALL_ROW.far],
  ["halcyra", 58.5, HALL_ROW.far],
  ["shadopus", 75, HALL_ROW.far],
  ["pyranda", 80, HALL_ROW.far],
];
const farHalf = (): ComicActor[] =>
  FAR_HALF.map(([who, x, bottom]) => ({
    who,
    pose: "sit",
    facing: x < 44 ? "right" : x > 56 ? "left" : ("down" as Facing),
    layer: "mid",
    noShadow: true,
    spot: { x, bottom, height: 23 },
  }));

/** Panel 10, first half: it wakes, and has no idea. */
const itIsUp = {
  // Panel 10 · medium · eye level.
  backdrop: "root-cavern",
  width: 1,
  ms: 7400,
  lamp: { from: 0.9 },
  actors: [
    {
      who: "sunbara",
      pose: "sit",
      facing: "right",
      bareHead: true,
      mood: "happy",
      spot: { x: 27.5, bottom: HALL_ROW.near, height: 40 },
    },
    {
      who: "fawnfare",
      pose: "idle",
      facing: "right",
      asleep: true,
      has: { picture: "lent-yuzu", x: 8, up: 76, width: 23 },
      spot: { x: 37, bottom: HALL_ROW.near, height: 34 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      spot: { x: 45, bottom: HALL_ROW.near, height: 48 },
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      spot: { x: 14, bottom: HALL_ROW.near, height: 50 },
    },
    {
      who: "terradon",
      pose: "idle",
      facing: "left",
      begins: { x: WALKS_IN.from },
      legs: [{ at: 0, ms: WALKS_IN.ms, to: { x: 0 }, gait: "walk" }],
      spot: RIDER_STOPS,
    },
    {
      who: "mossloth",
      pose: "sit",
      facing: "left",
      lean: 58,
      noShadow: true,
      has: SNAIL_LYING,
      moods: [
        { at: 0, mood: "happy" },
        { at: 4200, mood: "normal" },
      ],
      begins: { x: WALKS_IN.from },
      legs: [{ at: 0, ms: WALKS_IN.ms, to: { x: 0 }, rides: true }],
      on: "Terradon's back",
      spot: flatOutOn(RIDER_STOPS),
    },
  ],
  bubbles: [
    {
      who: "mossloth",
      line: "story.finale.upAlready",
      left: 40,
      right: 30,
      top: 6,
      at: 4400,
    },
    {
      who: "mossloth",
      line: "story.finale.whatYear",
      left: 64,
      right: 8,
      top: 14,
      at: 5800,
    },
  ],
} satisfies ComicPanel;

/** … and the biggest surprise of the chapter has a page to itself. */
const youPlantedIt: ComicPanel = {
  ...itIsUp,
  ms: 3600,
  camera: {
    from: { x: 13, y: 3, zoom: 1.3 },
    to: { x: 16, y: 2, zoom: 1.42 },
    ms: 500,
  },
  actors: arrived(itIsUp.actors).map((one) =>
    one.who === "wombolder"
      ? {
          ...one,
          moods: [{ at: 500, mood: "dizzy" }],
          beats: [{ at: 500, pose: "hurt" }],
        }
      : one,
  ),
  bubbles: [
    {
      who: "wombolder",
      line: "story.finale.youPlanted",
      left: 24,
      right: 30,
      top: 6,
      at: 500,
      voice: "shout",
    },
  ],
};

export const FINALE_SEED: Comic = {
  id: "c8.seed",
  place: { after: "finale-t3" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
    {
      id: "sat-down",
      panels: [
        {
          // F4b · wide · it hums, and the last ring sits down to listen.
          backdrop: "root-cavern",
          width: 1,
          ms: 8200,
          cues: [
            { at: 400, cue: "fawnHum", volume: 0.8 },
            { at: 2600, cue: "fawnHum", volume: 0.8 },
          ],
          lamp: { from: 0.75, to: 0.95, at: 400, ms: 2200 },
          actors: [
            ...RING.flatMap(sitsToListen),
            {
              who: "fawnfare",
              pose: "sit",
              facing: "down",
              mood: "happy",
              shade: { aside: 0, width: 0.6 },
              spot: { x: 56, bottom: HALL_ROW.mid, height: 28 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "right",
              spot: { x: 45, bottom: HALL_ROW.mid, height: 35 },
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 14, bottom: HALL_ROW.near, height: 48 },
            },
            {
              // Its own Echo: the last one up.
              who: "voltkit",
              pose: "idle",
              holds: [{ at: 2700, pose: "sit" }],
              facing: "right",
              echo: true,
              noShadow: true,
              spot: { x: 27.5, bottom: HALL_ROW.near, height: 44 },
            },
            {
              who: "auralynx",
              pose: "sit",
              facing: "left",
              spot: { x: 80, bottom: HALL_ROW.near, height: 48 },
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 60,
              bottom: 46,
              tilt: 6,
              size: "soft",
              at: 400,
              drift: true,
            },
            {
              text: "mm~",
              x: 57,
              bottom: 48,
              tilt: -4,
              size: "soft",
              at: 2600,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "voltkit",
              line: "story.finale.satDown",
              left: 4,
              right: 55,
              top: 8,
              at: 3500,
            },
            {
              who: "auralynx",
              line: "story.finale.notAngry",
              left: 56,
              right: 3,
              top: 10,
              at: 5600,
            },
          ],
        },
      ],
    },
    { id: "up-already", panels: [itIsUp] },
    { id: "you-planted-it", panels: [youPlantedIt] },
    {
      id: "day-we-met",
      panels: [
        {
          // Panel 11 and F5 · a hundred years ago, then now.
          backdrop: "root-long-ago",
          width: 1,
          ms: 8600,
          lamp: { from: 1, to: 0.85, ...{ at: BACK_TO_NOW.at, ms: 1500 } },
          actors: [
            longAgo("terradon", 36.5),
            longAgo("mossloth", 61),
            seated("terradon", {
              comes: { at: BACK_TO_NOW.at, ms: BACK_TO_NOW.over },
            }),
            seated("mossloth", {
              comes: { at: BACK_TO_NOW.at, ms: BACK_TO_NOW.over },
            }),
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.finale.dayWeMet",
              left: 4,
              right: 54,
              top: 6,
              at: 800,
            },
            {
              who: "mossloth",
              line: "story.finale.oneMoreNote",
              left: 47,
              right: 10,
              top: 6,
              at: 3600,
            },
          ],
        },
      ],
    },
    {
      id: "wobble-stopped",
      panels: [
        {
          // Panel 11 · now, by a rusted watering can.
          backdrop: "root-east",
          width: 1,
          ms: 9000,
          lamp: { from: 0.85 },
          actors: [
            seated("terradon", { beats: [{ at: 700, pose: "basic" }] }),
            seated("mossloth"),
          ],
          bubbles: [
            {
              who: "terradon",
              line: "story.finale.wobbleStopped",
              left: 4,
              right: 54,
              top: 8,
              at: 600,
            },
            {
              who: "mossloth",
              line: "story.finale.didFixIt",
              left: 47,
              right: 7,
              top: 8,
              at: 3200,
            },
            {
              who: "mossloth",
              line: "story.finale.thenISat",
              left: 47,
              right: 7,
              top: 23,
              at: 6000,
            },
          ],
        },
      ],
    },
    {
      id: "ask-the-gardener",
      panels: [
        {
          // F5 · it did leave itself a note.
          backdrop: "root-east",
          width: 1,
          ms: 5600,
          lamp: { from: 0.85 },
          camera: {
            from: { x: 0, y: 0, zoom: 1 },
            to: { x: 4, y: 0, zoom: 1.08 },
            ms: 5200,
          },
          actors: [seated("terradon"), seated("mossloth")],
          bubbles: [
            {
              who: "terradon",
              line: "story.finale.askGardener",
              left: 4,
              right: 54,
              top: 10,
              at: 600,
            },
            {
              who: "terradon",
              line: "story.finale.forgotWho",
              left: 4,
              right: 54,
              top: 26,
              at: 3300,
            },
          ],
        },
      ],
    },
    {
      id: "very-polite",
      panels: [
        {
          // F5's end: who asked everybody else.
          backdrop: "root-east",
          width: 1,
          ms: 5600,
          lamp: { from: 0.85 },
          actors: [
            {
              who: "tidefin",
              pose: "idle",
              facing: "right",
              mood: "hurt",
              beats: [{ at: 700, pose: "basic" }],
              spot: { x: 20, bottom: HALL_ROW.near, height: 49 },
            },
            seated("mossloth", { mood: "happy" }),
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.finale.rightPastYou",
              left: 4,
              right: 50,
              top: 8,
              at: 600,
            },
            {
              who: "mossloth",
              line: "story.finale.veryPolite",
              left: 46,
              right: 6,
              top: 14,
              at: 3400,
            },
          ],
        },
      ],
    },
    {
      id: "seven-names",
      panels: [
        {
          // Panel 12 · wide · the scale, and one full second too long.
          backdrop: "root-cavern",
          width: 1,
          ms: 7000,
          cues: (
            [
              "heldDo",
              "heldRe",
              "heldMi",
              "heldFa",
              "heldSol",
              "heldLa",
              "heldTi",
            ] as const
          ).map((cue, i) => ({ at: sungAt(i), cue, volume: 0.6 })),
          lamp: { from: 0.9 },
          camera: {
            from: { x: 3, y: 0, zoom: 1.06 },
            to: { x: -3, y: 0, zoom: 1.06 },
            ms: 4200,
          },
          actors: [
            ...farHalf(),
            {
              who: "auralynx",
              pose: "wave",
              facing: "down",
              mood: "happy",
              spot: { x: 50, bottom: HALL_ROW.back, height: 37 },
            },
            {
              // It can't stand it.
              who: "voltkit",
              pose: "idle",
              facing: "right",
              lean: 10,
              leans: LEANS_IN,
              legs: [{ at: 5100, ms: 420, to: { up: 7 }, gait: "run" }],
              spot: { x: 10, bottom: HALL_ROW.near, height: 38 },
            },
            {
              who: "wombolder",
              pose: "sit",
              facing: "right",
              lean: 9,
              leans: LEANS_IN,
              spot: { x: 26, bottom: HALL_ROW.near, height: 38 },
            },
            {
              who: "you",
              pose: "sit",
              facing: "right",
              lean: 9,
              leans: LEANS_IN,
              spot: { x: 40, bottom: HALL_ROW.near, height: 38 },
            },
            {
              who: "fawnfare",
              pose: "sit",
              facing: "down",
              mood: "dizzy",
              shade: { aside: 0, width: 0.6 },
              spot: { x: 53, bottom: HALL_ROW.near, height: 25 },
            },
            {
              who: "coilemur",
              pose: "sit",
              facing: "right",
              lean: 7,
              leans: LEANS_IN,
              spot: { x: 66, bottom: HALL_ROW.near, height: 38 },
            },
          ],
          sounds: names(),
          bubbles: [
            {
              who: "voltkit",
              line: "story.finale.and",
              left: 4,
              right: 76,
              top: 30,
              at: 5400,
              voice: "shout",
            },
          ],
        },
      ],
    },
    {
      id: "sang-along",
      panels: [
        {
          // F6, page one · everyone looks at the small one behind your leg.
          backdrop: "root-cavern",
          width: 1,
          ms: 10600,
          lamp: { from: 0.85 },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              spot: { x: 16, bottom: HALL_ROW.near, height: 48 },
            },
            {
              who: "fawnfare",
              pose: "idle",
              facing: "left",
              mood: "dizzy",
              spot: { x: 45, bottom: HALL_ROW.near, height: 33 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 37, bottom: HALL_ROW.near, height: 49 },
            },
            {
              who: "auralynx",
              pose: "idle",
              facing: "left",
              mood: "happy",
              spot: { x: 63, bottom: HALL_ROW.near, height: 46 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.finale.wasTheBaby",
              left: 4,
              right: 62,
              top: 9,
              at: 600,
            },
            {
              who: "auralynx",
              line: "story.finale.wokeUp",
              left: 47,
              right: 9,
              top: 6,
              at: 2600,
            },
            {
              who: "auralynx",
              line: "story.finale.sangAlong",
              left: 47,
              right: 9,
              top: 28,
              at: 5800,
            },
            {
              // From above: they are nearly here (finale-seven-land.ts).
              who: "fizz",
              line: "story.finale.singingAlong",
              offstage: "top",
              left: 6,
              right: 58,
              top: 28,
              at: 7700,
              voice: "shout",
            },
          ],
        },
      ],
    },
    ...LEANED_IN,
    {
      id: "just-new",
      panels: [
        {
          // F6, the end of page two · close · its eyes open, for once.
          backdrop: "root-cavern",
          width: 1,
          ms: 7600,
          lamp: { from: 0.9 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: 0, zoom: 1.08 },
            ms: 7000,
          },
          actors: [
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 18, bottom: HALL_ROW.near, height: 52 },
            },
            {
              who: "fawnfare",
              pose: "idle",
              facing: "right",
              mood: "dizzy",
              spot: { x: 40, bottom: HALL_ROW.near, height: 36 },
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              // Down, at the small one.
              lean: -5,
              leans: { at: 3200, ms: 600 },
              spot: { x: 64, bottom: HALL_ROW.near, height: 54 },
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.finale.oneNoteShort",
              left: 5,
              right: 55,
              top: 8,
              at: 700,
            },
            {
              who: "wombolder",
              line: "story.finale.justNew",
              left: 52,
              right: 7,
              top: 12,
              at: 4000,
            },
          ],
        },
      ],
    },
    ...SEVEN_LAND,
  ],
};
