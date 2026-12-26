// The skins drawn as tailored costumes, as the rig's looks.
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../apps/client/src/animation/assets";
import type { RigLook } from "../../apps/client/src/animation/rig-drawings";

/** The three champions of the first trial, in their Hồn Việt. */
export const TRIAL: CharacterId[] = ["voltkit", "tidefin", "glacelle"];
/** The groups a game picture can be asked for, `GROUP=<name>`. */
export const GROUPS = {
  "hon-viet": TRIAL.map((id) => `${id}-hon-viet`),
  mythicals: [
    "voltkit-stormcrown",
    "cindrake-sunforged",
    "voltkit-goldmend",
    "mystowl-goldmend",
  ],
  // Three a group: with the player's own, a court's row holds them all.
  "void-knights-1": ["mystowl-oracle", "tidefin-moontide", "glacelle-polaris"],
  "goldmend-1": ["cindrake-goldmend", "tidefin-goldmend", "glacelle-goldmend"],
  "void-knights-2": [
    "auralynx-celestial-sage",
    "lumoth-starweaver",
    "terradon-world-shell",
    "duskveil-eclipse",
  ],
  "goldmend-2": [
    "auralynx-goldmend",
    "lumoth-goldmend",
    "terradon-goldmend",
    "duskveil-goldmend",
  ],
} as const satisfies Record<string, readonly string[]>;
export type Group = keyof typeof GROUPS;
export const championOf = (skin: string) =>
  skin.slice(0, skin.indexOf("-")) as CharacterId;

export const SKIN_STAGES = [1, 2, 3];
export const tailoredLooks = (
  stages: number[],
  skins: readonly string[] = Object.values(GROUPS).flat(),
): RigLook[] =>
  skins.flatMap((skin) => {
    const id = championOf(skin);
    return stages.map((stage) => {
      const look = { skin, stage };
      return { key: id + skinSuffix(id, look), id, look };
    });
  });

/** What a picture or a page shows: the costumes of before, or what the game wears. */
export type Version = "today" | "pick";
