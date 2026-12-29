/**
 * Chapter 2's last pages: panels 14 to 16, its note, what answers it in the
 * dark, and the cliffhanger; then what comes next (chapter-2-ending.ts).
 */
import { wearing } from "./wearing";
import { ROW } from "../backdrops/shallows-ground";
import { nextChapterPage } from "../comic-caption";
import type {
  ComicActor,
  ComicPage,
  ComicPanel,
  PictureProp,
} from "../comic-types";
import { noteBack } from "../hum-so-far";
import type { PictureTiming } from "../timed-picture";
import { HUM_IN_THE_DARK, KEEPER_NOTES } from "../cues/notes";

/** The three of them on the roof of the idol's keep, looking over the water (16). */
const LOOKING_EAST: ComicActor[] = [
  {
    who: "glacelle",
    pose: "idle",
    facing: "right",
    spot: { x: 18, bottom: ROW.idolTop, height: 29 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "right",
    tag: true,
    spot: { x: 34, bottom: ROW.idolTop, height: 28 },
  },
  {
    who: "tidefin",
    pose: "idle",
    facing: "right",
    spot: { x: 57, bottom: ROW.idolTop, height: 36 },
  },
];

/** The same three, Tidefin turned to the others or doing as `now` says. */
const lookingEast = (now: Partial<ComicActor>): ComicActor[] =>
  LOOKING_EAST.map((a) => (a.who === "tidefin" ? { ...a, ...now } : a));

/** The bell! One hop, a wave or two, and down again. */
const TEA = {
  pose: "idle",
  facing: "right",
  holds: [
    { at: 600, pose: "wave" },
    { at: 2000, pose: "idle" },
  ],
} satisfies Partial<ComicActor>;

/** On the boardwalk at tea time, looking out at the tide (14). */
const EVERYBODY: ComicActor[] = [
  { who: "coral", pose: "idle", facing: "down", x: 76, height: 19 },
  { who: "snowball", pose: "idle", facing: "left", x: 84.5, height: 14 },
  { who: "bosun", pose: "idle", facing: "left", x: 92, height: 17 },
  { ...TEA, who: "puddle", x: 17, height: 16 },
  { ...TEA, who: "flurry", x: 25, height: 18 },
  { who: "glacelle", pose: "idle", facing: "right", x: 34, height: 29 },
  { who: "you", pose: "idle", facing: "right", x: 44, height: 27, tag: true },
  { who: "tidelotl", pose: "idle", facing: "down", x: 54.5, height: 27 },
  { who: "tidefin", pose: "idle", facing: "left", x: 65, height: 29 },
].map(({ x, height, ...who }) => ({
  ...(who as Pick<ComicActor, "who" | "pose" | "facing" | "tag" | "holds">),
  mood: "happy",
  spot: { x, bottom: ROW.dock, height },
}));

/** The dock at night (after 16): Tidefin in its boat, the king in the water.
 *  The camera nears with the shot's right side held still, where the idol's
 *  claw is: whole enough to read on a wide phone, outside on a small one,
 *  never a sliver (story-c2-frames.test.ts). */
const AT_THE_BOAT = {
  backdrop: "shallows-night-boat",
  width: 1,
  props: [
    {
      picture: "shallows-boat-night",
      spot: { x: 15, bottom: 9, height: 33 },
      front: true,
    },
    {
      picture: "shallows-afloat-night",
      spot: { x: 43, bottom: -11, height: 21 },
      front: true,
    },
  ],
} satisfies Partial<ComicPanel>;
const AT_THE_OARS: ComicActor = {
  who: "tidefin",
  pose: "idle",
  facing: "right",
  mood: "normal",
  noShadow: "behind a thing",
  spot: { x: 13, bottom: 25, height: 35 },
};
/** In to its chin, as small as a king can look. (The quay's corner is just
 *  behind it: any further right it would stand on that, not in the water.) */
const IN_TO_ITS_CHIN: ComicActor = {
  who: "tidelotl",
  pose: "idle",
  facing: "down",
  mood: "focus",
  light: 0.5,
  noShadow: "in the water",
  on: "the water",
  spot: { x: 43, bottom: 1, height: 40 },
};
const YOU_ON_THE_DOCK: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 58, bottom: ROW.landing, height: 32 },
};
const STAYING: ComicActor = {
  who: "glacelle",
  pose: "idle",
  facing: "left",
  mood: "happy",
  spot: { x: 75, bottom: ROW.landing, height: 37 },
};

/** Somebody's, in the dark: soft, and no more to be seen of them. */
const faintLight = ({
  height,
  ...when
}: { height: number } & PictureTiming): PictureProp => ({
  picture: "shallows-glow",
  soft: true,
  spot: { x: 50, bottom: 42 - height / 2, height },
  over: 700,
  ...when,
});

