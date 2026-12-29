/** Episode 1, the first seconds: an ear on the lid, rule one, and a knock. */
import type { SceneScript } from "../../engine/scene";

export const COLD = {
  /** Its ear is down on the wood from the first frame, and it speaks at
   *  once. */
  says: 0.1,
  /** One paw up by its mouth: hush. */
  hush: 1.05,
  knock: 2.8,
  seconds: 3.8,
} as const;

/** All of it over the box, the words on the box and its number whole. */
const CLOSE = { x: 611, y: 498, zoom: 4.05 };

export const COLD_OPEN: SceneScript = {
  name: "ep1-cold-open",
  seconds: COLD.seconds,
  cast: ["voltkit"],
  lines: [
    {
      id: "rule-one",
      who: "voltkit",
      text: "Rule one. Never open the—",
      at: COLD.says,
      until: COLD.knock - 0.02,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      // An expert at work: narrow eyes, on what is under the lid.
      { from: 0, mood: "determined", gaze: "down" },
      { from: COLD.hush, mood: "determined" },
      { from: COLD.knock, mood: "surprised", sudden: true },
    ],
  },
  camera: [
    { at: 0, until: 0, view: CLOSE },
    { at: 0, until: COLD.knock, view: { ...CLOSE, zoom: 4.16 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: COLD.knock + 0.1,
      to: COLD.seconds,
      // Where he was.
      y: 800,
      sound: { x: 670, size: 150, tilt: -0.06 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: COLD.seconds, loud: 0.8 },
    { kind: "box-knock", at: COLD.knock, loud: 1.3 },
    { kind: "jump", at: COLD.knock + 0.04 },
  ],
  music: [],
};
