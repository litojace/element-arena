/**
 * The finale after its fourth stage, panel 14 (docs/story/finale.md on
 * claude/story-design): seven notes held, one gap, and everybody watching
 * somebody who has never sung in front of anyone.
 */
import type { CharacterId } from "@arena/shared";
import type { ComicActor, ComicPage, Facing } from "../comic-types";
import { HALL_ROW, JUST_OFF, allEyesOn } from "./hall-rows";

/**
 * Those who hold the notes down, two to a pool of light where there is room
 * (backdrops: root-seven): stills. From the middle out, so that an eye of
 * everybody is seen.
 */
const HOLDING: readonly (readonly [CharacterId, x: number])[] = [
  ["mystowl", 43],
  ["voltkit", 39],
  ["glacelle", 35],
  ["cindrake", 31],
  ["sunbara", 58.5],
  ["duskveil", 63],
  ["astrabun", 67.5],
  ["tidefin", 72],
];
/** Where Fawnfare goes once it finds no breath: behind you. */
const HIDES_AT = 59;
const holding = (looks?: Facing): ComicActor[] =>
  HOLDING.map(([who, x]) => ({
    who,
    pose: "idle",
    ...(looks
      ? { facing: looks }
      : {
          ...allEyesOn(x, HIDES_AT),
          mood: "gentle",
        }),
    layer: "mid",
    spot: { x, bottom: HALL_ROW.far, height: 25 },
  }));

/** Tidelotl's decree, and the Keepers obeying it, one after another. */
const DECREE = 700;
const TURNS = [2300, 2800, 3300] as const;
const turnsAway = (nth: number): ComicActor["turns"] => [
  { at: TURNS[nth], facing: "up" },
];

/** The Twins, their backs turned already: stills beyond the near ones. */
const TWINS_AWAY: readonly ComicActor[] = (
  [
    ["fizz", 53],
    ["crackle", 56.4],
  ] as const
).map(([who, x]) => ({
  who,
  pose: "idle",
  facing: "up",
  layer: "mid",
  floats: JUST_OFF,
  spot: { x, bottom: HALL_ROW.far, height: 22 },
}));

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
          // (Tidefin would stand behind Crackle, under its words.)
          ...holding().filter(({ who }) => who !== "tidefin"),
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            spot: { x: 10, bottom: HALL_ROW.near, height: 43 },
          },
          {
            who: "tidelotl",
            pose: "idle",
            facing: "right",
            spot: { x: 28, bottom: HALL_ROW.near, height: 33 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            spot: { x: 90, bottom: HALL_ROW.near, height: 42 },
          },
          {
            who: "crackle",
            pose: "idle",
            facing: "left",
            floats: JUST_OFF,
            spot: { x: 79.5, bottom: HALL_ROW.near, height: 28 },
          },
          {
            // A huge breath; nothing; and round behind you.
            who: "fawnfare",
            pose: "idle",
            facing: "down",
            mood: "focus",
            moods: [{ at: 3700, mood: "hurt" }],
            turns: [{ at: 3800, facing: "right" }],
            begins: { x: -14 },
            legs: [{ at: 3800, ms: 700, to: { x: 0 }, gait: "run" }],
            spot: { x: HIDES_AT, bottom: HALL_ROW.near, height: 27 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 56, bottom: HALL_ROW.near, height: 39 },
          },
        ],
        bubbles: [
          {
            who: "crackle",
            line: "story.finale.itsShy",
            left: 75,
            right: 11,
            top: 34,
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
            spot: { x: 55, bottom: 2, height: 24 },
            at: BLANKET.at,
            over: BLANKET.over,
          },
        ],
        actors: [
          // (Cindrake and Glacelle would stand under Tidelotl's words, Voltkit
          // and Mystowl behind Shadopus.)
          ...holding("up").filter(
            ({ who }) =>
              !["cindrake", "glacelle", "voltkit", "mystowl"].includes(who),
          ),
          ...TWINS_AWAY,
          {
            who: "cragmuff",
            pose: "idle",
            facing: "right",
            turns: turnsAway(0),
            spot: { x: 12, bottom: HALL_ROW.near, height: 43 },
          },
          {
            // Not looking: asleep. (Its close art has no back.)
            who: "snoozaku",
            pose: "sit",
            facing: "right",
            spot: { x: 88, bottom: HALL_ROW.near, height: 42 },
          },
          {
            who: "lumiwick",
            pose: "idle",
            facing: "left",
            turns: turnsAway(1),
            floats: 6,
            on: "the air",
            spot: { x: 74, bottom: 20, height: 36 },
          },
          {
            // Eight arms, sixteen eyes: its own too.
            who: "shadopus",
            pose: "hurt",
            stays: true,
            facing: "up",
            spot: { x: 38, bottom: HALL_ROW.mid, height: 37 },
          },
          {
            who: "tidelotl",
            pose: "victory",
            facing: "right",
            mood: "focus",
            beats: [{ at: DECREE, pose: "basic" }],
            turns: turnsAway(2),
            spot: { x: 28, bottom: HALL_ROW.near, height: 37 },
          },
          {
            who: "fawnfare",
            pose: "sit",
            facing: "left",
            mood: "hurt",
            spot: { x: 55, bottom: HALL_ROW.near, height: 21 },
          },
          {
            who: "inkpurr",
            pose: "idle",
            facing: "left",
            spot: { x: 66, bottom: HALL_ROW.near, height: 34 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            spot: { x: 47, bottom: HALL_ROW.near, height: 40 },
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.finale.nobodyLook",
            left: 10,
            right: 52,
            top: 1,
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
            spot: { x: 31, bottom: HALL_ROW.near, height: 30.5 },
          },
          {
            who: "prismell",
            pose: "idle",
            facing: "left",
            light: 0,
            spot: { x: 66, bottom: HALL_ROW.near, height: 72 },
          },
        ],
        bubbles: [
          {
            who: "prismell",
            line: "story.finale.stageFright",
            left: 38,
            right: 24,
            top: 6,
            at: 900,
          },
          {
            who: "prismell",
            line: "story.finale.iveHadIt",
            left: 42,
            right: 34,
            top: 28,
            at: 4200,
          },
        ],
      },
    ],
  },
];
