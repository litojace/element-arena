/**
 * Dozy Heights' residents (docs/story/chapter-4.md, "Who lives here"): each
 * is a pet's body in a look of the Shop's.
 */
import type { Carried } from "./carried";
import type { Guest } from "./guest";
import { villager } from "./villagers";

/** Dew's, hanging by its grip from a raised leaf, clear of the grass; the
 *  grip's end shows over the leaf that holds it. */
const HAND_BELL: Carried = {
  picture: "heights-hand-bell",
  on: "armL",
  held: { x: 0, y: 0, r: 0.95 },
  gripped: true,
  turn: -0.95,
  at: { front: { x: 13.4, y: 60.8, w: 21 } },
};

export const HEIGHTS_RESIDENTS = {
  skye: villager("Skye", "psychic", "pet-quillpup-pilot"),
  nebula: villager("Professor Nebula", "psychic", "pet-shellkin-nebula"),
  lavender: villager("Lavender", "psychic", "pet-sproutling-lavender"),
  lotus: villager("Lotus", "psychic", "pet-sproutling-lotus"),
  dew: villager("Dew", "psychic", "pet-sproutling-dew"),
  dewWithBell: villager("Dew", "psychic", "pet-sproutling-dew", [HAND_BELL]),
  zest: villager("Zest", "psychic", "pet-sproutling-lemon"),
  // The small one asleep on the airship's crate, who hums (panel 1).
  sleeper: villager("Sproutling", "psychic", "pet-sproutling-classic"),
} satisfies Record<string, Guest>;
