/** Chapter 2 after its fourth stage (T4): panel 7, at the frozen pool. */
import { ROW } from "../backdrops/shallows-ground";
import type { ComicActor } from "../comic-types";
import { chapter2 } from "./chapter-2";
import { WAVE_AT } from "./chapter-2-slide";

const SLIDE = { picture: "shallows-slide", spot: WAVE_AT };
/** Up on the crest, together. */
const AT_THE_TOP: ComicActor[] = [
  {
    who: "you",
    pose: "sit",
    facing: "right",
    tag: true,
    on: "the wave",
    // (The crest ends under its tail: past that is the sky.)
    onWide: 0.53,
    spot: { x: 59.5, bottom: WAVE_AT.bottom + 48, height: 26 },
  },
  {
    who: "glacelle",
    pose: "sit",
    facing: "right",
    mood: "happy",
    on: "the wave",
    spot: { x: 66, bottom: WAVE_AT.bottom + 48, height: 28 },
  },
];

/** `rider` from its place up there down the ice, `x` across and `up` below. */
const slidDown = (
  rider: ComicActor,
  at: number,
  { x, up }: { x: number; up: number },
): ComicActor => ({
  ...rider,
  // Its name would come down ahead of it.
  tag: false,
  // The ice is wide down there.
  onWide: undefined,
  begins: { x: -x, up: -up },
  legs: [{ at, ms: 1300, to: { x: 0, up: 0 } }],
  spot: {
    ...rider.spot,
    x: rider.spot.x + x,
    bottom: rider.spot.bottom + up,
  },
});
const [YOU, GLACELLE] = AT_THE_TOP;
const DOWN_THE_ICE = [
  slidDown(YOU, 750, { x: 21.5, up: -39 }),
  // (Its tip on the ice, not on the ice's far edge: half its shadow lay past.)
  slidDown(GLACELLE, 600, { x: 27, up: -42 }),
];

/** On its boulder of ice, you on the ice beside it. */
const SITTING: ComicActor[] = [
  {
    who: "glacelle",
    pose: "sit",
    facing: "right",
    mood: "normal",
    on: "the boulder",
    beats: [{ at: 1900, pose: "blink" }],
    spot: { x: 43.5, bottom: 26, height: 34 },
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
        cues: [{ at: 200, cue: "iceSettle", volume: 0.7 }],
        camera: {
          from: { x: -10, y: 9, zoom: 1.24 },
          to: { x: -10, y: 9, zoom: 1.3 },
          ms: 3600,
        },
        props: [SLIDE],
        actors: AT_THE_TOP,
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
        cues: [
          { at: 700, cue: "slide" },
          { at: 1300, cue: "cheer" },
        ],
        camera: {
          from: { x: -5, y: 5, zoom: 1.12 },
          to: { x: -6.5, y: 2, zoom: 1.14 },
          ms: 2400,
        },
        props: [SLIDE],
        actors: [
          ...DOWN_THE_ICE,
          {
            who: "puddle",
            pose: "idle",
            facing: "right",
            holds: [{ at: 1100, pose: "wave" }],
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
        cues: [{ at: 200, cue: "breeze", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.03 },
          to: { x: 0, y: 0, zoom: 1.08 },
          ms: 4600,
        },
        actors: SITTING,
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
        cues: [{ at: 300, cue: "iceSettle", volume: 0.7 }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.08 },
          to: { x: 0, y: 0, zoom: 1.13 },
          ms: 3400,
        },
        actors: SITTING,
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
