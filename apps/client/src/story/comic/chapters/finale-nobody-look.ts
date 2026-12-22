/**
 * The finale after its fourth stage, panel 14 (docs/story/finale.md on
 * claude/story-design): seven notes held, one gap, and everybody watching
 * somebody who has never sung in front of anyone.
 */
import type { CharacterId } from "@arena/shared";
import type { ComicActor, ComicPage, Facing } from "../comic-types";

/**
 * Those who hold the notes down, two to a pool of light where there is room
 * (backdrops: root-seven): stills, watching the middle.
 */
const HOLDING: readonly (readonly [CharacterId, x: number, bottom: number])[] =
  [
    ["cindrake", 27.5, 24],
    ["glacelle", 30.5, 27],
    ["voltkit", 38, 33],
    ["mystowl", 41.5, 34],
    ["sunbara", 59, 34],
    ["duskveil", 62.5, 33],
    ["tidefin", 70, 27],
    ["astrabun", 73, 24],
  ];
const holding = (looks?: Facing): ComicActor[] =>
  HOLDING.map(([who, x, bottom]) => ({
    who,
    pose: "idle",
    facing: looks ?? (x < 50 ? "right" : "left"),
    layer: "mid",
    noShadow: true,
    spot: { x, bottom, height: 20 },
  }));

/** Tidelotl's decree, and the Keepers obeying it, one after another. */
const DECREE = 700;
const TURNS = [2300, 2600, 2900, 3200, 3500] as const;
const turnsAway = (nth: number): ComicActor["turns"] => [
  { at: TURNS[nth], facing: "up" },
];

/** Its shadow goes over the small one like a blanket. */
const BLANKET = { at: 4300, over: 900 };

/** Panel 14, over three pages: the breath; the decree; the one who knows. */
export const NOBODY_LOOK: readonly ComicPage[] = [
  {
    id: "deep-breath",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 8000,
        cues: [{ at: 0, cue: "sevenHeld", volume: 0.5 }],
        lamp: { from: 0.75 },
        camera: {
          from: { x: 0, y: 0, zoom: 1 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 3400,
        },
        sounds: [
          {
            // Still hanging there from the room: the seventh, held.
            text: { line: "story.note.ti" },
            note: 6,
            x: 50,
            bottom: 74,
            tilt: -3,
            size: "loud",
            at: 0,
            until: 3000,
          },
        ],
        actors: [
          ...holding(),
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            lean: 0,
            spot: { x: 13, bottom: 6, height: 42 },
          },
          {
            who: "tidelotl",
            pose: "idle",
            facing: "right",
            spot: { x: 30, bottom: 2, height: 33 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            spot: { x: 86, bottom: 12, height: 40 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "left",
            spot: { x: 71, bottom: 4, height: 30 },
          },
          {
            // A huge breath; nothing; and round behind you.
            who: "fawnfare",
            pose: "idle",
            facing: "down",
            mood: "focus",
            moods: [{ at: 3700, mood: "hurt" }],
            turns: [{ at: 3800, facing: "right" }],
            legs: [{ at: 3800, ms: 700, to: { x: 10 }, gait: "run" }],
            spot: { x: 45, bottom: 13, height: 25 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 52.5, bottom: 9, height: 38 },
          },
        ],
        bubbles: [
          {
            who: "crackle",
            line: "story.finale.itsShy",
            left: 64,
            right: 18,
            top: 24,
            at: 5400,
          },
        ],
      },
    ],
  },
  {
    id: "nobody-look",
    panels: [
      {
        backdrop: "root-seven",
        width: 1,
        ms: 6400,
        lamp: { from: 0.75 },
        props: [
          {
            picture: "shadow-blanket",
            front: true,
            spot: { x: 55, bottom: 4, height: 24 },
            at: BLANKET.at,
            over: BLANKET.over,
          },
        ],
        actors: [
          ...holding("up"),
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            turns: turnsAway(0),
            spot: { x: 12, bottom: 8, height: 42 },
          },
          {
            who: "snoozaku",
            pose: "idle",
            facing: "left",
            turns: turnsAway(2),
            spot: { x: 88, bottom: 14, height: 36 },
          },
          {
            who: "lumiwick",
            pose: "idle",
            facing: "left",
            turns: turnsAway(3),
            floats: 6,
            spot: { x: 74, bottom: 20, height: 36 },
          },
          {
            // Eight arms, sixteen eyes: its own too.
            who: "shadopus",
            pose: "hurt",
            stays: true,
            facing: "up",
            spot: { x: 38, bottom: 22, height: 32 },
          },
          {
            who: "tidelotl",
            pose: "victory",
            facing: "right",
            mood: "focus",
            beats: [{ at: DECREE, pose: "basic" }],
            turns: turnsAway(4),
            spot: { x: 28, bottom: 3, height: 38 },
          },
          {
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "hurt",
            spot: { x: 55, bottom: 9, height: 24 },
          },
          {
            who: "inkpurr",
            pose: "idle",
            facing: "left",
            spot: { x: 66, bottom: 6, height: 34 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 47, bottom: 8, height: 40 },
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.finale.nobodyLook",
            left: 10,
            right: 52,
            top: 6,
            at: DECREE,
            voice: "shout",
          },
        ],
      },
    ],
  },
  {
    id: "had-it-too",
    panels: [
      {
        // Close: its light off, plain gray, and kind.
        backdrop: "root-cavern",
        width: 1,
        ms: 7600,
        lamp: { from: 0.7 },
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.1 },
          ms: 6500,
        },
        actors: [
          {
            who: "fawnfare",
            pose: "sit",
            facing: "right",
            mood: "hurt",
            moods: [{ at: 5200, mood: "normal" }],
            spot: { x: 36, bottom: 9, height: 36 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            light: 0,
            spot: { x: 66, bottom: 6, height: 74 },
          },
        ],
        bubbles: [
          {
            who: "prismell",
            line: "story.finale.stageFright",
            left: 12,
            right: 50,
            top: 6,
            at: 900,
          },
          {
            who: "prismell",
            line: "story.finale.iveHadIt",
            left: 18,
            right: 56,
            top: 28,
            at: 4200,
          },
        ],
      },
    ],
  },
];