export const NIGHT: ComicPage[] = [
  {
    // Panel 14 · establishing · eye level · 5 s: tea time, on time.
    id: "on-time",
    panels: [
      {
        backdrop: "shallows-evening",
        width: 1,
        ms: 5400,
        cues: [
          { at: 500, cue: "teaBell" },
          {
            at: 1000,
            cue: "keeperNote",
            semitones: KEEPER_NOTES.re,
          },
        ],
        camera: {
          from: { x: 0, y: 1, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 3000,
        },
        props: [
          {
            picture: "shallows-boat",
            spot: { x: 21, bottom: 27, height: 21 },
            motion: { kind: "bob", at: 0 },
            front: true,
          },
        ],
        actors: [
          {
            who: "barnacle",
            pose: "idle",
            facing: "down",
            noShadow: "behind a thing",
            on: "its boat",
            spot: { x: 21, bottom: 35, height: 17 },
          },
          ...EVERYBODY,
        ],
        sounds: [
          { text: "DING", x: 25, bottom: 62, tilt: -8, size: "soft", at: 520 },
          {
            text: { line: "story.ch2.tide.note" },
            x: 61,
            bottom: 62,
            tilt: 5,
            size: "loud",
            at: 1050,
          },
        ],
        caption: "story.ch2.tide.rightOnTime",
        captionAt: 3400,
      },
    ],
  },
  noteBack({ tuned: 2, line: "story.ch2.noteBack" }),
  {
    // Panel 14a · in the dark · 5 s: something tries the note, and a small
    // light, as weak as its hum, comes up with it.
    id: "in-the-dark",
    panels: [
      {
        backdrop: "black",
        width: 1,
        ms: 5200,
        cues: [
          {
            at: 300,
            cue: "keeperNote",
            semitones: KEEPER_NOTES.re,
            volume: 0.3,
          },
          {
            at: 1600,
            cue: "mm",
            semitones: -0.5,
            cutAfter: 300,
            volume: HUM_IN_THE_DARK,
          },
          {
            at: 3400,
            cue: "mm",
            semitones: -0.15,
            volume: HUM_IN_THE_DARK,
          },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1 },
          to: { x: 0, y: 0, zoom: 1 },
          ms: 1000,
        },
        props: [
          faintLight({ at: 1500, until: 2300, height: 26 }),
          faintLight({ at: 3300, height: 40 }),
        ],
        actors: [],
        sounds: [
          {
            text: { line: "story.ch2.tide.note" },
            x: 46,
            bottom: 70,
            tilt: 3,
            size: "soft",
            at: 300,
            drift: true,
          },
          {
            text: "mm~",
            x: 34,
            bottom: 54,
            tilt: -12,
            size: "soft",
            at: 1600,
            drift: true,
          },
          {
            text: "mm~",
            x: 47,
            bottom: 44,
            tilt: -3,
            size: "soft",
            // This one nearly has it, and stays: the page is never empty.
            at: 3400,
          },
        ],
      },
    ],
  },
  {
    // Panel 15 · medium · high angle: the bottle on the bottom step.
    id: "bottle",
    panels: [
      {
        backdrop: "shallows-idol-steps",
        width: 1,
        ms: 2600,
        cues: [
          { at: 300, cue: "glassDrip" },
          { at: 1900, cue: "cork" },
        ],
        camera: {
          // (The idol ends up right of the narrator's words, its second eye
          // whole in the shot or whole outside it.)
          from: { x: 11, y: -2, zoom: 1.23 },
          to: { x: 14, y: -5, zoom: 1.35 },
          ms: 1700,
        },
        actors: [
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "listening",
            spot: { x: 66, bottom: ROW.landing, height: 36 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            mood: "listening",
            spot: { x: 56, bottom: ROW.landing, height: 34 },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "listening",
            gaze: "down",
            has: {
              picture: "shallows-bottle",
              // In its belt, under its arm, the paper in it showing.
              x: 7,
              up: -3,
              width: 13,
              tilt: 48,
              tucked: true,
              fillsHands: true,
            },
            spot: { x: 38, bottom: ROW.landing, height: 38 },
          },
        ],
        caption: "story.ch2.night.washedIn",
        captionAt: 900,
      },
    ],
  },
  {
    // …and then all the way in, on the paper that was in it.
    id: "note-to-self",
    panels: [
      {
        backdrop: "shallows-idol-note",
        width: 1,
        ms: 4600,
        // From as near as keeps the moon out on the widest phone.
        camera: {
          from: { x: 0, y: 0, zoom: 1.06 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 2000,
        },
        props: [
          {
            picture: "shallows-letter",
            spot: { x: 50, bottom: 3, height: 66 },
            words: {
              line: "story.ch2.night.noteToSelf",
              at: 500,
              left: 9,
              top: 12,
              width: 78,
              height: 64,
            },
          },
        ],
        actors: [
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "listening",
            moods: [{ at: 2600, mood: "normal" }],
            noShadow: "cut off",
            spot: { x: 13, bottom: -26, height: 78 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "listening",
            noShadow: "cut off",
            spot: { x: 88, bottom: -26, height: 78 },
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.likeItNaps",
            left: 3,
            right: 46,
            top: 5,
            at: 2600,
          },
          {
            who: "glacelle",
            line: "story.ch2.night.bothWays",
            left: 58,
            right: 3,
            top: 5,
            at: 4000,
          },
        ],
      },
    ],
  },
  {
    // From the roof of the idol's keep, east, while every lantern still burns there.
    id: "what-gardener",
    panels: [
      {
        backdrop: "shallows-idol-top-lit",
        width: 1,
        ms: 2000,
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.05 },
          ms: 1600,
        },
        actors: lookingEast({ facing: "left" }),
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.whatGardener",
            left: 46,
            right: 18,
            top: 14,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    // The answer comes from the left: a page of its own, so it is read second.
    id: "easy",
    panels: [
      {
        backdrop: "shallows-idol-top-lit",
        width: 1,
        ms: 4800,
        camera: {
          from: { x: 0, y: 0, zoom: 1.05 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1600,
        },
        actors: lookingEast({
          facing: "left",
          turns: [{ at: 1300, facing: "right" }],
          moods: [{ at: 2600, mood: "gentle" }],
        }),
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.night.overThere",
            // Left of the moon, which stays whole.
            left: 2,
            right: 76,
            top: 32,
            at: 400,
          },
          {
            who: "tidefin",
            line: "story.ch2.night.easy",
            left: 48,
            right: 8,
            top: 16,
            at: 2600,
          },
        ],
      },
    ],
  },
  {
    // Panel 16 · wide · eye level · 5 s: the garden goes dark.
    id: "went-dark",
    panels: [
      {
        backdrop: "shallows-idol-top",
        width: 1,
        ms: 5800,
        cues: [{ at: 4300, cue: "hum", volume: 0.5 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: wearing(LOOKING_EAST, {
          glacelle: { mood: "normal", moods: [{ at: 2600, mood: "worried" }] },
          you: { mood: "normal", moods: [{ at: 2200, mood: "worried" }] },
          tidefin: { mood: "normal", moods: [{ at: 3000, mood: "worried" }] },
        }),
        caption: "story.ch2.night.wentDark",
        captionAt: 4200,
      },
    ],
  },
  {
    // Who goes, and who stays.
    id: "who-stays",
    panels: [
      {
        ...AT_THE_BOAT,
        ms: 3600,
        cues: [{ at: 200, cue: "lap", volume: 0.8 }],
        camera: {
          from: { x: 3.5, y: 0, zoom: 1.075 },
          to: { x: 3.1, y: 0, zoom: 1.085 },
          ms: 3000,
        },
        actors: [
          AT_THE_OARS,
          {
            ...IN_TO_ITS_CHIN,
            mood: "determined",
            moods: [{ at: 900, mood: "focus" }],
          },
          YOU_ON_THE_DOCK,
          { ...STAYING, mood: "gentle" },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.night.longerSlide",
            left: 40,
            right: 3,
            top: 8,
            at: 600,
          },
        ],
      },
    ],
  },
  {
    // The king would rather nobody did.
    id: "come-back",
    panels: [
      {
        ...AT_THE_BOAT,
        ms: 3000,
        cues: [{ at: 300, cue: "longBubble", volume: 0.6 }],
        camera: {
          from: { x: 3.1, y: 0, zoom: 1.085 },
          to: { x: 2.7, y: -0.5, zoom: 1.095 },
          ms: 2400,
        },
        actors: [
          AT_THE_OARS,
          {
            ...IN_TO_ITS_CHIN,
            mood: "determined",
            moods: [{ at: 1500, mood: "sad" }],
          },
          {
            ...YOU_ON_THE_DOCK,
            mood: "normal",
            moods: [{ at: 1700, mood: "sad" }],
          },
          { ...STAYING, mood: "gentle" },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.night.comeBack",
            // Beside it, low: from above, its tail ran down over the flag.
            left: 18,
            right: 62,
            top: 58,
            at: 500,
          },
        ],
      },
    ],
  },
  {
    // A hand out to you, from the boat.
    id: "coming",
    panels: [
      {
        ...AT_THE_BOAT,
        ms: 3000,
        camera: {
          from: { x: 2.7, y: -0.5, zoom: 1.095 },
          to: { x: 2.2, y: -3, zoom: 1.105 },
          ms: 2400,
        },
        actors: [
          {
            ...AT_THE_OARS,
            // It turns and waits: its own wave is a lunge, too big for a boat.
            moods: [{ at: 400, mood: "gentle" }],
          },
          { ...IN_TO_ITS_CHIN, mood: "sad" },
          {
            ...YOU_ON_THE_DOCK,
            turns: [{ at: 1000, facing: "left" }],
            mood: "sad",
            moods: [{ at: 1000, mood: "gentle" }],
          },
          { ...STAYING, mood: "gentle" },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.night.coming",
            // By its face, under the moon, which stays whole.
            left: 26,
            right: 50,
            top: 46,
            at: 500,
          },
        ],
      },
    ],
  },
  // What comes next: chapter 3's Keeper, only its shape.
  nextChapterPage(3, {
    backdrop: "close",
    element: "shadow",
    width: 1,
    ms: 2500,
    camera: {
      from: { x: 0, y: 0, zoom: 1.02 },
      to: { x: 0, y: 0, zoom: 1.08 },
      ms: 2500,
    },
    props: [
      { picture: "inkpurr-shape", spot: { x: 50, bottom: 6, height: 68 } },
    ],
    actors: [],
  }),
];
