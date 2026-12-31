/**
 * Chapter 4's opening, on the dock (panels 3 and 4): Auralynx across the
 * gap, awake with its eyes shut, says what is wrong here and what to do;
 * then Astrabun asks to be caught, and is gone.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type {
  ComicActor,
  ComicPage,
  ComicPanel,
  PictureProp,
} from "../comic-types";

const waiting: ComicActor[] = [
  {
    who: "astrabun",
    pose: "idle",
    facing: "right",
    mood: "normal",
    layer: "mid",
    spot: { x: 37.2, bottom: HEIGHTS_GROUND.dock, height: 27 },
  },
  {
    who: "you",
    pose: "idle",
    facing: "right",
    mood: "normal",
    layer: "mid",
    spot: { x: 41.6, bottom: HEIGHTS_GROUND.dock, height: 27 },
  },
];
/** Eyes shut, perfectly still. */
const meditating: ComicActor = {
  who: "auralynx",
  pose: "sit",
  meditates: true,
  mood: "happy",
  layer: "mid",
  on: "its stone",
  afloat: true,
  spot: { x: 61, bottom: 24.4, height: 25.5 },
};
const itsStone: PictureProp = {
  picture: "heights-perch",
  layer: "mid",
  afloat: true,
  spot: { x: 61, bottom: 0.2, height: 33.33 },
};
const onItsStone = {
  backdrop: "heights-dock",
  width: 1,
  actors: [...waiting, meditating],
  props: [itsStone],
} satisfies Partial<ComicPanel>;

/** Over the gap, on it. */
const OVER_THE_GAP = { x: -13, y: 3, zoom: 1.3 };
const CLOSER = { x: -17.4, y: -2, zoom: 1.4 };

export const DOCK_PAGES: ComicPage[] = [
  {
    // Panel 3 · wide · 5 s: the only other one awake.
    id: "not-asleep",
    panels: [
      {
        ...onItsStone,
        ms: 4600,
        // "A soft breath; wind."
        cues: [
          { at: 100, cue: "breeze", volume: 0.7 },
          { at: 700, cue: "gasp", volume: 0.35 },
        ],
        // From you, slowly over to Auralynx.
        camera: {
          from: { x: 14, y: 0, zoom: 1.3 },
          to: OVER_THE_GAP,
          at: 300,
          ms: 2000,
        },
        bubbles: [
          {
            who: "auralynx",
            line: "story.ch4.opening.meditating",
            left: 4,
            right: 42,
            top: 8,
            at: 2300,
          },
        ],
      },
    ],
  },
  {
    id: "it-yawned",
    panels: [
      {
        ...onItsStone,
        ms: 5000,
        camera: { from: OVER_THE_GAP, to: CLOSER, ms: 4000 },
        bubbles: [
          {
            who: "auralynx",
            line: "story.ch4.opening.yawned",
            left: 24,
            right: 48,
            top: 4,
            at: 500,
          },
          {
            who: "auralynx",
            line: "story.ch4.opening.tooFull",
            left: 4,
            right: 44,
            top: 32,
            at: 2200,
          },
        ],
      },
    ],
  },
  {
    // Back from it, until where it means shows over its head.
    id: "go-up",
    panels: [
      {
        ...onItsStone,
        actors: [
          ...waiting,
          { ...meditating, moods: [{ at: 300, mood: "normal" }] },
        ],
        ms: 4600,
        cues: [{ at: 1200, cue: "snore", volume: 0.25 }],
        camera: {
          from: CLOSER,
          to: { x: -16, y: 3.5, zoom: 1.34 },
          at: 500,
          ms: 2400,
        },
        bubbles: [
          {
            who: "auralynx",
            line: "story.ch4.opening.goUp",
            left: 4,
            right: 46,
            top: 10,
            at: 1200,
          },
        ],
      },
    ],
  },
  {
    // True, and nobody notices.
    id: "last-word",
    panels: [
      {
        ...onItsStone,
        ms: 3400,
        cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
        camera: { from: { ...OVER_THE_GAP, y: 1 }, to: OVER_THE_GAP, ms: 3000 },
        bubbles: [
          {
            who: "auralynx",
            line: "story.ch4.opening.lastWord",
            left: 4,
            right: 44,
            top: 10,
            at: 700,
          },
        ],
      },
    ],
  },
  {
    // Back to you two: something crosses Astrabun's face.
    id: "know-the-way",
    panels: [
      {
        backdrop: "heights-dock",
        width: 1,
        ms: 3600,
        camera: {
          from: { x: 9, y: -3, zoom: 1.4 },
          to: { x: 9, y: -3, zoom: 1.4 },
          ms: 1,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            mood: "normal",
            spot: { x: 27.5, bottom: HEIGHTS_GROUND.dock, height: 27 },
          },
          {
            who: "astrabun",
            pose: "idle",
            facing: "left",
            mood: "happy",
            moods: [{ at: 2400, mood: "normal" }],
            beats: [{ at: 500, pose: "jump" }],
            spot: { x: 38, bottom: HEIGHTS_GROUND.dock, height: 27 },
          },
        ],
        bubbles: [
          {
            who: "astrabun",
            line: "story.ch4.opening.explain",
            left: 46,
            right: 3,
            top: 12,
            at: 700,
          },
        ],
      },
    ],
  },
  {
    // Panel 4 · medium · 3.5 s: something crosses Astrabun's face; then it
    // grins too wide and is gone.
    id: "catch-me",
    panels: [
      {
        backdrop: "heights-dock",
        width: 1,
        ms: 5200,
        // "A hop, then nothing."
        cues: [{ at: 4500, cue: "hop" }],
        camera: {
          from: { x: 9, y: -3, zoom: 1.4 },
          to: { x: 9, y: -3, zoom: 1.4 },
          ms: 1000,
        },
        actors: [
          {
            who: "you",
            pose: "idle",
            facing: "right",
            mood: "normal",
            spot: { x: 27.5, bottom: HEIGHTS_GROUND.dock, height: 27 },
          },
          {
            who: "astrabun",
            pose: "idle",
            facing: "left",
            mood: "focus",
            moods: [{ at: 1400, mood: "happy" }],
            blinkOff: { at: 4500 },
            spot: { x: 38, bottom: HEIGHTS_GROUND.dock, height: 27 },
          },
        ],
        sounds: [
          {
            text: "fwip",
            // Beside where it stood (with Reduce motion, stands).
            x: 48.5,
            bottom: 17,
            tilt: -9,
            size: "loud",
            at: 4600,
          },
        ],
        bubbles: [
          {
            who: "astrabun",
            line: "story.ch4.opening.anyway",
            left: 30,
            right: 46,
            top: 8,
            at: 1800,
          },
          {
            who: "astrabun",
            line: "story.ch4.opening.catchMe",
            left: 46,
            right: 20,
            top: 22,
            at: 3100,
          },
        ],
      },
    ],
  },
];
