/** Episode 1, the first seconds: an ear on the lid, rule one, and a knock. */
import type { SceneScript } from "../../engine/scene";

export const COLD = {
  /** Its ears are up, a nod sets its goggles straight, its ear is down on the
   *  wood. */
  up: 0.05,
  goggles: [0.42, 0.95],
  ear: [0.95, 1.4],
  says: 1.1,
  /** One paw up by its mouth: hush. */
  hush: 2.05,
  knock: 3.8,
  seconds: 4.8,
} as const;

/** The box nearly fills the picture: its words and its number are whole. */
const CLOSE = { x: 611, y: 463, zoom: 4.8 };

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
      captionY: 300,
    },
  ],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      // An expert at work: narrow eyes, on what is under the lid.
      { from: COLD.ear[0], mood: "determined", gaze: "down" },
      { from: COLD.hush, mood: "determined" },
      { from: COLD.knock, mood: "surprised", sudden: true },
    ],
  },
  camera: [
    { at: 0, until: 0, view: CLOSE },
    { at: 0, until: COLD.knock, view: { ...CLOSE, zoom: 4.95 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: COLD.knock + 0.1,
      to: COLD.seconds,
      y: 1665,
      sound: { x: 540, size: 150, tilt: -0.06 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: COLD.seconds, loud: 0.8 },
    { kind: "box-knock", at: COLD.knock, loud: 1.3 },
    { kind: "jump", at: COLD.knock + 0.04 },
  ],
  music: [],
};
