/**
 * The finale after its second stage (docs/story/finale.md on
 * claude/story-design, "After T2 (the reveal)", with F20, F4a, F15 and F16
 * of docs/story/read-through/finale.md on claude/story-read-through): what
 * the season hunted is a newborn, holding its breath.
 */
import type { CharacterId } from "@arena/shared";
import type { AnyMood } from "../../../creature-design";
import type { Comic, ComicActor } from "../comic-types";
import { MOSS, type OldOne } from "./finale-old-ones";
import { OUT_IN_THE_OPEN } from "../cues/notes";
import { HALL_ROW, watchesNearer, bentTo } from "./hall-rows";

/** An old Echo that has fought its first tussle: down on its moss again. */
const sitsDown = (who: OldOne, x: number, at: number): ComicActor => ({
  who,
  pose: "idle",
  holds: [{ at, pose: "sit" }],
  facing: "left",
  echo: true,
  has: MOSS[who].side,
  spot: { x, bottom: 15, height: 34 },
});

type Standing = readonly [
  who: CharacterId | "you",
  x: number,
  bottom: number,
  height: number,
];
/** The near row of a page whose camera ends this close (1.1): a little higher,
 *  so 3% of floor is left under Duskveil's feet on a desktop too. */
const CLOSE_ROW = HALL_ROW.near + 1;
/** They are there at once: a shout, a jolt, the light behind them. */
const BURST_IN = { at: 160, ms: 160 };
/**
 * All that is seen of the hunt with the light behind it: a jagged line of
 * crests, claws and fists, tallest under the middle of the arch.
 */
const CREST: readonly {
  haze: number;
  row: readonly (readonly [...Standing, raised?: "victory"])[];
}[] = [
  {
    haze: 0.32,
    row: [
      ["glacelle", 13.5, 27, 35],
      ["tidefin", 20.5, 27, 42, "victory"],
      ["sunbara", 27.5, 27, 42],
      ["duskveil", 34, 27, 46],
      ["astrabun", 47.5, 27, 48, "victory"],
      ["auralynx", 54, 27, 45],
      ["lumoth", 60, 26, 39],
      ["mystowl", 65.5, 25, 33],
    ],
  },
  {
    haze: 0,
    row: [
      ["pyranda", 17, 23, 34],
      ["wombolder", 24, 23, 36, "victory"],
      ["halcyra", 31, 23, 37],
      ["pangrove", 50.8, 22, 37, "victory"],
      ["coilemur", 57, 22, 35, "victory"],
      ["voltkit", 63, 21, 31, "victory"],
    ],
  },
];
const crest = (): ComicActor[] =>
  CREST.flatMap(({ haze, row }) =>
    row.map(([who, x, bottom, height, raised]): ComicActor => ({
      who,
      pose: raised ?? "idle",
      // Toward the drop, from both sides of you.
      facing: x < 42 ? "right" : "left",
      layer: "mid",
      silhouette: true,
      haze,
      comes: BURST_IN,
      spot: { x, bottom, height },
    })),
  );

/**
 * Panel 6: the same crowd as Fawnfare sees it. Till `SETTLES` only dark
 * shapes, so tall that they fill the picture; then the flame drops, and they
 * are as big as they are, and somebody's friends.
 */
const SETTLES = { at: 2000, ms: 800 };
/**
 * All of them but Terradon and Mossloth, who come down in their own time
 * (c8.seed), each with its face once it has understood who hides there. From
 * the middle out: in a row whoever is farther out is drawn later, so that an
 * eye of everybody is seen. Those who have something to say are nearest.
 */
