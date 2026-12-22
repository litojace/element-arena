// The fights the redesign is judged in: who meets whom, on which court.
import type { CharacterId } from "@arena/shared";

export interface Fight {
  mode: "duel" | "teams";
  court: string;
  cast: CharacterId[];
  /** What the first of them, who wins, wears: a skin at its last stage. */
  skin?: string;
}
/** A pale court and a dark one. */
export const COURTS = {
  "frostbite-lake": "Frostbite Lake, a pale court",
  "lantern-yard": "Lantern Yard, a dark court",
} as const;
/** Colors close together in one fight, to see whether they get mixed up. */
const CASTS: Record<Fight["mode"], CharacterId[]> = {
  duel: ["pyranda", "cindrake"],
  teams: ["glacelle", "tidefin", "astrabun", "duskveil"],
};
export const FIGHTS: Fight[] = Object.keys(COURTS).flatMap((court) =>
  (["duel", "teams"] as const).map((mode) => ({
    mode,
    court,
    cast: CASTS[mode],
  })),
);
/**
 * A winner whose skin wears something on the arm: that arm keeps its resting
 * drawing when it is raised, so it is looked at apart. Its cost is not
 * measured: a skin's drawings have no close crops.
 */
export const SKINNED: Fight = {
  ...FIGHTS[0],
  skin: "pyranda-wa-no-kokoro",
};
export const nameOf = ({ mode, court, skin }: Fight) =>
  [court, mode, ...(skin ? ["skinned"] : [])].join("-");
/** The two casts, by the name their pictures and numbers carry. */
export const VERSIONS = { today: null, new: "polished" } as const;
