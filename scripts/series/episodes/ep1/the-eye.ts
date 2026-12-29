/** Episode 1, the end: everything stops, and something looks. */
import type { SceneScript } from "../../engine/scene";
import { ALL_THREE } from "./nine";

export const EYE = {
  backs: 0.2,
  farBack: 5.4,
  /** Not a bird, not a leaf. */
  still: 4.6,
  soaks: 5.9,
  /** Half open; then wide, once the arms are where they want to be. */
  opens: 6.9,
  arms: [7.8, 9.2, 9.32, 9.44, 9.56, 9.68, 9.8, 9.92],
  /** Where it looks, from when. */
  atBox: 10.9,
  atMoss: 12,
  atYou: 13.1,
  freeze: 14,
  asks: 14.3,
  no: 16.3,
  part2: 18.1,
  seconds: 20.2,
} as const;
/** The three at the foot of the picture, the number to be read on a phone, and
 *  room above. */
const FAR = { x: 1490, y: 436, zoom: 2.18 } as const;

/** The words of the end, one at a time in one place. */
const word = (text: string, from: number, to: number) => ({
  text,
  from,
  to,
  y: 900,
  sound: { x: 540, size: 112, tilt: 0 },
});

export const THE_EYE: SceneScript = {
  name: "ep1-the-eye",
  seconds: EYE.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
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
  ],
  soundWords: [
    word("Did you see it?", EYE.asks, EYE.no - 0.1),
    word("Not the eye.", EYE.no, EYE.part2 - 0.1),
    { ...word("PART 2 →", EYE.part2, EYE.seconds), stays: true },
  ],
  sounds: [
    { kind: "birds", at: 0, for: EYE.still },
    // Hardly there; so that when everything stops, it is heard to.
    {
      kind: "still-air",
      at: EYE.still - 0.3,
      for: EYE.freeze - EYE.still + 0.3,
    },
    { kind: "far-breath", at: EYE.still + 0.5, for: 3.7 },
    { kind: "ink", at: EYE.soaks },
    { kind: "eye-opens", at: EYE.opens },
    ...[0, 1, 4, 7].map((i) => ({
      kind: "arm-down" as const,
      at: EYE.arms[i],
      loud: i ? 0.7 : 1,
    })),
    { kind: "eye-opens", at: EYE.atBox - 0.25, loud: 0.6 },
  ],
  outdoors: [{ from: 0, to: EYE.seconds }],
  music: [{ from: EYE.asks + 1.2, to: EYE.seconds, piece: "tune-asks" }],
};
