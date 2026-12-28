// The two drawings of a champion a measure compares: version 1's, and the one
// the game draws.
import type { CharacterId } from "@arena/shared";
import { designInUse } from "../../apps/client/src/champion-redesign/in-use";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

/** A champion's drawings by name; null is version 1's. */
export const versionsOf = (id: CharacterId): [string, Redesign | null][] => {
  const design = designInUse(id);
  return [
    ["classic", null],
    ...(design ? [["2.0", design] as [string, Redesign]] : []),
  ];
};