const THE_HUNT: readonly (readonly [...Standing, feels: AnyMood])[] = [
  ["astrabun", 43.7, HALL_ROW.far, 27, "gentle"],
  ["tidefin", 41.5, HALL_ROW.far, 27, "gentle"],
  ["lumoth", 31.1, HALL_ROW.far, 27, "worried"],
  ["auralynx", 29.2, HALL_ROW.far, 27, "gentle"],
  ["glacelle", 27.3, HALL_ROW.far, 27, "gentle"],
  ["wombolder", 25.3, HALL_ROW.far, 27, "worried"],
  ["mystowl", 55.8, HALL_ROW.far, 27, "gentle"],
  ["halcyra", 57.4, HALL_ROW.far, 27, "gentle"],
  ["pangrove", 68.8, HALL_ROW.far, 27, "gentle"],
  ["voltkit", 74.7, HALL_ROW.far, 27, "gentle"],
  ["sunbara", 77.9, HALL_ROW.far, 27, "gentle"],
  ["duskveil", 39.6, HALL_ROW.back, 33, "sad"],
  ["coilemur", 59.9, HALL_ROW.back, 33, "worried"],
  ["shadopus", 71.3, HALL_ROW.back, 33, "gentle"],
  ["pyranda", 35.7, HALL_ROW.mid, 39, "gentle"],
  ["you", 50, HALL_ROW.back, 36, "gentle"],
  ["cindrake", 64.7, HALL_ROW.mid, 39, "ashamed"],
];
const FAWN_AT = 50;
/** All of them have their eyes on Fawnfare, low before them and nearer to us
 *  than anyone; their heads go to its side too. */
const inTheHall = ([who, x, bottom, height]: (typeof THE_HUNT)[number]) =>
  ({
    who,
    pose: "idle",
    ...watchesNearer(x, FAWN_AT),
    layer: "mid",
    // (Its tail away from Duskveil, behind it.)
    mirrored: who === "pyranda",
    spot: { x, bottom, height },
  }) as const;
/**
 * Startled at first; then each understands, and its head bends to the little
 * one: one after another, the nearest first, `each` ms apart. Cindrake,
 * whose idea it all was, only as it says so.
 */
const SOFTENS = { from: 2900, each: 60, ms: 180, cindrake: 4200 };
const NEAREST_FIRST = [...THE_HUNT].sort((a, b) => a[2] - b[2]);
/** As they are, once the light is lower. */
const asFriends = (): ComicActor[] =>
  THE_HUNT.flatMap((one): ComicActor[] => {
    const [who, x, , , feels] = one,
      there = inTheHall(one),
      at =
        who === "cindrake"
          ? SOFTENS.cindrake
          : SOFTENS.from + NEAREST_FIRST.indexOf(one) * SOFTENS.each;
    return [
      // (As it ends first: a bubble points at the first of a name.)
      {
        ...there,
        mood: feels,
        headLean: bentTo(x, FAWN_AT),
        comes: { at, ms: SOFTENS.ms },
      },
      {
        ...there,
        mood: "surprised",
        comes: SETTLES,
        leaves: { at: at + SOFTENS.ms / 2, ms: SOFTENS.ms },
      },
    ];
  });
/** In front of them till then. */
const asGiants = (): ComicActor[] =>
  THE_HUNT.map((one) => ({
    ...inTheHall(one),
    silhouette: true,
    haze: one[2] === HALL_ROW.far ? 0.35 : 0,
    looms: { from: 1.9, about: { x: 50, y: 66 }, ...SETTLES },
    leaves: { at: SETTLES.at + 350, ms: SETTLES.ms },
  }));

/**
 * Panel 9, the hall from above: the hunt stands in a ring round the light,
 * looking in, and from 5.2 s turns its back on it, one after another. Seen
 * from up there all are about as tall, and everybody's feet, theirs and the
 * Echoes', are on lines 6 or 7 apart.
 */
