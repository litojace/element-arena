/**
 * Dozy Heights' residents (docs/story/chapter-4.md, "Who lives here"): each
 * is a pet's body in a look of the Shop's.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const HEIGHTS_RESIDENTS = {
  skye: villager("Skye", "psychic", "pet-quillpup-pilot"),
  nebula: villager("Professor Nebula", "psychic", "pet-shellkin-nebula"),
  lavender: villager("Lavender", "psychic", "pet-sproutling-lavender"),
  lotus: villager("Lotus", "psychic", "pet-sproutling-lotus"),
  dew: villager("Dew", "psychic", "pet-sproutling-dew"),
  zest: villager("Zest", "psychic", "pet-sproutling-lemon"),
  // The small one asleep on the airship's crate, who hums (panel 1).
  sleeper: villager("Sproutling", "psychic", "pet-sproutling-classic"),
} satisfies Record<string, Guest>;
