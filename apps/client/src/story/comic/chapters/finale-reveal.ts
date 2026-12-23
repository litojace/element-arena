/**
 * The finale after its second stage (docs/story/finale.md on
 * claude/story-design, "After T2 (the reveal)", with F20, F4a, F15 and F16
 * of docs/story/read-through/finale.md on claude/story-read-through): what
 * the season hunted is a newborn, holding its breath.
 */
import type { CharacterId } from "@arena/shared";
import type { Comic, ComicActor } from "../comic-types";
import { MOSS, type OldOne } from "./finale-old-ones";

/** An old Echo that has fought its first tussle: down on its moss again. */
const sitsDown = (who: OldOne, x: number, at: number): ComicActor => ({
  who,
  pose: "idle",
  holds: [{ at, pose: "sit" }],
  facing: "left",
  echo: "old",
  noShadow: true,
  has: MOSS[who].side,
  spot: { x, bottom: 15, height: 34 },
});

type Standing = readonly [
  who: CharacterId,
  x: number,
  bottom: number,
  height: number,
];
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
      noShadow: true,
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
/** (Not Terradon and Mossloth: they come down in their own time, c8.seed.) */
const FRIENDS: readonly Standing[] = [
  ["glacelle", 28, 40, 27],
  ["auralynx", 34, 41, 27],
  ["halcyra", 38.6, 41, 27],
  ["coilemur", 46.5, 42, 27],
  ["lumoth", 55, 42, 26],
  ["astrabun", 65.5, 41, 27],
  ["sunbara", 72.5, 40, 27],
  ["shadopus", 31, 35, 30],
  ["pangrove", 37, 35, 30],
  ["voltkit", 68.5, 35, 30],
  ["wombolder", 25, 33, 32],
  ["tidefin", 75.5, 33, 32],
];
/** Those in front, who have something to say: live, once they are seen. */
const IN_FRONT = {
  duskveil: { x: 26, bottom: 27, height: 35 },
  pyranda: { x: 39, bottom: 25, height: 36 },
  you: { x: 51, bottom: 25, height: 38 },
  cindrake: { x: 64, bottom: 25, height: 36 },
} as const;
const lit = (x: number): ComicActor["facing"] =>
  x < 46 ? "right" : x > 54 ? "left" : "down";
const asFriends = (): ComicActor[] =>
  FRIENDS.map(([who, x, bottom, height]) => ({
    who,
    pose: "idle",
    facing: lit(x),
    layer: "mid",
    noShadow: true,
    comes: SETTLES,
    spot: { x, bottom, height },
  }));
const asGiants = (): ComicActor[] =>
  [
    ...FRIENDS.map(([who, x, bottom, height]) => ({
      who,
      spot: { x, bottom, height },
    })),
    // (A panel is narrower than the picture its layer stands in.)
    ...Object.entries(IN_FRONT).map(([who, { x, bottom, height }]) => ({
      who: who as keyof typeof IN_FRONT,
      spot: { x: 50 + (x - 50) * 0.72, bottom, height },
    })),
  ].map(({ who, spot }) => ({
    who,
    spot,
    pose: "idle",
    facing: lit(spot.x),
    layer: "mid",
    silhouette: true,
    haze: spot.bottom > 38 ? 0.35 : 0,
    noShadow: true,
    looms: { from: 1.9, about: { x: 50, y: 66 }, ...SETTLES },
    leaves: { at: SETTLES.at + 350, ms: SETTLES.ms },
  }));

/**
 * Panel 9, the hall from above: the hunt stands in a ring round the light,
 * looking in, and from 5.2 s turns its back on it, one after another.
 */
