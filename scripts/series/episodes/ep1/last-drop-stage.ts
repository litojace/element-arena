/** The last drop of the night: nobody is in it. */
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm } from "../../engine/stage";
import { openMorningDrop } from "../../places/morning-drop";
import { DROP } from "./last-drop";

export const lastDropFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open({ c }) {
    return {
      poseAt(t, id) {
        throw new Error(`${script.name}: ${id} is not in it, at ${t}`);
      },
      castAt: () => [],
      draw: await openMorningDrop(c, DROP),
    };
  },
});
