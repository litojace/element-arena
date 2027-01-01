/** The dumped fight each shot films (cast.ts writes them; chosen by eye from stills). */
import type { FightName } from "./plan";

export const PICKED: Record<FightName, string> = {
  hook: "hook-final",
  duel: "duel-final",
  raid: "raid-final",
  spire: "spire-final",
};
