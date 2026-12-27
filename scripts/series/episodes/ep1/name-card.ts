/** The series' name and the episode's number, stamped on dark wood. */
import type { SceneScript } from "../../engine/scene";

export const STAMPED = 0.12;
export const NAME_CARD: SceneScript = {
  name: "ep1-name-card",
  seconds: 1.4,
  cast: ["voltkit", "pyranda", "mossloth"],
  lines: [],
  screams: [],
  camera: [],
  soundWords: [],
  sounds: [{ kind: "stamp", at: STAMPED }],
  music: [],
};
