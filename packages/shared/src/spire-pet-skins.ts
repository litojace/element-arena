/**
 * The pet looks only the Spire gives: Tiny Climber (floor 20), one for each
 * species. Which are out, their names and their words come from
 * spire-items.ts; here is what each wears. pets.ts lists them with the rest.
 */
import type { PetColors, PetSkin, PetSpecies } from "./pets.js";
import { drawnSpireItems } from "./spire-items.js";

/** The Spire's violet stone, with its lamps' gold. */
const CLIMBER_COLORS: Record<PetSpecies, Omit<PetColors, "eye" | "cheek">> = {
  sproutling: {
    body: "#c4b0f4",
    belly: "#f8f2ff",
    accent: "#58a94f",
    trim: "#ffd65b",
  },
  quillpup: {
    body: "#cdbcf2",
    belly: "#fbf5ff",
    accent: "#6b52b0",
    trim: "#ffd65b",
  },
  shellkin: {
    body: "#d9c8f7",
    belly: "#fbf5ff",
    accent: "#8467cf",
    trim: "#ffd65b",
  },
};

/** Every one that is drawn, with the pets' usual `eye` and `cheek`. */
export const spirePetSkins = (
  face: Pick<PetColors, "eye" | "cheek">,
): PetSkin[] =>
  drawnSpireItems().flatMap((i) =>
    i.slot === "pet-look"
      ? [
          {
            id: i.id,
            species: i.species,
            name: i.name,
            rarity: i.rarity,
            description: i.description,
            colors: { ...CLIMBER_COLORS[i.species], ...face },
            accessory: "climbing-kit",
            effect: "stars",
            motion: "bob",
          },
        ]
      : [],
  );
