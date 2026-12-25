// Another drawing of the tailored costumes (apps/client/src/skins/tailored/)
// than the one the game wears, when the page asks for one: `__tailored` set
// before it loads, or VITE_TAILORED for a whole server.
import {
  askedFor,
  SKIN_STAGES,
  tailoredLooks,
  type Version,
} from "../../../scripts/costumes-2-0/looks";
import { useRedesignCrops } from "../../../apps/client/src/champion-redesign/registry";
import { previewTailored } from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";

const { __tailored, __redesignCrops } = window as {
  __tailored?: Version;
  __redesignCrops?: object;
};
const version: Version =
  __tailored ?? (import.meta.env.VITE_TAILORED || "pick");
if (version !== "pick")
  for (const { key, look } of tailoredLooks(SKIN_STAGES)) {
    previewTailored(look!.skin, askedFor(version));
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
