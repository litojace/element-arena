/**
 * Chapter 2 after its Keeper (T8), its first pages: panels 11 to 13, the
 * tide out, nobody leaving, and one more go (chapter-2-ending.ts).
 */
import { fartherBack, ROW } from "../backdrops/shallows-ground";
import type { ComicActor, ComicPage } from "../comic-types";
import { ORDER_ON_CHEST } from "./chapter-2";
import { growingUp, liftedBy, type GrowingIce } from "./chapter-2-lift";
import { rideDown, type RidePoint } from "./chapter-2-ride";
import { fallingSplash } from "./chapter-2-splash";

/** Where the friends wait on the dry court (11), well behind the two. */
const APART = 21;
/** Where the four of them sit on the island (12). */
const SIT = {
  tidefin: { x: 31, bottom: ROW.island, height: 33 },
  tidelotl: { x: 50, bottom: ROW.island, height: 32 },
  glacelle: { x: 65, bottom: ROW.island, height: 34 },
  you: { x: 77, bottom: ROW.island, height: 30 },
} as const;

/** Its two friends as it splashes in (13): one hop, a wave, and down again. */
const HOORAY: ComicActor["holds"] = [
  { at: 2600, pose: "wave" },
  { at: 4000, pose: "idle" },
];

/** Where Tidelotl ends its ride (13), and the ridge of the small slide on the
 *  way there, from the crest on. On its belly it lies lower than it stands. */
const IN_THE_WATER = { x: 90, bottom: 6 };
const RAMP: RidePoint[] = [
  { x: 74.6, bottom: 22.1 },
  { x: 75.5, bottom: 21.3 },
  { x: 77.6, bottom: 19.3 },
  { x: 79, bottom: 17.8 },
  { x: 81, bottom: 15.2 },
  { x: 83, bottom: 12.3 },
  { x: 85, bottom: 9.5 },
  { x: 87, bottom: 7.4 },
  IN_THE_WATER,
];
/** The small slide as it grows (13), and where Tidelotl stands as it does: on
 *  the sand in the friends' row, then on the ice's crest. */
const RAMP_GROWS: GrowingIce = {
  foot: { x: 79, bottom: 7.9 },
  from: 0.05,
  at: 550,
  ms: 700,
};
const LIFTED = { x: RAMP[0].x, stands: ROW.island, onIce: 23.5 };

