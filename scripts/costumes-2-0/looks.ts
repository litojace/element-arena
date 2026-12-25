// The skins the pictures show, as the rig's looks: the trial's three, or
// CHAMPIONS=<id,…>.
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../apps/client/src/animation/assets";
import type { RigLook } from "../../apps/client/src/animation/rig-drawings";

export const COSTUMED = (
  process.env.CHAMPIONS ?? "voltkit,tidefin,glacelle"
).split(",") as CharacterId[];
export const SKIN_STAGES = [1, 2, 3];
export const tailoredLooks = (stages: number[]): RigLook[] =>
  COSTUMED.flatMap((id) =>
    stages.map((stage) => {
      const look = { skin: `${id}-hon-viet`, stage };
      return { key: id + skinSuffix(id, look), id, look };
    }),
  );

/** What a picture or a page shows: the costumes of before, or what the game wears. */
export type Version = "today" | "pick";
