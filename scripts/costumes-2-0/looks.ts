// Skins as the rig's looks. A page reads this too, so nothing here asks for
// the environment (champions.ts does).
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../apps/client/src/animation/assets";
import type { RigLook } from "../../apps/client/src/animation/rig-drawings";

export const SKIN_STAGES = [1, 2, 3];
export const looksOf = (
  skins: readonly string[],
  stages: readonly number[],
): RigLook[] =>
  skins.flatMap((skin) => {
    const id = skin.slice(0, skin.indexOf("-")) as CharacterId;
    return stages.map((stage) => {
      const look = { skin, stage };
      return { key: id + skinSuffix(id, look), id, look };
    });
  });

/** What a picture or a page shows: the costumes of before, or what the game wears. */
export type Version = "today" | "pick";
