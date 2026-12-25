/**
 * The finale after it has a name (docs/story/finale.md, panel 19, and F10 of
 * docs/story/read-through/finale.md on claude/story-read-through): the same
 * moment in four places, one after another, and the one note through them
 * all. Two and two: four side by side are too narrow to read on a phone.
 */
import type {
  ComicActor,
  ComicPage,
  ComicPanel,
  ComicSound,
} from "../comic-types";
import type { GuestId } from "../cast";
import { MOSS, type OldOne } from "./finale-old-ones";

/** When it reaches a place, ms from its panel's start. */
const REACHES = 300;
/** The eighth note, up out of the well and on through every place. */
const carries = (x: number, bottom: number): ComicSound[] => [
  {
    text: { line: "story.finale.doCarries" },
    note: 7,
    x,
    bottom,
    tilt: -3,
    size: "loud",
    at: REACHES,
  },
];
const chord = (volume: number): ComicPanel["cues"] => [
  { at: REACHES, cue: "eighthNote", volume },
];

/** Somebody on the pier: eyes squeezed shut at the noise ("happy" shuts a
 *  pet's), until it is in tune. */
const onThePier = (
  who: GuestId,
  x: number,
  bottom: number,
  height: number,
  facing: "left" | "right" | "down",
): ComicActor => ({
  who,
  pose: "idle",
  mood: "happy",
  moods: [{ at: REACHES + 500 + x * 4, mood: "normal" }],
  facing,
  spot: { x, bottom, height },
});

/** The two old Echoes: they bump foreheads, gently, and are gone. */
const BUMP = { at: 2200, ms: 700 };
const GOES = { at: 3500, ms: 1100, inStills: true } as const;
const oldEcho = (who: OldOne, side: 1 | -1): ComicActor => ({
  who,
  pose: "sit",
  facing: side > 0 ? "right" : "left",
  echo: true,
  has: MOSS[who].side,
  mood: "normal",
  moods: [{ at: 1300, mood: "happy" }],
  // Set by their own height, so they meet at every screen size.
  spot: { x: 50, bottom: 10, height: 45, aside: side * -0.41 },
  begins: { x: side * -7 },
  legs: [{ at: BUMP.at, ms: BUMP.ms, to: { x: 0 } }],
  leans: { ...BUMP, about: 0.1 },
  lean: side * 7,
  leaves: GOES,
});

export const EVERYWHERE: readonly ComicPage[] = [
  {
    id: "stopped-wincing",
    panels: [
      {
        // The dry well: the note it always hums, and its eyes open.
        backdrop: "well-dry",
        width: 0.62,
        ms: 2400,
        cues: chord(0.35),
        camera: {
          from: { x: 0, y: 6, zoom: 1.14 },
          to: { x: 0, y: 4, zoom: 1.2 },
          ms: 2600,
        },
        actors: [
          {
            who: "acorn",
            pose: "idle",
            facing: "down",
            asleep: true,
            noShadow: "behind a thing",
            spot: { x: 50, bottom: 53, height: 30 },
            leaves: { at: REACHES + 500, ms: 200 },
          },
          {
            who: "acorn",
            pose: "idle",
            facing: "down",
            noShadow: "behind a thing",
            spot: { x: 50, bottom: 53, height: 30 },
            comes: { at: REACHES + 500, ms: 200 },
          },
        ],
        sounds: carries(34, 20),
      },
      {
        // The night-shift band, stopped in the middle of a song.
        backdrop: "coilworks-floor",
        width: 1.38,
        ms: 6200,
        cues: chord(0.55),
        camera: {
          // (Near and low: the stage's lamps are over the picture's top, the
          // bare floor is under the words, and the eighth chair stands between
          // the two.)
          from: { x: -28, y: -17.5, zoom: 1.57 },
          to: { x: -31, y: -19.5, zoom: 1.63 },
          ms: 6200,
        },
        // On the eighth chair. A thing of the panel, not of its scenery: the
        // bubbles keep off it, and it is what they are about.
        props: [
          {
            picture: "buzz-cushion",
            layer: "mid",
            spot: { x: 60, bottom: 45.33, height: 5 },
          },
        ],
        actors: [
          {
            who: "spike",
            pose: "idle",
            facing: "right",
            spot: { x: 54.5, bottom: 22.5, height: 28 },
          },
          {
            who: "amp",
            pose: "idle",
            facing: "left",
            spot: { x: 90, bottom: 22.5, height: 28 },
          },
        ],
        // (Over the chair behind him, clear of his spikes.)
        sounds: carries(80, 71),
        bubbles: [
          {
            who: "spike",
            line: "story.finale.whoseChair",
            left: 1,
            right: 55,
            top: 14,
            // (The chair is looked at first.)
            at: 2400,
          },
        ],
        caption: "story.finale.stoppedWincing",
        captionAt: 400,
        // On the floor in front of them: the chairs fill the wall.
        captionTop: 75,
        captionLeft: 12,
        captionRight: 2,
      },
    ],
  },
  {
    id: "a-draw",
    panels: [
      {
        // Driftdock, the whole pier of them.
        backdrop: "shallows-flooded",
        width: 1.1,
        ms: 2800,
        cues: chord(0.75),
        camera: {
          from: { x: 0, y: 0, zoom: 1.06 },
          to: { x: 0, y: 0, zoom: 1.12 },
          ms: 3000,
        },
        actors: [
          onThePier("bosun", 74, 20, 24, "left"),
          onThePier("flurry", 27, 20, 25, "right"),
          onThePier("snowball", 13, 9, 30, "right"),
          onThePier("barnacle", 50, 8.3, 36, "down"),
          onThePier("coral", 88, 9, 29, "left"),
        ],
        sounds: carries(36, 74),
      },
      {
        // F10 · the bottom of the tunnel · a hundred-year tussle: a draw.
        backdrop: "root-tunnel",
        width: 0.9,
        ms: 5400,
        cues: chord(1),
        lamp: { from: 0.85 },
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 1, zoom: 1.1 },
          ms: 5400,
        },
        actors: [oldEcho("terradon", 1), oldEcho("mossloth", -1)],
        sounds: carries(38, 74),
      },
    ],
  },
];
