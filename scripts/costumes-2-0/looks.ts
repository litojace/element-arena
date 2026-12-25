// The three skins of the trial, as the rig's looks.
import type { CharacterId } from "@arena/shared";
import { skinSuffix } from "../../apps/client/src/animation/assets";
import type { RigLook } from "../../apps/client/src/animation/rig-drawings";
import type { Direction } from "../../apps/client/src/skins/tailored/preview";

export const TRIAL: CharacterId[] = ["voltkit", "tidefin", "glacelle"];
export const SKIN_STAGES = [1, 2, 3];
export const tailoredLooks = (stages: number[]): RigLook[] =>
  TRIAL.flatMap((id) =>
    stages.map((stage) => {
      const look = { skin: `${id}-hon-viet`, stage };
      return { key: id + skinSuffix(id, look), id, look };
    }),
  );

/** What a picture or a page is asked for: today's costumes, one direction, or the ones picked. */
export type Version = "today" | Direction | "pick";
/** The direction picked for each champion (the lead's, 25 Dec 2026; the owner can still change it). */
export const PICKED: Record<string, Direction> = {
  "voltkit-hon-viet": "a",
  "tidefin-hon-viet": "b",
  "glacelle-hon-viet": "a",
};
/** The direction of a skin in a version; null: the game's own drawing. */
export function directionOf(version: Version, skin: string): Direction | null {
  if (version === "today") return null;
  if (version !== "pick") return version;
  const picked = PICKED[skin];
  if (!picked) throw new Error(`looks.ts: nothing is picked for ${skin}`);
  return picked;
}
