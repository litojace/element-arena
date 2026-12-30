import {
  PET_CLASSIC_SKINS,
  PET_SPECIES_IDS,
  type PetSkin,
} from "../../../packages/shared/src/pets";
import {
  petLayers,
  petShadowShape,
  type PetView,
} from "../../../apps/client/src/pets/pet-art";
import {
  designOf,
  type PetCast,
} from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";

/** What each drawing is called on a sheet. */
const NAMES: Readonly<Record<PetCast, string>> = {
  classic: "Today",
  A: "A",
  B: "B",
  B1: "B1",
  B2: "B2",
};
/** The drawings beside each other: CASTS=classic,B,B1,B2 (today, A and B). */
export const CASTS = (process.env.CASTS ?? "classic,A,B")
  .split(",")
  .map((cast) => [cast as PetCast, NAMES[cast as PetCast]] as const);
export const CLASSICS = PET_SPECIES_IDS.map((s) => PET_CLASSIC_SKINS[s]);

let count = 0;
/** A pet's svg in one of the casts, with room round its box. */
export function drawn(
  skin: PetSkin,
  cast: PetCast,
  view: PetView,
  { box = "-7 0 120 102", shadow = true } = {},
) {
  usePetDesign(skin.species, designOf(skin.species, cast) ?? null);
  const { defs, layers } = petLayers(skin, `n${count++}`, view);
  const s = petShadowShape(skin, view);
  usePetDesign(skin.species, null);
  return (
    `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${defs}` +
    (shadow
      ? `<ellipse cx="${50 + s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="#0a0c1c" opacity=".28"/>`
      : "") +
    `${layers.map(([, svg]) => svg).join("")}</svg>`
  );
}
