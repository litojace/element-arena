// The three skins of the trial, as the rig's looks.
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../apps/client/src/animation/assets";
import type { RigLook } from "../../apps/client/src/animation/rig-drawings";

export const TRIAL: CharacterId[] = ["voltkit", "tidefin", "glacelle"];
export const SKIN_STAGES = [1, 2, 3];
export const tailoredLooks = (stages: number[]): RigLook[] =>
  TRIAL.flatMap((id) =>
    stages.map((stage) => {
      const look = { skin: `${id}-hon-viet`, stage };
      return { key: id + skinSuffix(id, look), id, look };
    }),
  );

/** What a picture or a page shows: the costumes of before, or what the game wears. */
export type Version = "today" | "pick";
