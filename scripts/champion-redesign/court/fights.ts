// The fights the redesign is judged in: who meets whom, on which court.
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../../apps/client/src/animation/assets";
import type { RigLook } from "../../../apps/client/src/animation/rig-drawings";

export interface Fight {
  mode: "duel" | "teams" | "ffa";
  court: string;
  cast: CharacterId[];
  /** What they wear, in the cast's order (the first wins), at its last stage. */
  skins?: { name: string; ids: string[] };
  /**
   * They stand in a row from here on, clear of the court's props and the
   * controls, and look at the player, to the left and away: no fight.
   */
  standing?: { x: number; y: number };
}
/** A pale court and a dark one. */
export const COURTS = {
  "frostbite-lake": "Frostbite Lake, a pale court",
  "lantern-yard": "Lantern Yard, a dark court",
} as const;
/** Colors close together in one fight, to see whether they get mixed up. */
const CASTS: Record<"duel" | "teams", CharacterId[]> = {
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
 * drawing when it is raised, so it is looked at apart.
 */
export const SKINNED: Fight = {
  ...FIGHTS[0],
  skins: { name: "skinned", ids: ["pyranda-wa-no-kokoro"] },
};
/** The same fights with everyone in Goldmend, the skin that draws the most. */
export const GOLDMEND: Fight[] = FIGHTS.map((fight) => ({
  ...fight,
  skins: { name: "goldmend", ids: fight.cast.map((id) => `${id}-goldmend`) },
}));
/**
 * The four of the arm trial (plush/arm-trial.ts) at rest, bare and dressed.
 * The player, who looks where the page's own input aims, stands apart.
 */
const ARM_CAST: CharacterId[] = [
  "sunbara",
  "voltkit",
  "cindrake",
  "terradon",
  "lumoth",
];
const ROW: Record<keyof typeof COURTS, NonNullable<Fight["standing"]>> = {
  "frostbite-lake": { x: 780, y: 800 },
  "lantern-yard": { x: 700, y: 560 },
};
export const ARM_TRIAL: Fight[] = Object.entries(ROW).flatMap(([court, row]) =>
  [undefined, "goldmend", "wa-no-kokoro"].map((name) => ({
    mode: "teams" as const,
    court,
    cast: ARM_CAST,
    standing: row,
    ...(name && {
      skins: { name, ids: ARM_CAST.map((id) => `${id}-${name}`) },
    }),
  })),
);
/** Six of the champions whose arms the trial changes, all in one fight. */
const SIX: CharacterId[] = [
  "voltkit",
  "cindrake",
  "terradon",
  "lumoth",
  "coilemur",
  "wombolder",
];
export const ARM_COST: Fight[] = [undefined, "goldmend"].map((name) => ({
  mode: "ffa" as const,
  court: "frostbite-lake",
  cast: SIX,
  ...(name && { skins: { name, ids: SIX.map((id) => `${id}-${name}`) } }),
}));
/** What each fighter of a fight wears. */
export const looksOf = ({ cast, skins }: Fight): RigLook[] =>
  cast.map((id, i) => {
    const skin = skins?.ids[i],
      look = skin ? { skin, stage: 3 } : null;
    return { key: id + skinSuffix(id, look), id, look };
  });
export const nameOf = ({ mode, court, skins }: Fight) =>
  [court, mode, ...(skins ? [skins.name] : [])].join("-");
/** The two casts, by the name their pictures and numbers carry. */
export const VERSIONS = { today: null, new: "polished" } as const;
