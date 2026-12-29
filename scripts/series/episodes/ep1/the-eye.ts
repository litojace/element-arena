/** Episode 1, the end: everything stops, and something looks. */
import { endCards } from "../../engine/end-cards";
import type { SceneScript } from "../../engine/scene";
import { cut } from "../../engine/camera";
import { ALL_THREE } from "./nine";
import { BOX_ALONE } from "./the-road";

export const EYE = {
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
  /** Half open; then wide, once the arms are where they want to be. */
  opens: 4.9,
  arms: [5.8, 7.2, 7.32, 7.44, 7.56, 7.68, 7.8, 7.92],
  /** Where it looks, from when. */
  atBox: 8.9,
  /** Cuts: to what it sees there, and back to the very same picture. */
  seesBox: [9.2, 10],
  atMoss: 10,
  atYou: 11.1,
  freeze: 12,
  asks: 12.7,
  no: 14.7,
  part2: 16.5,
  seconds: 18.6,
} as const;
/** The three at the foot of the picture, the number to be read on a phone, and
 *  room above. */
const FAR = { x: 1515, y: 627, zoom: 1.74 } as const;

/** The words of the end, between what is up there and those three. */
const CARDS = endCards(
  {
    asks: { text: "Did you see it?", at: EYE.asks },
    no: { text: "Not the eye.", at: EYE.no },
    goesOn: { text: "PART 2 →", at: EYE.part2 },
  },
  EYE.seconds,
  690,
);

export const THE_EYE: SceneScript = {
  name: "ep1-the-eye",
  seconds: EYE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  cuts: EYE.seesBox,
  lines: [],
  screams: [],
  faces: {
    voltkit: [{ from: 0, mood: "worried" }],
    pyranda: [{ from: 0, mood: "worried" }],
    mossloth: [{ from: 0, mood: "normal" }],
  },
  camera: [
    { at: 0, until: 0, view: ALL_THREE },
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