const OUTWARD = { from: 5200, each: 130, ms: 160 };
/** The ring's far side, stills of the picture: whom, where, when it turns. */
const FAR_SIDE: readonly (readonly [...Standing, nth: number])[] = [
  ["lumoth", 46.5, 50, 17, 5],
  ["coilemur", 53, 50.5, 17.5, 4],
  ["astrabun", 58.5, 49, 17.5, 3],
  ["halcyra", 63, 45, 18.5, 2],
  ["duskveil", 35.4, 45, 18.5, 7],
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
      spot: { x: 38, bottom: 45, height: 19 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      spot: { x: 46, bottom: 27, height: 23 },
    },
    {
      who: "fawnfare",
      pose: "sit",
      facing: "down",
      mood: "dizzy",
      noShadow: true,
      spot: { x: 53.5, bottom: 27, height: 17 },
    },
    {
      who: "tidefin",
      pose: "idle",
      facing: "right",
      turns: [{ at: at(9), facing: "left" }],
      spot: { x: 23, bottom: 25, height: 24 },
    },
    {
      who: "cindrake",
      pose: "idle",
      facing: "left",
      turns: [{ at: at(0), facing: "right" }],
      moods: [{ at: at(0), mood: "focus" }],
      spot: { x: 77, bottom: 25, height: 23 },
    },
    {
      who: "pangrove",
      pose: "idle",
      facing: "up",
      turns: [{ at: at(10), facing: "down" }],
      spot: { x: 50.5, bottom: 1, height: 24 },
    },
    {
      who: "pyranda",
      pose: "idle",
      facing: "up",
      turns: [{ at: at(3), facing: "down" }],
      spot: { x: 63, bottom: 5, height: 25 },
    },
    {
      // Last: it had the rail to draw first.
      who: "glacelle",
      pose: "idle",
      facing: "up",
      beats: [{ at: 4200, pose: "basic" }],
      turns: [{ at: at(11), facing: "down" }],
      spot: { x: 38, bottom: 5, height: 25 },
    },
  ];
};

/**
 * Everybody the season ever tussled, coming down the roots to the humming.
 * The same few again and again: that is what an Echo is.
 */
const ECHOES: readonly (readonly [CharacterId, x: number, bottom: number])[] = [
  ["voltkit", 26, 42],
  ["sunbara", 74.5, 41],
  ["terradon", 21.5, 37],
  ["auralynx", 79, 37],
  ["duskveil", 24.5, 27],
  ["coilemur", 74, 27],
  ["lumoth", 20.5, 22],
  ["pyranda", 79, 21],
  ["sunbara", 25.5, 14],
  ["voltkit", 74.5, 13],
  ["coilemur", 21, 8],
  ["duskveil", 79.5, 6],
  ["auralynx", 26, 0],
  ["terradon", 73.5, -1],
  ["pyranda", 16.5, 42],
  ["lumoth", 84, 43],
  ["voltkit", 16.5, 28],
  ["terradon", 84.5, 28],
  ["auralynx", 16, 13],
  ["sunbara", 84.5, 13],
  ["duskveil", 16, -1],
  ["coilemur", 85, -1],
];
const echoesComing = (): ComicActor[] =>
  ECHOES.map(([who, x, bottom], i): ComicActor => ({
    who,
    pose: "idle",
    facing: x < 50 ? "right" : "left",
    layer: "mid",
    echo: true,
    noShadow: true,
    comes: { at: 1000 + i * 150, ms: 600 },
    spot: { x, bottom, height: 21 - bottom / 12 },
  })).sort((a, b) => b.spot.bottom - a.spot.bottom);

