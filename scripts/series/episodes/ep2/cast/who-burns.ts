/** Which flames each champion bears, and when it has them in the picture. */
import type { CharacterId } from "@arena/shared";

export type Fire = "crest" | "tail";
const FIRES: Partial<Record<CharacterId, readonly Fire[]>> = {
  cindrake: ["crest", "tail"],
  pyranda: ["tail"],
};
export const firesOf = (id: CharacterId): readonly Fire[] => FIRES[id] ?? [];
/** One of whom only some parts are in the picture, and not its tail: nothing
 *  of it burns there. */
export const inPartsAlone = (it: { only?: unknown; tail?: unknown }) =>
  !!it.only && !it.tail;
