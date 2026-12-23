// Every drawing of a champion under discussion: today's, the first sketch,
// and direction A, which is not registered in the game.
import type { CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { trialCast } from "../../apps/client/src/champion-redesign/plush/arm-trial";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

/** The trials of how four of them rest their arms. */
const ARMS = {
  "A, arms down": trialCast("down"),
  "A, arms down, one drawing": trialCast("down", true),
  "A, own arms": trialCast("own"),
};
/** A champion's drawings by name; null is today's. */
export const candidates = (id: CharacterId): [string, Redesign | null][] => {
  const sketch = REDESIGNS[id],
    polished = POLISHED[id];
  return [
    ["today", null],
    ...(sketch ? [["sketch", sketch] as [string, Redesign]] : []),
    ...(polished ? [["A", polished] as [string, Redesign]] : []),
    ...Object.entries(ARMS).flatMap(([name, cast]) =>
      cast[id] ? [[name, cast[id]] as [string, Redesign]] : [],
    ),
  ];
};
