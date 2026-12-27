/** Episode 1, the first two seconds: the box on the floor, and one knock. */
import type { SceneScript } from "../../engine/scene";

export const COLD = { knock: 0.75, seconds: 2.2 } as const;

export const COLD_OPEN: SceneScript = {
  name: "ep1-cold-open",
  seconds: COLD.seconds,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  camera: [
    { at: 0, until: 0, view: { x: 606, y: 500, zoom: 3.05 } },
    { at: 0, until: COLD.knock, view: { x: 606, y: 505, zoom: 3.2 } },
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
