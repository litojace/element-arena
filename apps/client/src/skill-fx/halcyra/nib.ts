import { mixColour } from "../../animation/colour-cycle";
import { PLUME } from "../../fx-bits/feather";
import type { CrystalTones } from "../../ultimate-fx/crystal";

/** The feathers she loses, in turn. */
export const loose = (color: number) => [color, PLUME.sky, PLUME.rust] as const;

/** The crystal of her beak, in the tones the crystal shapes take. */
export const beakTones = (color: number): CrystalTones => ({
  ink: PLUME.ink,
  lit: PLUME.pale,
  mid: mixColour(PLUME.sky, PLUME.pale, 0.5),
  shade: mixColour(PLUME.sky, color, 0.45),
  core: 0xffffff,
});
