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
/** All that is seen of the hunt with the light behind it: a jagged line. */
const CREST: readonly (
  Standing | readonly [...Standing, "victory" | "wave"]
)[] = [
  ["glacelle", 14.5, 26, 34],
  ["mystowl", 20, 26, 33],
  ["tidefin", 25.5, 26, 37, "victory"],
  ["sunbara", 31, 26, 33],
  ["shadopus", 36, 26, 38, "victory"],
  ["halcyra", 46.5, 25, 37],
  ["coilemur", 52, 25, 38, "victory"],
  ["auralynx", 57.5, 25, 36],
  ["duskveil", 63, 24, 37],
  ["astrabun", 17.5, 23, 37, "victory"],
  ["lumoth", 23, 23, 36],
  ["pyranda", 28.5, 23, 38],
  ["wombolder", 34.5, 23, 41, "victory"],
  ["pangrove", 49.5, 22, 39, "victory"],
  ["voltkit", 55.5, 22, 38, "victory"],
  ["terradon", 61, 21, 38],
];
const crest = (): ComicActor[] =>
  CREST.map(([who, x, bottom, height, pose = "idle"]): ComicActor => ({
    who,
    pose,
    // Toward the drop, from both sides of you.
    facing: x < 42 ? "right" : "left",
    layer: "mid",
    silhouette: true,
    haze: 0,
    noShadow: true,
    comes: BURST_IN,
    spot: { x, bottom, height },
  }));
/** They are there at once: a shout, a jolt, the light behind them. */
const BURST_IN = { at: 160, ms: 160 };

/**
 * Panel 6: the same crowd as Fawnfare sees it. Till `SETTLES` only dark
 * shapes, so tall that they fill the picture; then the flame drops, and they
 * are as big as they are, and somebody's friends.
 */
const SETTLES = { at: 2000, ms: 800 };
const FRIENDS: readonly Standing[] = [
  ["glacelle", 28, 40, 27],
  ["auralynx", 34, 41, 27],
  ["halcyra", 40, 41, 27],
  ["coilemur", 45.5, 42, 27],
  ["lumoth", 54.5, 42, 26],
  ["astrabun", 60, 41, 27],
  ["mossloth", 66, 41, 27],
  ["sunbara", 72, 40, 27],
  ["shadopus", 31, 35, 30],
  ["pangrove", 37, 35, 30],
  ["terradon", 63, 35, 31],
  ["voltkit", 69, 35, 30],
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
            sitsDown("terradon", 80, 1500),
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
              noShadow: true,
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
              noShadow: true,
              comes: BURST_IN,
              spot: { x: 41, bottom: 20, height: 44 },
              mood: "focus",
            },
          ],
          sounds: [
            {
              text: { line: "story.finale.comeOutEcho" },
              x: 74,
              bottom: 42,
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
              left: 20,
              right: 8,
              top: 4,
              at: 400,
              loud: true,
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
                { at: 2600, pose: "blink" },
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
              text: "hic",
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
          // Panel 6 · wide · from behind Fawnfare, very low · 6 s, and
          // Duskveil's line (F4a).
          backdrop: "root-cavern-lamps",
          width: 1,
          ms: 8000,
          lamp: { from: 0.4, to: 0.85, ...SETTLES },
          actors: [
            ...asGiants(),
            ...asFriends(),
            ...(["duskveil", "pyranda", "cindrake", "you"] as const).map(
              (who): ComicActor => ({
                who,
                pose: "idle",
                facing: lit(IN_FRONT[who].x),
                noShadow: true,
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
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "up",
              noShadow: true,
              spot: { x: 50, bottom: -24, height: 52 },
            },
          ],
          bubbles: [
            {
              who: "duskveil",
              line: "story.finale.scaredOfMe",
              left: 2,
              right: 70,
              top: 26,
              at: 6000,
            },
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
      id: "wrong-note",
      panels: [
        {
          // F15 · medium close, on the two of them.
          backdrop: "root-cavern-lamps",
          width: 1,
          ms: 4200,
          cues: [{ at: 700, cue: "mm", semitones: 5, cutAfter: 160 }],
          lamp: { from: 0.85 },
          camera: {
            from: { x: 0, y: 0, zoom: 1.06 },
            to: { x: 2, y: 1, zoom: 1.12 },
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
            { text: "hic", x: 45, bottom: 52, tilt: 6, size: "soft", at: 700 },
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
          backdrop: "root-cavern-lamps",
          width: 1,
          ms: 5200,
          lamp: { from: 0.85 },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              spot: { x: 30, bottom: 11, height: 48 },
              beats: [{ at: 2200, pose: "blink" }],
            },
            {
              who: "fawnfare",
              pose: "hurt",
              stays: true,
              mood: "hurt",
              facing: "left",
              shade: { aside: 0.1, width: 0.5 },
              spot: { x: 50, bottom: 14, height: 30 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              spot: { x: 71, bottom: 11, height: 45 },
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
          backdrop: "root-cavern-lamps",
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
              spot: { x: 55, bottom: 24, height: 32 },
            },
            {
              // Not looking at anybody.
              who: "wombolder",
              pose: "idle",
              facing: "left",
              spot: { x: 18, bottom: 9, height: 50 },
              beats: [{ at: 1700, pose: "blink" }],
            },
            {
              who: "tidefin",
              pose: "idle",
              facing: "left",
              mood: "hurt",
              spot: { x: 84, bottom: 9, height: 50 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: true,
              spot: { x: 38, bottom: -44, height: 88 },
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
          backdrop: "root-cavern-lamps",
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
              holds: [{ at: 1200, pose: "wave" }],
              moods: [
                { at: 0, mood: "hurt" },
                { at: 1200, mood: "dizzy" },
              ],
              facing: "left",
              shade: { aside: 0.1, width: 0.5 },
              spot: { x: 61, bottom: 12, height: 36 },
            },
          ],
          sounds: [
            { text: "hm?", x: 66, bottom: 60, tilt: 5, size: "soft", at: 1500 },
          ],
        },
      ],
    },
  ],
};
