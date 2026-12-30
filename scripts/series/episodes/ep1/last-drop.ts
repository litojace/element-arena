/** Episode 1, the rain is over: one last drop, and the first bird.
 *  (Asked for by the owner on 28 Dec.) */
import type { SceneScript } from "../../engine/scene";

export const DROP = {
  /** One bird is up before the others. */
  bird: 0.45,
  stretches: 1.1,
  letsGo: 1.35,
  lands: 1.7,
  /** The road's music: a bar that ends on its beat where they fall. */
  tune: 1.8,
  seconds: 2.6,
} as const;

export const LAST_DROP: SceneScript = {
  name: "ep1-last-drop",
  seconds: DROP.seconds,
  cast: [],
  lines: [],
  screams: [],
  camera: [],
  soundWords: [],
  sounds: [
    { kind: "drip", at: 0.12, loud: 0.45 },
    { kind: "first-bird", at: DROP.bird },
    { kind: "drip", at: 0.98, loud: 0.35 },
    { kind: "plink", at: DROP.lands },
    { kind: "birds", at: DROP.lands, for: DROP.seconds - DROP.lands },
  ],
  outdoors: [{ from: 0, to: DROP.seconds }],
  // The road's own piece: it starts just after the drop, and goes on over the cuts.
  music: [
    { from: DROP.tune, to: DROP.seconds, piece: "everyday-off", stops: true },
  ],
};
