/** Chapter 2 after its fourth stage (T4): panel 7, at the frozen pool. */
import { wearing } from "./wearing";
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";
import { rideDown, type RidePoint, type RideTimes } from "./chapter-2-ride";
import { WAVE_AT } from "./chapter-2-slide";
import { iceAt } from "./chapter-2-waters";

const SLIDE = iceAt(WAVE_AT);
/** Up on the crest, together. */
const AT_THE_TOP: ComicActor[] = [
  {
    who: "you",
    pose: "sit",
    facing: "right",
    tag: true,
    on: "the wave",
    // (The crest ends under its tail: past that is the sky.)
    onWide: 0.6,
    spot: { x: 59.5, bottom: WAVE_AT.bottom + 48, height: 26 },
  },
  {
    who: "glacelle",
    pose: "sit",
    facing: "right",
    mood: "happy",
    on: "the wave",
    spot: { x: 66, bottom: WAVE_AT.bottom + 46.3, height: 28 },
  },
];

/** The slide's ridge from under Glacelle on, to where the ice runs out flat:
 *  the lane a rider is on, a little inside the edge. */
const RIDGE: RidePoint[] = [
  { x: 66, bottom: 62.3 },
  { x: 70.2, bottom: 58.6 },
  { x: 73, bottom: 55.7 },
  { x: 75.8, bottom: 52.2 },
  { x: 78.6, bottom: 48.3 },
  { x: 81.4, bottom: 44 },
  { x: 84.1, bottom: 38.8 },
  { x: 86.9, bottom: 32.8 },
  { x: 89, bottom: 28.7 },
  { x: 90.5, bottom: 25.7 },
  { x: 92.5, bottom: 21.8 },
  { x: 95.3, bottom: 18 },
];

/**
 * `rider` from its place up there down the ridge, to its point at `to`. One
 * that sits wide sits `lower`: the ice falls away under its front feet.
 */
function slidDown(
  rider: ComicActor,
  { to, lower = 0, ...ride }: { to: number; lower?: number } & RideTimes,
): ComicActor {
  const { x, bottom } = rider.spot;
  const line = [
    { x, bottom },
    ...RIDGE.filter((point) => point.x > x && point.x <= to).map((point) => ({
      ...point,
      bottom: point.bottom - lower,
    })),
  ];
  const end = line[line.length - 1];
  return {
    ...rider,
    // Its name would come down ahead of it.
    tag: false,
    onWide: undefined,
    noShadow: "the ground tips",
    begins: { x: x - end.x, up: bottom - end.bottom },
    legs: rideDown(line, { ...ride, pace: "runsOut" }),
    spot: { ...rider.spot, ...end },
  };
}
const [YOU, GLACELLE] = AT_THE_TOP;
const DOWN_THE_ICE = [
  slidDown(YOU, { to: 89, lower: 2.4, at: 750, ms: 1500 }),
  slidDown(GLACELLE, { to: 95.3, at: 600, ms: 1500 }),
];

/** On its boulder of ice, you on the ice beside it. */
const SITTING: ComicActor[] = [
  {
    who: "glacelle",
    pose: "sit",
    facing: "right",
    mood: "normal",
    on: "the ice boulder",
    // (The block slides a little to the right of it on a wide screen: no
    // shadow past the left end of its top.)
    onWide: 0.36,
    beats: [{ at: 1900, pose: "blink" }],
    spot: { x: 43.5, bottom: 28.6, height: 34 },
  },
  {
    who: "you",
    pose: "sit",
    facing: "left",
    tag: true,
    spot: { x: 61, bottom: 16, height: 31 },
  },
];

export const CHAPTER_2_ICE = chapter2("ice", { after: "c2-t4" }, [
  {
    // First what everybody wants to know, up on the crest: both of you.
    id: "together",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 3800,
        camera: {
          from: { x: -10, y: 9, zoom: 1.24 },
          to: { x: -10, y: 9, zoom: 1.3 },
          ms: 3600,
        },
        props: [SLIDE],
        actors: wearing(AT_THE_TOP, {
          glacelle: { mood: "gentle" },
          you: { mood: "gentle" },
        }),
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.together",
            left: 24,
            right: 34,
            top: 5,
            at: 600,
          },
        ],
      },
    ],
  },
  {
    // …and down, all the way: how you come to be somewhere else.
    id: "the-way-down",
    panels: [
      {
        backdrop: "shallows-wreck",
        width: 1,
        ms: 4600,
        // All the way down (DOWN_THE_ICE).
        cues: [{ at: 600, cue: "iceSlide", cutAfter: 1650 }],
        camera: {
          from: { x: -5, y: 5, zoom: 1.12 },
          to: { x: -6.5, y: 2, zoom: 1.14 },
          ms: 2400,
        },
        props: [SLIDE],
        actors: [
          ...wearing(DOWN_THE_ICE, {
            you: { mood: "normal", moods: [{ at: 800, mood: "happy" }] },
          }),
          {
            who: "puddle",
            pose: "idle",
            facing: "right",
            // One hop as they come past, and down again before the words.
            holds: [
              { at: 900, pose: "wave" },
              { at: 1600, pose: "idle" },
            ],
            spot: { x: 26, bottom: ROW.wreck, height: 22 },
          },
        ],
        caption: "story.ch2.ice.theWayDown",
        captionAt: 1900,
      },
    ],
  },
  {
    // Panel 7 · medium · eye level: calm, no joke in the frame. The camera
    // comes nearer over two pages, the last line on its own.
    id: "not-mean",
    panels: [
      {
        backdrop: "shallows-pool",
        width: 1,
        ms: 4600,
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 4600,
        },
        actors: wearing(SITTING, {
          glacelle: { mood: "gentle", moods: [{ at: 2400, mood: "sad" }] },
          you: { mood: "listening" },
        }),
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.notMean",
            left: 4,
            right: 34,
            top: 5,
            at: 800,
          },
          {
            who: "glacelle",
            line: "story.ch2.ice.floods",
            left: 4,
            right: 34,
            top: 16,
            at: 2400,
          },
        ],
      },
    ],
  },
  {
    id: "alone",
    panels: [
      {
        backdrop: "shallows-pool",
        width: 1,
        ms: 3600,
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.13 },
          ms: 3400,
        },
        actors: wearing(SITTING, {
          glacelle: { mood: "sad" },
          you: { mood: "listening", moods: [{ at: 1900, mood: "sad" }] },
        }),
        bubbles: [
          {
            who: "glacelle",
            line: "story.ch2.ice.alone",
            left: 4,
            right: 40,
            top: 8,
            at: 600,
          },
        ],
      },
    ],
  },
]);
