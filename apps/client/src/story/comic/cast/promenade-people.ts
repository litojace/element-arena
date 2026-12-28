/**
 * Prism Promenade's residents (docs/story/chapter-5.md, "Who lives here"):
 * each is a pet's body in a look of the Shop's.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const PROMENADE_PEOPLE = {
  madameSunny: villager("Madame Sunny", "light", "pet-sproutling-sunflower"),
  waltz: villager("Waltz", "light", "pet-sproutling-rose"),
  gilt: {
    ...villager("Gilt", "light", "pet-shellkin-fortress"),
    // The castle on its shell, flag and all, is over a third of its height:
    // its face is lower in its picture than another shellkin's
    // (pet-face.ts).
    face: {
      front: { left: 0.25, right: 0.75, top: 0.67, bottom: 0.93 },
      side: { left: 0, right: 0.23, top: 0.46, bottom: 0.77 },
    },
  },
  trinket: villager("Trinket", "light", "pet-shellkin-treasure"),
  // Lends out the sunglasses, at the stall under the west arch.
  flash: villager("Flash", "light", "pet-quillpup-party"),
  // Guards the Atrium's doors, in a gold helm.
  sirGleam: villager("Sir Gleam", "light", "pet-quillpup-paladin"),
  // The crowd at the photo spot.
  honey: villager("Honey", "light", "pet-sproutling-honeybee"),
  basil: villager("Basil", "light", "pet-sproutling-tea"),
  posy: villager("Posy", "light", "pet-sproutling-festival"),
  pearl: villager("Pearl", "light", "pet-shellkin-pearl"),
} satisfies Record<string, Guest>;
