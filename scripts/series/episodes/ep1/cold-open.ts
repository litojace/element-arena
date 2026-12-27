/** Episode 1, the first two seconds: the box on the floor, and one knock. */
import type { SceneScript } from "../../engine/scene";

export const COLD = { knock: 0.75, seconds: 2.2 } as const;

export const COLD_OPEN: SceneScript = {
  name: "ep1-cold-open",
  seconds: COLD.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  // The one on the left has seen everything, and is not surprised.
  faces: {
    voltkit: [
      { from: 0, mood: "listening" },
      { from: COLD.knock + 0.05, mood: "surprised" },
    ],
    pyranda: [
      { from: 0, mood: "worried" },
      { from: COLD.knock + 0.08, mood: "surprised" },
    ],
  },
  camera: [
    { at: 0, until: 0, view: { x: 618, y: 490, zoom: 2.72 } },
    { at: 0, until: COLD.knock, view: { x: 618, y: 494, zoom: 2.8 } },
  ],
  soundWords: [
    {
      text: "KNOCK",
      from: COLD.knock,
      to: COLD.seconds,
      y: 560,
      sound: { x: 560, size: 168, tilt: -0.06 },
    },
  ],
  sounds: [
    { kind: "rain", at: 0, for: COLD.seconds, loud: 0.6 },
    { kind: "box-knock", at: COLD.knock, loud: 1.3 },
  ],
  music: [],
};
