/** Episode 1, the next morning: out of the door, and down a very long road.
 *  (Asked for by the owner on 27 Dec.) */
import type { SceneScript } from "../../engine/scene";

/** The puddle's ring opens on it, before its own first second. */
export const OPENS = -0.6;
const SECONDS = 2.2;

export const SETTING_OUT: SceneScript = {
  name: "ep1-setting-out",
  seconds: SECONDS,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  faces: {
    voltkit: [{ from: OPENS, mood: "happy" }],
    pyranda: [{ from: OPENS, mood: "worried" }],
    mossloth: [{ from: OPENS, mood: "determined" }],
  },
  camera: [
    { at: OPENS, until: OPENS, view: { x: 540, y: 1234, zoom: 1.12 } },
    {
      at: OPENS,
      until: SECONDS,
      view: { x: 544, y: 1229, zoom: 1.08 },
      steady: true,
    },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: OPENS, for: SECONDS - OPENS, loud: 0.8 },
    // (Voltkit's feet, as its way lays them: check-step-sounds.mts.)
    {
      kind: "steps",
      at: 0.2,
      lands: [0, 0.1, 0.63, 0.7, 1.27, 1.3, 1.9],
      loud: 0.45,
    },
  ],
  outdoors: [{ from: OPENS, to: SECONDS }],
  // The road's own piece: it goes on over the cut (on-the-road.ts).
  music: [{ from: OPENS, to: SECONDS, piece: "everyday-off", stops: true }],
};