export const FINALE_REVEAL: Comic = {
  id: "c8.reveal",
  place: { after: "finale-t2" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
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
              // Clear of the shout, and whole on the narrowest phone.
              x: 80,
              bottom: 25,
              tilt: -4,
              size: "soft",
              at: 1800,
              drift: true,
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
            { at: 3400, cue: "mm", volume: 0.7 },
            { at: 6000, cue: "mm", semitones: 5, cutAfter: 160 },
          ],
          lamp: { from: 0, to: 1, at: 0, ms: 2000 },
          shake: { at: 3700, strength: "light" },
          props: [
            {
              picture: "roots-loose-leaf",
              spot: { x: 69, bottom: 30, height: 11 },
              tilt: -14,
              front: true,
              slide: { from: { x: -7, y: -80 }, at: 600, ms: 5200 },
            },
          ],
          actors: [
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "down",
              noShadow: true,
              spot: { x: 50, bottom: 9, height: 68 },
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
              text: { line: "story.finale.hic" },
              x: 37,
              bottom: 50,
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
          // Panel 6 · wide · from behind Fawnfare, very low · 6 s.
          backdrop: "root-cavern-lamps",
          width: 1,
          ms: 6000,
          lamp: { from: 0.55, to: 0.85, ...SETTLES },
          actors: [
            // (Those who speak come first: a bubble points at the first of a name.)
            ...(["duskveil", "pyranda", "cindrake", "you"] as const).map(
              (who): ComicActor => ({
                who,
                pose: "idle",
                facing: lit(IN_FRONT[who].x),
                comes: SETTLES,
                spot: IN_FRONT[who],
                ...(who === "cindrake" && {
                  // Its fists come down.
                  moods: [
                    { at: 0, mood: "focus" },
                    { at: 4000, mood: "normal" },
                  ],
                }),
                ...(who === "duskveil" && { mood: "hurt" }),
              }),
            ),
            ...asGiants(),
            ...asFriends(),
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "up",
              noShadow: true,
              spot: { x: 50, bottom: -30, height: 54 },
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
          ms: 3600,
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
              // It gives it room.
              turns: [
                { at: 1900, facing: "left" },
                { at: 2900, facing: "right" },
              ],
              legs: [{ at: 1900, ms: 950, to: { x: -8 }, gait: "walk" }],
              spot: { x: 30, bottom: 11, height: 50 },
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              shade: { aside: 0.1, width: 0.5 },
              spot: { x: 55, bottom: 14, height: 30 },
            },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.finale.scaredOfMe",
              left: 8,
              right: 50,
              top: 8,
              at: 700,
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
          cues: [{ at: 700, cue: "mm", semitones: 5, cutAfter: 160 }],
          lamp: { from: 0.85 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.12 },
            to: { x: 0, y: 2, zoom: 1.22 },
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
              shade: { aside: -0.1, width: 0.5 },
              spot: { x: 36, bottom: 12, height: 40 },
              beats: [{ at: 820, pose: "blink" }],
            },
            {
              who: "auralynx",
              pose: "sit",
              facing: "left",
              spot: { x: 63, bottom: 11, height: 50 },
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.hic" },
              x: 45,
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
              spot: { x: 27, bottom: 11, height: 48 },
              beats: [{ at: 2200, pose: "blink" }],
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              shade: { aside: 0.1, width: 0.5 },
              spot: { x: 46, bottom: 14, height: 30 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              spot: { x: 80, bottom: 11, height: 45 },
              // It looks at its own flame, then away from it.
              turns: [{ at: 3300, facing: "down" }],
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
            to: { x: 0, y: 2, zoom: 1.1 },
            ms: 3000,
          },
          actors: [
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "right",
              // Crouched, its feet are behind its middle.
              shade: { aside: -0.1, width: 0.5 },
              spot: { x: 36, bottom: 15, height: 30 },
            },
            {
              who: "mystowl",
              pose: "sit",
              facing: "left",
              spot: { x: 59, bottom: 13, height: 42 },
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
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "down",
              noShadow: true,
              spot: { x: 60, bottom: 22, height: 34 },
            },
            {
              // Not looking at anybody.
              who: "wombolder",
              pose: "idle",
              facing: "left",
              spot: { x: 13, bottom: 9, height: 50 },
              beats: [{ at: 1700, pose: "blink" }],
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              spot: { x: 84, bottom: 9, height: 50 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: true,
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
          cues: [{ at: 1500, cue: "mm", semitones: 4, cutAfter: 420 }],
          lamp: { from: 0.8, to: 0.95, at: 900, ms: 1200 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 1, zoom: 1.12 },
            ms: 3200,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              holds: [{ at: 250, pose: "sit" }],
              facing: "right",
              spot: { x: 38, bottom: 11, height: 50 },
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
              shade: { aside: 0.1, width: 0.5 },
              spot: { x: 59, bottom: 12, height: 40 },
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
              top: 9,
              at: 800,
            },
            {
              who: "wombolder",
              line: "story.finale.everyEcho",
              left: 36,
              right: 35,
              top: 9,
              at: 2800,
            },
            {
              who: "cindrake",
              line: "story.finale.thisSide",
              left: 69,
              right: 2,
              top: 12,
              at: 6000,
            },
          ],
        },
      ],
    },
  ],
};
