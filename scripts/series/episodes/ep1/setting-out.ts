/** Episode 1, the next morning: out of the door, and down a very long road.
 *  (Asked for by the owner on 27 Dec.) */
import type { SceneScript } from "../../engine/scene";

export const SETTING_OUT: SceneScript = {
  name: "ep1-setting-out",
  seconds: 2.2,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  faces: {
    voltkit: [{ from: 0, mood: "happy" }],
    pyranda: [{ from: 0, mood: "worried" }],
    mossloth: [{ from: 0, mood: "determined" }],
  },
  camera: [
    { at: 0, until: 0, view: { x: 540, y: 978, zoom: 1.05 } },
    { at: 0, until: 2.2, view: { x: 544, y: 960, zoom: 1.01 }, steady: true },
  ],
  soundWords: [],
  sounds: [
    { kind: "birds", at: 0, for: 2.2, loud: 0.8 },
    { kind: "steps", at: 0, for: 2.2, every: 0.28, loud: 0.45 },
  ],
  outdoors: [{ from: 0, to: 2.2 }],
  // The road's own piece: it goes on over the cut (on-the-road.ts).
  music: [{ from: 0, to: 2.2, piece: "off-we-go", stops: true }],
};
