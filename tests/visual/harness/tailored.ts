// The drawing from before the tailored costumes (apps/client/src/skins/tailored/)
// when the page asks for it: `__tailored` set to "today" before it loads, or
// VITE_TAILORED=today for a whole server. Asked for "pick", it also shows the
// costumes that wait for a yes (waiting.ts); a page that asks for nothing is
// the game as it is.
import {
  SKIN_STAGES,
  looksOf,
  type Version,
} from "../../../scripts/costumes-2-0/looks";
import { useRedesignCrops } from "../../../apps/client/src/champion-redesign/registry";
import {
  previewUntailored,
  tailoredSkins,
} from "../../../apps/client/src/skins/tailored/preview";
import "../../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../../apps/client/src/skins/tailored/waiting";

const { __tailored, __redesignCrops } = window as {
  __tailored?: Version;
  __redesignCrops?: object;
};
const version: Version =
  __tailored ?? (import.meta.env.VITE_TAILORED || "pick");
if (__tailored) offerWaiting();
if (version === "today")
  for (const { key, look } of looksOf(tailoredSkins(), SKIN_STAGES)) {
    previewUntailored(look!.skin, true);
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