const OUTWARD = { from: 5200, each: 130, ms: 160 };
/** The ring's far side, stills of the picture: whom, where, when it turns. */
const FAR_SIDE: readonly (readonly [...Standing, nth: number])[] = [
  ["lumoth", 50.2, 46.5, 16, 5],
  ["coilemur", 55, 47, 16, 4],
  ["astrabun", 59.3, 47, 16, 3],
  ["halcyra", 63, 42, 18.5, 2],
];
const turnsRound = ([
  who,
  x,
  bottom,
  height,
  nth,
]: (typeof FAR_SIDE)[number]): ComicActor[] => {
  const still = {
    who,
    pose: "idle",
    layer: "mid",
    spot: { x, bottom, height },
  } as const;
  const turn = { at: OUTWARD.from + nth * OUTWARD.each, ms: OUTWARD.ms };
  const side = Math.abs(x - 50) > 12;
  const left = x < 50;
  return [
    {
      ...still,
      facing: side ? (left ? "right" : "left") : "down",
      leaves: turn,
    },
    {
      ...still,
      facing: side ? (left ? "left" : "right") : "up",
      comes: turn,
    },
  ];
};
/** Its near side, who speaks, and the two in the middle: live. */
const ringAndMiddle = (): ComicActor[] => {
  const at = (nth: number) => OUTWARD.from + nth * OUTWARD.each;
  return [
    {
      who: "wombolder",
      pose: "idle",
      facing: "down",
      turns: [{ at: at(6), facing: "up" }],
      spot: { x: 38, bottom: 42, height: 19 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      spot: { x: 46, bottom: 28, height: 23 },
    },
    {
      who: "fawnfare",
      pose: "sit",
      facing: "down",
      mood: "dizzy",
      spot: { x: 53.5, bottom: 28, height: 15.5 },
    },
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      turns: [{ at: at(9), facing: "left" }],
      spot: { x: 29, bottom: 28, height: 24 },
    },
    {
      who: "cindrake",
      pose: "idle",
      facing: "left",
      turns: [{ at: at(0), facing: "right" }],
      moods: [{ at: at(0), mood: "focus" }],
      spot: { x: 71, bottom: 28, height: 23 },
    },
    {
      who: "pangrove",
      pose: "idle",
      facing: "up",
      turns: [{ at: at(10), facing: "down" }],
      spot: { x: 50.5, bottom: 3, height: 24 },
    },
    {
      who: "pyranda",
      pose: "idle",
      facing: "up",
      turns: [{ at: at(3), facing: "down" }],
      spot: { x: 63, bottom: 9, height: 25 },
    },
    {
      // Last: it had the rail to draw first.
      who: "glacelle",
      pose: "idle",
      facing: "up",
      beats: [{ at: 4200, pose: "basic" }],
      turns: [{ at: at(11), facing: "down" }],
      spot: { x: 38, bottom: 9, height: 25 },
    },
  ];
};

/**
 * Everybody the season ever tussled, coming down the roots to the humming.
 * The same few again and again: that is what an Echo is.
 */
const ECHOES: readonly (readonly [CharacterId, x: number, bottom: number])[] = [
  ["voltkit", 26, 42],
  ["sunbara", 74.5, 42],
  ["terradon", 21.5, 35],
  ["auralynx", 79, 35],
  ["duskveil", 24.5, 28],
  ["coilemur", 74, 28],
  ["lumoth", 20.5, 21.5],
  ["pyranda", 79, 21.5],
  ["sunbara", 25.5, 15],
  ["voltkit", 74.5, 15],
  ["coilemur", 21, 9],
  ["duskveil", 79.5, 9],
  ["auralynx", 26, 3],
  ["terradon", 73.5, 3],
  ["pyranda", 16.5, 42],
  ["lumoth", 84, 42],
  ["voltkit", 16.5, 28],
  ["terradon", 84.5, 28],
  ["auralynx", 16, 15],
  ["sunbara", 84.5, 15],
  ["duskveil", 16, 3],
  ["coilemur", 85, 3],
];
const echoesComing = (): ComicActor[] =>
  ECHOES.map(([who, x, bottom], i): ComicActor => ({
    who,
    pose: "idle",
    facing: x < 50 ? "right" : "left",
    layer: "mid",
    echo: true,
    comes: { at: 1000 + i * 150, ms: 600 },
    spot: { x, bottom, height: 21 - bottom / 12 },
  })).sort((a, b) => b.spot.bottom - a.spot.bottom);

