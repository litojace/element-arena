// The fights the redesign is judged in: who meets whom, on which court.
import type { CharacterId } from "@arena/shared";

export interface Fight {
  mode: "duel" | "teams";
  court: string;
  cast: CharacterId[];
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
export const nameOf = ({ mode, court }: Fight) => `${court}-${mode}`;
/** The two casts, by the name their pictures and numbers carry. */
export const VERSIONS = { today: null, new: "polished" } as const;
