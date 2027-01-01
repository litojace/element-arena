/** Episode 1, the end: everything stops, and something looks. */
import { endCards } from "../../engine/end-cards";
import type { SceneScript } from "../../engine/scene";
import { cut, goingOnFrom } from "../../engine/camera";
import { NINE, NINE_IT_IS } from "./nine";
import { BOX_ALONE } from "./the-road";

export const EYE = {
  /** They sit as the last scene left them (it was the same picture); Voltkit
   *  has heard that whisper: his eyes go to the box, and he comes upright. */
  looksDown: 0.2,
  comesUp: [0.25, 0.8],
  /** Until he looks up again. */
  looksUp: 3.08,
  backs: 0.2,
  farBack: 3.7,
  /** Not a bird, not a leaf. */
  still: 2.6,
  /** With the birds a cloud goes before the sun: from when to when. */
  clouds: [2.3, 4.3],
  soaks: 3.9,
  /** Two drops let go, of the first and of the last run: before it looks. */
  drops: [
    { run: 0, at: 6.9 },
    { run: 3, at: 8.1 },
  ],
  /** They hear it, behind them and above; the ear is there in so many seconds. */
  heard: 4.05,
  /** Half open; then wide, once the arms are where they want to be. */
  opens: 4.9,
  arms: [5.8, 7.2, 7.32, 7.44, 7.56, 7.68, 7.8, 7.92],
  /** Where it looks, from when. */
  atBox: 8.9,
  /** Cuts: to what it sees there, and back to the very same picture. */
  seesBox: [9.2, 10.4],
  atMoss: 10.4,
  atYou: 11.5,
  freeze: 12.4,
  asks: 13.1,
  no: 15.1,
  part2: 16.9,
  seconds: 20.4,
} as const;
/** The three at the foot of the picture, the number to be read on a phone, and
 *  room above. */
const FAR = { x: 1515, y: 627, zoom: 1.74 } as const;

/** What is free between the lowest drop up there and the highest leaf on a head
 *  as that breathes, in frame pixels (measured on the filmed pictures). */
export const CARDS_GAP = { from: 592, to: 784 } as const;
/** The middle of a capital of theirs is so far over the line it stands on. */
const CAPITALS_UP = 50;
/** The words of the end, in the middle of that gap (the owner, 31 Dec). */
const CARDS = endCards(
  {
    asks: { text: "Did you see it?", at: EYE.asks },
    no: { text: "Not the eye.", at: EYE.no },
    goesOn: { text: "PART 2 →", at: EYE.part2 },
  },
  EYE.seconds,
  (CARDS_GAP.from + CARDS_GAP.to) / 2 + CAPITALS_UP,
);

/** At the box, behind one of its slow blinks. */
const MOSSLOTH_BLINKS = 2.41;

export const THE_EYE: SceneScript = {
  name: "ep1-the-eye",
  seconds: EYE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: EYE.seesBox,
  lines: [],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "worried" },
      { from: EYE.looksDown, mood: "worried", gaze: "down-right" },
      { from: EYE.looksUp, mood: "worried" },
    ],
    // (Its eyes go up to it, right over its head, and no further: it doesn't
    // dare lift that.)
    pyranda: [
      { from: 0, mood: "worried" },
      { from: EYE.heard + 0.4, mood: "worried", gaze: "up", sudden: true },
    ],
    mossloth: [
      { from: 0, mood: "normal" },
      { from: MOSSLOTH_BLINKS, mood: "normal", gaze: "down" },
    ],
  },
  camera: [
    {
      ...{ at: 0, until: 0 },
      view: goingOnFrom(NINE.seconds, NINE_IT_IS.camera),
    },
    { at: EYE.backs, until: EYE.farBack, view: FAR },
    cut(EYE.seesBox[0], BOX_ALONE),
    {
      at: EYE.seesBox[0],
      until: EYE.seesBox[1],
      view: { ...BOX_ALONE, zoom: 7.7 },
      steady: true,
    },
    cut(EYE.seesBox[1], FAR),
  ],
  soundWords: CARDS.soundWords,
  sounds: [
    // (Cut off in a call when everything stops.)
    { kind: "lone-bird", at: 0, for: EYE.still },
    { kind: "ink", at: EYE.soaks },
    { kind: "eye-opens", at: EYE.opens, loud: 1.78 },
    { kind: "eye-string", at: EYE.opens },
    ...[0, 1, 4, 7].map((i) => ({
      kind: "arm-down" as const,
      at: EYE.arms[i],
      loud: i ? 0.7 : 1,
    })),
    { kind: "eye-opens", at: EYE.atBox - 0.25, loud: 0.6 },
    ...CARDS.sounds,
  ],
  outdoors: [{ from: 0, to: EYE.seconds }],
  music: [
    {
      ...{ from: 0, to: EYE.freeze, piece: "suspense", stops: true },
      // Just before it opens, and until it has seen where it is.
      holds: { from: EYE.opens - 0.6, to: EYE.opens + 0.5 },
      climbs: { from: EYE.atYou, to: EYE.freeze },
    },
    ...CARDS.music,
  ],
};