export const FINALE_REVEAL: Comic = {
  id: "c8.reveal",
  reveals: true,
  place: { after: "finale-t2" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.reveal.title",
  pages: [
    {
      id: "first-tussle",
      panels: [
        {
          // F20 · the tunnel's end, after the match.
          backdrop: "root-tunnel",
          width: 1,
          ms: 4600,
          lamp: { from: 0.9 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: -3, y: 0, zoom: 1.12 },
            ms: 4600,
          },
          actors: [
            sitsDown("terradon", 78.5, 1500),
            sitsDown("mossloth", 71, 900),
            {
              who: "auralynx",
              pose: "idle",
              facing: "right",
              spot: { x: 57, bottom: 9, height: 40 },
              beats: [{ at: 3000, pose: "blink" }],
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 45.6, bottom: 15, height: 34 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 31, bottom: 9, height: 37 },
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.helpingUp",
              left: 8,
              right: 50,
              top: 8,
              at: 700,
            },
            {
              who: "auralynx",
              line: "story.finale.firstTussle",
              left: 53,
              right: 3,
              top: 16,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      id: "come-out",
      panels: [
        {
          // Panel 4 · wide · low angle · 4 s.
          backdrop: "root-ridge",
          width: 1,
          ms: 4600,
          cues: [{ at: 200, cue: "stoneLands" }],
          shake: { at: 200, strength: "strong" },
          lamp: { from: 0, to: 1, at: 100, ms: 260 },
          props: [
            {
              // Down there in the dark, until they shout at it.
              picture: "roots-far-light",
              spot: { x: 88, bottom: 5, height: 12 },
              until: 3000,
              over: 350,
              always: true,
            },
          ],
          actors: [
            ...crest(),
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              comes: BURST_IN,
              spot: { x: 52, bottom: 20, height: 41 },
              mood: "focus",
              beats: [{ at: 420, pose: "basic" }],
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              comes: BURST_IN,
              spot: { x: 41, bottom: 20, height: 44 },
              mood: "focus",
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.comeOutEcho" },
              // Back from down there, past the last of them, and gone into it.
              x: 82.5,
              bottom: 14,
              tilt: -4,
              size: "soft",
              at: 1800,
              drift: "down",
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.comeOut",
              left: 14,
              right: 24,
              top: 4,
              at: 400,
              voice: "shout",
            },
          ],
        },
      ],
    },
    {
      id: "baby",
      panels: [
        {
          // Panel 5 · close · eye level with it · 7 s · nobody speaks.
          backdrop: "root-hollow",
          width: 1,
          ms: 7000,
          cues: [
            { at: 3400, cue: "fawnSlipsOut", volume: 0.7 * OUT_IN_THE_OPEN },
            { at: 6000, cue: "fawnHic", volume: OUT_IN_THE_OPEN },
          ],
          lamp: { from: 0, to: 1, at: 0, ms: 2000 },
          shake: { at: 3700, strength: "light" },
          props: [
            {
              // Over its knees, which it lies on.
              picture: "roots-loose-leaf",
              spot: { x: 52.4, bottom: 8.5, height: 13 },
              tilt: 4,
              front: true,
            },
            {
              picture: "roots-loose-leaf",
              spot: { x: 69, bottom: 30, height: 11 },
              tilt: -14,
              front: true,
              slide: {
                from: { x: -7, y: -80 },
                at: 600,
                ms: 5200,
                drifts: true,
              },
              motion: { kind: "flutter", at: 600 },
            },
          ],
          actors: [
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "down",
              noShadow: "behind a thing",
              // (Its ruff whole over the leaves, its knees under the one above.)
              spot: { x: 50, bottom: 11, height: 51 },
              beats: [
                // Pressing harder.
                { at: 3900, pose: "blink" },
                { at: 4550, pose: "blink" },
              ],
            },
          ],
          sounds: [
            {
              text: "mm…",
              x: 63,
              bottom: 46,
              tilt: 5,
              size: "soft",
              at: 3400,
              drift: true,
            },
            {
              // In the dark over its ear: clear of the eyes in every language.
              text: { line: "story.finale.hic" },
              x: 31,
              bottom: 63,
              tilt: -8,
              size: "soft",
              at: 6000,
            },
          ],
        },
      ],
    },
    {
      id: "everybody",
      panels: [
        {
          // Panel 6 · wide · from behind Fawnfare, very low · 6 s. (It is seen
          // down to its spots: the top of its head alone read as a ball.)
          backdrop: "root-cavern-lamps",
          width: 1,
          ms: 6000,
          lamp: { from: 0.55, to: 0.85, ...SETTLES },
          actors: [
            // (The friends first: a bubble points at the first of a name.)
            ...asFriends(),
            ...asGiants(),
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "up",
              spot: { x: 50, bottom: 3, height: 27 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.finale.aBaby",
              left: 20,
              right: 50,
              top: 5,
              at: 2400,
            },
            {
              who: "cindrake",
              line: "story.finale.broughtEverybody",
              left: 56,
              right: 4,
              top: 8,
              at: 4400,
            },
          ],
        },
      ],
    },
    {
      id: "scared-of-me",
      panels: [
        {
          // F4a · medium · it only ever wanted to scare somebody, once.
          backdrop: "root-east",
          width: 1,
          ms: 4300,
          lamp: { from: 0.85 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 3600,
          },
          actors: [
            {
              who: "duskveil",
              pose: "idle",
              facing: "right",
              // It gives it room, and says why.
              turns: [
                { at: 400, facing: "left" },
                { at: 1400, facing: "right" },
              ],
              begins: { x: 8 },
              legs: [{ at: 400, ms: 950, to: { x: 0 }, gait: "walk" }],
              spot: { x: 22, bottom: CLOSE_ROW, height: 50 },
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              spot: { x: 55, bottom: CLOSE_ROW, height: 24.5 },
            },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.finale.scaredOfMe",
              left: 8,
              right: 50,
              top: 8,
              at: 1500,
            },
          ],
        },
      ],
    },
    {
      id: "wrong-note",
      panels: [
        {
          // F15 · medium close, on the two of them.
          backdrop: "root-cavern",
          width: 1,
          ms: 4200,
          cues: [{ at: 700, cue: "fawnHic", volume: OUT_IN_THE_OPEN }],
          lamp: { from: 0.85 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: -7, zoom: 1.22 },
            ms: 4200,
          },
          puffs: [
            { of: "dust", x: 34, bottom: 70, size: 20, at: 900, ms: 1500 },
            { of: "dust", x: 52, bottom: 74, size: 16, at: 1100, ms: 1500 },
          ],
          actors: [
            {
              who: "fawnfare",
              pose: "sit",
              stays: true,
              // Out it slips, and its hooves go up.
              holds: [{ at: 800, pose: "hurt" }],
              moods: [{ at: 800, mood: "hurt" }],
              facing: "right",
              // (Clear of the weed on the floor behind it.)
              spot: { x: 43.5, bottom: HALL_ROW.near, height: 32 },
              beats: [{ at: 820, pose: "blink" }],
            },
            {
              who: "auralynx",
              pose: "sit",
              meditates: true,
              facing: "left",
              spot: { x: 65, bottom: HALL_ROW.near, height: 52 },
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.hic" },
              x: 43,
              bottom: 52,
              tilt: 6,
              size: "soft",
              at: 700,
            },
          ],
          bubbles: [
            {
              who: "auralynx",
              line: "story.finale.thatsIt",
              left: 48,
              right: 4,
              top: 8,
              at: 1900,
            },
          ],
        },
      ],
    },
    {
      id: "dont-snuff",
      panels: [
        {
          // F16 · medium · Pyranda has let go of its tail.
          backdrop: "root-west",
          width: 1,
          ms: 5200,
          lamp: { from: 0.85 },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              spot: { x: 27, bottom: HALL_ROW.near, height: 49 },
              beats: [{ at: 2200, pose: "blink" }],
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              spot: { x: 46, bottom: HALL_ROW.near, height: 24.5 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "down",
              gaze: "down-right",
              spot: { x: 80, bottom: HALL_ROW.near, height: 46 },
              // It looks at its own flame, then away from it, to the small one.
              turns: [{ at: 3300, facing: "left" }],
              gazes: [{ at: 3300 }],
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.finale.lumiwickTold",
              left: 6,
              right: 52,
              top: 8,
              at: 600,
            },
            {
              who: "cindrake",
              line: "story.finale.nobodysSnuffing",
              left: 58,
              right: 4,
              top: 20,
              at: 3600,
            },
          ],
        },
      ],
    },
    {
      id: "mystowl",
      panels: [
        {
          // Panel 7 · medium · eye level · 10 s.
          backdrop: "root-cavern",
          width: 1,
          ms: 10000,
          lamp: { from: 0.62, to: 0.8, at: 400, ms: 3000 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.1 },
            ms: 3000,
          },
          actors: [
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "right",
              // (A weed grows out of the floor at 36: it stood on its buds.)
              spot: { x: 39.5, bottom: HALL_ROW.near, height: 24.5 },
            },
            {
              who: "mystowl",
              pose: "sit",
              facing: "left",
              spot: { x: 59, bottom: HALL_ROW.near, height: 44 },
            },
            {
              // It is you who are listening now.
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 15, bottom: HALL_ROW.near, height: 44 },
            },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.finale.didntSay",
              left: 69,
              right: 2,
              top: 23,
              at: 4600,
            },
            {
              who: "mystowl",
              line: "story.finale.wouldnt",
              left: 69,
              right: 2,
              top: 38,
              at: 6200,
            },
            {
              who: "mystowl",
              line: "story.finale.listening",
              left: 69,
              right: 2,
              top: 53,
              at: 7800,
            },
          ],
          caption: "story.finale.breath",
          captionAt: 600,
        },
      ],
    },
    {
      id: "i-was-wrong",
      panels: [
        {
          // Panel 8 · medium, over your shoulder · waits for you.
          backdrop: "root-cavern",
          width: 1,
          ms: 3800,
          lamp: { from: 0.8 },
          actors: [
            {
              // Its head up, to hear: from in front its body and knees show.
              who: "fawnfare",
              pose: "sit",
              stays: true,
              mood: "hurt",
              facing: "down",
              spot: { x: 60, bottom: HALL_ROW.back, height: 30.5 },
            },
            {
              // Not looking at anybody.
              who: "wombolder",
              pose: "idle",
              facing: "left",
              spot: { x: 13, bottom: HALL_ROW.near, height: 50 },
              beats: [{ at: 1700, pose: "blink" }],
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              spot: { x: 84, bottom: HALL_ROW.near, height: 50 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: { x: 34, bottom: -46, height: 88 },
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.finale.wereWrong",
              left: 4,
              right: 56,
              top: 7,
              at: 600,
            },
            {
              who: "tidefin",
              line: "story.finale.allOfUs",
              left: 66,
              right: 4,
              top: 12,
              at: 2400,
            },
          ],
        },
      ],
      replies: [{ id: "iWasWrong", line: "story.finale.iWasWrong" }],
    },
    {
      id: "one-hoof",
      panels: [
        {
          // You, down at its height; one hoof, off its mouth.
          backdrop: "root-cavern",
          width: 1,
          ms: 3200,
          cues: [{ at: 1500, cue: "fawnAsks" }],
          lamp: { from: 0.8, to: 0.95, at: 900, ms: 1200 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: -1, zoom: 1.12 },
            ms: 3200,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              holds: [{ at: 250, pose: "sit" }],
              facing: "right",
              spot: { x: 38, bottom: HALL_ROW.near, height: 50 },
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              holds: [{ at: 1200, pose: "victory" }],
              moods: [
                { at: 0, mood: "hurt" },
                { at: 1200, mood: "dizzy" },
              ],
              facing: "left",
              spot: { x: 62, bottom: HALL_ROW.near, height: 43 },
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.hm" },
              x: 60,
              bottom: 53,
              tilt: 5,
              size: "soft",
              at: 1500,
            },
          ],
        },
      ],
    },
    {
      id: "this-side",
      panels: [
        {
          // Panel 9 · wide · high angle · 8 s (with F4's lines).
          backdrop: "root-above",
          width: 1,
          ms: 8000,
          lamp: { from: 0.95 },
          cues: [{ at: 4300, cue: "iceCrack", cutAfter: 1000 }],
          shake: { at: 4600, strength: "light" },
          camera: {
            from: { x: 0, y: -10, zoom: 1.35 },
            to: { x: 0, y: 0, zoom: 1 },
            ms: 3000,
          },
          props: [
            {
              picture: "roots-ice-rail",
              spot: { x: 50, bottom: 14, height: 34 },
              at: 4300,
              over: 1000,
            },
          ],
          actors: [
            ...echoesComing(),
            ...FAR_SIDE.flatMap(turnsRound),
            ...ringAndMiddle(),
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.finale.halfRight",
              left: 2,
              right: 67,
              top: 2,
              at: 1900,
            },
            {
              who: "wombolder",
              line: "story.finale.everyEcho",
              left: 36,
              right: 35,
              top: 9,
              at: 3800,
            },
            {
              who: "cindrake",
              line: "story.finale.thisSide",
              // (Its tail on Cindrake's side of Halcyra in every language.)
              left: 72,
              right: 2,
              top: 12,
              at: 6500,
            },
          ],
        },
      ],
    },
  ],
};
