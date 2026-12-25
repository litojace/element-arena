// The tailored costumes being tried (apps/client/src/skins/tailored/) in place
// of the ones the game wears, when the page asks for a direction: `__tailored`
// set before it loads, or VITE_TAILORED for a whole server.
import {
  SKIN_STAGES,
  tailoredLooks,
} from "../../../scripts/costumes-2-0/looks";
import { useRedesignCrops } from "../../../apps/client/src/champion-redesign/registry";
import {
  previewTailored,
  type Direction,
} from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";

const { __tailored, __redesignCrops } = window as {
  __tailored?: Direction | null;
  __redesignCrops?: object;
};
const direction =
  __tailored ?? ((import.meta.env.VITE_TAILORED || null) as Direction | null);
if (direction)
  for (const { key, look } of tailoredLooks(SKIN_STAGES)) {
    previewTailored(look!.skin, direction);
    // Nothing is cut off where the page brings no measured crops.
    if (!__redesignCrops) {
      const all = Object.fromEntries(
        (
          [
            "tail",
            "wings",
            "legL",
            "legR",
            "body",
            "armL",
            "armR",
            "earFar",
            "head",
            "ears",
            "eyes",
            "scarf",
            "flame",
          ] as const
        ).map((part) => [part, [-40, -50, 280, 270] as const]),
      );
      useRedesignCrops(key, { down: all, left: all, right: all, up: all });
    }
  }
