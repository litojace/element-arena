/**
 * Prism Promenade's residents (docs/story/chapter-5.md, "Who lives here"):
 * each is a pet's body in a look of the Shop's.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const PROMENADE_PEOPLE = {
  madameSunny: villager("Madame Sunny", "light", "pet-sproutling-sunflower"),
  waltz: villager("Waltz", "light", "pet-sproutling-rose"),
  gilt: villager("Gilt", "light", "pet-shellkin-fortress"),
  trinket: villager("Trinket", "light", "pet-shellkin-treasure"),
  // Lends out the sunglasses, at the stall under the west arch.
  flash: villager("Flash", "light", "pet-quillpup-party"),
} satisfies Record<string, Guest>;