export const TIDE_BACK: ComicPage[] = [
  {
    // Panel 11 · wide · high angle · 4.5 s: the court, dry.
    id: "everybody-leaves",
    panels: [
      {
        backdrop: "shallows-court",
        width: 1,
        ms: 4800,
        cues: [{ at: 200, cue: "trickle", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: -3, zoom: 1.14 },
          ms: 4000,
        },
        actors: [
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "listening",
            moods: [{ at: 2900, mood: "sad" }],
            spot: {
              // (Short of the sand heap at the court's edge.)
              x: 77.5,
              bottom: APART,
              height: fartherBack(32, ROW.court, APART),
            },
          },
          {
            who: "tidefin",
            pose: "idle",
            facing: "right",
            mood: "listening",
            moods: [{ at: 2900, mood: "sad" }],
            has: ORDER_ON_CHEST,
            spot: {
              x: 22,
              bottom: APART,
              height: fartherBack(30, ROW.court, APART),
            },
          },
          {
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            mood: "sad",
            light: 0.05,
            spot: { x: 50, bottom: ROW.court, height: 30 },
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            mood: "listening",
            moods: [{ at: 2900, mood: "sad" }],
            spot: { x: 69, bottom: ROW.court, height: 28 },
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.tide.whenOut",
            voice: "whisper",
            left: 28,
            right: 28,
            top: 14,
            at: 1200,
          },
          {
            who: "tidelotl",
            line: "story.ch2.tide.everybodyLeaves",
            voice: "whisper",
            left: 28,
            right: 28,
            top: 28,
            at: 2900,
          },
        ],
      },
    ],
  },
  {
    // Nearer: why it chased everybody off. The heart of the chapter.
    id: "send-them-away",
    panels: [
      {
        backdrop: "shallows-court",
        width: 1,
        ms: 4800,
        cues: [{ at: 300, cue: "drip", volume: 0.5 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.14 },
          to: { x: 0, y: 0, zoom: 1.22 },
          ms: 4600,
        },
        actors: [
          {
            // It can't look at anybody.
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            light: 0.05,
            turns: [
              { at: 700, facing: "left" },
              { at: 3300, facing: "down" },
            ],
            mood: "sad",
            spot: { x: 50, bottom: 16, height: 38 },
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.tide.sendAway",
            voice: "whisper",
            left: 26,
            right: 26,
            top: 8,
            at: 1000,
          },
        ],
      },
    ],
  },
  {
    // Panel 12 · wide · eye level · 7 s: the quiet panel. No joke here, and
    // no lettered sound.
    id: "nobody-left",
    panels: [
      {
        backdrop: "shallows-island-rising",
        width: 1,
        ms: 7200,
        cues: [
          { at: 2600, cue: "lap", volume: 0.7 },
          { at: 5000, cue: "lap" },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1000,
        },
        actors: [
          {
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            mood: "sad",
            moods: [
              { at: 3700, mood: "surprised" },
              { at: 4900, mood: "gentle" },
            ],
            light: 0.15,
            spot: SIT.tidelotl,
          },
          {
            // Off, as if to go; it stops, comes back, and sits.
            who: "tidefin",
            pose: "idle",
            facing: "left",
            legs: [
              { at: 500, ms: 1100, to: { x: -11 }, gait: "walk" },
              { at: 2400, ms: 1000, to: { x: 0 }, gait: "walk" },
            ],
            turns: [{ at: 2300, facing: "right" }],
            moods: [{ at: 2400, mood: "gentle" }],
            holds: [{ at: 3500, pose: "sit" }],
            has: ORDER_ON_CHEST,
            spot: SIT.tidefin,
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "left",
            mood: "gentle",
            holds: [{ at: 4300, pose: "sit" }],
            spot: SIT.glacelle,
          },
          {
            who: "you",
            pose: "idle",
            facing: "left",
            tag: true,
            mood: "gentle",
            holds: [{ at: 5000, pose: "sit" }],
            spot: SIT.you,
          },
        ],
        bubbles: [
          {
            who: "tidefin",
            line: "story.ch2.tide.soDoWe",
            left: 8,
            right: 46,
            top: 24,
            at: 3700,
          },
        ],
        caption: "story.ch2.tide.nobodyLeft",
        captionAt: 5700,
      },
    ],
  },
  {
    // Not everybody's fault after all: a king says sorry, in his own way,
    // and the order Tidefin carried all this way is only paper.
    id: "sorry",
    panels: [
      {
        backdrop: "shallows-island-tide",
        width: 1,
        ms: 5600,
        cues: [
          { at: 200, cue: "lap", volume: 0.8 },
          { at: 1000, cue: "wobble", volume: 0.6 },
        ],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 0, y: 1, zoom: 1.06 },
          ms: 5000,
        },
        actors: [
          {
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            mood: "worried",
            moods: [{ at: 3300, mood: "ashamed" }],
            light: 0.4,
            spot: SIT.tidelotl,
          },
          {
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "listening",
            moods: [{ at: 4600, mood: "gentle" }],
            has: ORDER_ON_CHEST,
            spot: SIT.tidefin,
          },
          {
            who: "glacelle",
            pose: "sit",
            facing: "left",
            mood: "listening",
            moods: [{ at: 4600, mood: "gentle" }],
            spot: SIT.glacelle,
          },
          {
            who: "you",
            pose: "sit",
            facing: "left",
            tag: true,
            mood: "listening",
            moods: [{ at: 4700, mood: "gentle" }],
            spot: SIT.you,
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.tide.stillWobbling",
            left: 36,
            right: 36,
            top: 4,
            at: 700,
          },
          {
            who: "tidelotl",
            line: "story.ch2.tide.sorry",
            left: 52,
            right: 8,
            top: 20,
            at: 3200,
          },
        ],
      },
    ],
  },
  {
    // And one of them asks what nobody has, of a page of its own: three
    // long bubbles in one picture hang over the wrong heads.
    id: "what-is-it",
    panels: [
      {
        backdrop: "shallows-island-tide",
        width: 1,
        ms: 3400,
        cues: [{ at: 200, cue: "lap", volume: 0.8 }],
        camera: {
          from: { x: 0, y: 1, zoom: 1.06 },
          to: { x: -2, y: 1, zoom: 1.08 },
          ms: 3000,
        },
        actors: [
          {
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            mood: "worried",
            light: 0.4,
            spot: SIT.tidelotl,
          },
          {
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "gentle",
            moods: [{ at: 1700, mood: "listening" }],
            has: ORDER_ON_CHEST,
            spot: SIT.tidefin,
          },
          {
            who: "glacelle",
            pose: "sit",
            facing: "left",
            beats: [{ at: 300, pose: "blink" }],
            spot: SIT.glacelle,
          },
          {
            who: "you",
            pose: "sit",
            facing: "left",
            tag: true,
            moods: [{ at: 1700, mood: "listening" }],
            spot: SIT.you,
          },
        ],
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.tide.whatIsIt",
            left: 46,
            right: 26,
            top: 12,
            at: 900,
          },
        ],
      },
    ],
  },
  {
    // Panel 13, close: it means what it says, for once.
    id: "not-the-sea",
    panels: [
      {
        backdrop: "shallows-island-tide",
        width: 1,
        ms: 4200,
        cues: [{ at: 100, cue: "lap", volume: 0.8 }],
        camera: {
          // Low enough for all of its face: its castle is over it.
          from: { x: 0, y: -9, zoom: 1.5 },
          to: { x: 0, y: -9, zoom: 1.54 },
          ms: 4000,
        },
        actors: [
          {
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "listening",
            // (Beside the reeds, not in them, on a long phone too.)
            spot: { x: 28.5, bottom: ROW.island, height: 46 },
          },
          {
            who: "tidelotl",
            pose: "sit",
            facing: "down",
            mood: "worried",
            // Still sorry, and worried now.
            light: 0.8,
            // Room on its left for both bubbles, clear of its flag and the
            // idol's face.
            spot: { x: 60, bottom: ROW.island, height: 45 },
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.tide.notTheSea",
            left: 5,
            right: 70,
            top: 1,
            at: 500,
          },
          {
            who: "tidelotl",
            line: "story.ch2.tide.everyWave",
            left: 27,
            right: 48,
            top: 34,
            at: 2300,
          },
        ],
      },
    ],
  },
  {
    // Panel 13, wide: Glacelle's slide, and one more go.
    id: "one-more-go",
    panels: [
      {
        backdrop: "shallows-island-tide",
        width: 1,
        ms: 4600,
        cues: [
          { at: 500, cue: "iceCrack", volume: 0.6 },
          { at: 1700, cue: "slide" },
          { at: 2350, cue: "splash" },
          { at: 2600, cue: "cheer" },
        ],
        camera: {
          from: { x: 0, y: -3, zoom: 1.14 },
          to: { x: 0, y: 0, zoom: 1.02 },
          ms: 1200,
        },
        shake: { at: 2350, strength: "light" },
        props: [
          {
            picture: "shallows-ramp",
            spot: { x: 79, bottom: 4, height: 28 },
            at: RAMP_GROWS.at,
            over: 200,
            grow: growingUp(RAMP_GROWS),
          },
          {
            // It floats on its belly: the water comes up its front, there
            // when the splash falls.
            picture: "shallows-afloat",
            front: true,
            spot: { x: 90, bottom: -4.5, height: 18.5 },
            at: 2450,
            over: 200,
          },
          // Still up when the king turns round in the water.
          fallingSplash({
            spot: { x: 91, bottom: 7, height: 34 },
            at: 2280,
            rises: 420,
            dropsAt: 2700,
            falls: 480,
            narrow: 0.6,
            over: 200,
          }),
        ],
        actors: [
          {
            who: "puddle",
            pose: "idle",
            facing: "right",
            holds: HOORAY,
            // (Clear of the tuft at the island's end.)
            spot: { x: 26.4, bottom: ROW.island, height: 17 },
          },
          {
            who: "flurry",
            pose: "idle",
            facing: "right",
            holds: HOORAY,
            mood: "happy",
            spot: { x: 34.3, bottom: ROW.island, height: 19 },
          },
          {
            who: "tidefin",
            pose: "sit",
            facing: "right",
            mood: "happy",
            spot: { x: 44.2, bottom: ROW.island, height: 31 },
          },
          {
            who: "you",
            pose: "sit",
            facing: "right",
            tag: true,
            mood: "gentle",
            spot: { x: 53.4, bottom: ROW.island, height: 28 },
          },
          {
            who: "glacelle",
            pose: "idle",
            facing: "right",
            beats: [{ at: 400, pose: "skill1" }],
            spot: { x: 61.4, bottom: ROW.island, height: 34 },
          },
          {
            who: "tidelotl",
            pose: "idle",
            facing: "right",
            mood: "happy",
            light: 0.9,
            begins: {
              x: LIFTED.x - IN_THE_WATER.x,
              up: LIFTED.stands - IN_THE_WATER.bottom,
            },
            // The ice comes up under its feet and lifts it, then down it goes.
            legs: [
              ...liftedBy(RAMP_GROWS, LIFTED, IN_THE_WATER),
              ...rideDown(RAMP, { at: 1650, ms: 700, pace: "faster" }),
            ],
            beats: [{ at: 1650, pose: "dash" }],
            // Afloat on its belly, looking back at them.
            holds: [{ at: 2300, pose: "sit" }],
            turns: [{ at: 2700, facing: "down" }],
            noShadow: "in the water",
            spot: { ...IN_THE_WATER, height: 32 },
          },
        ],
        sounds: [
          {
            // Over the slide's far end: clear of the king it lifts.
            text: "krik",
            x: 83,
            bottom: 58,
            tilt: -6,
            size: "soft",
            at: 520,
            until: 2000,
          },
          {
            text: "SPLOOSH",
            x: 71,
            bottom: 76,
            tilt: 5,
            size: "loud",
            at: 2350,
          },
        ],
        bubbles: [
          {
            who: "tidelotl",
            line: "story.ch2.tide.oneMoreGo",
            left: 46,
            right: 12,
            top: 33,
            at: 3100,
          },
        ],
      },
    ],
  },
];
