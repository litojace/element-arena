/** Which night comes next, on black: only the rain outside, coming up. */
import type { SceneScript } from "../../engine/scene";

const SECONDS = 2;
export const EARLIER = {
  text: "Earlier that night",
  from: 0.05,
  to: SECONDS,
} as const;
export const TIME_CARD: SceneScript = {
  name: "ep1-time-card",
  seconds: SECONDS,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  camera: [],
  soundWords: [],
  sounds: [{ kind: "rain", at: 0, for: SECONDS, risesFor: SECONDS }],
  music: [],
};
