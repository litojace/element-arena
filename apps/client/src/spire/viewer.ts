/**
 * What your account knows of the Spire that a room doesn't: handed to a
 * climb's screens (raid-ui.ts), read live at every drawing.
 */
import type { PetSpecies } from "../../../../packages/shared/src/pets";
import type { SpireWeeklyProgress } from "../../../../packages/shared/src/spire-weekly";

export interface SpireViewer {
  /** Your highest floor; unknown until the account's record is read. */
  highest?: number;
  weekly?: SpireWeeklyProgress;
  /** Your avatar (avatars.ts); none chosen: the default. */
  avatar?: string | null;
  /** Pets you have woken, the one that follows you first. */
  pets?: readonly PetSpecies[];
}
