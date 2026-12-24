/**
 * Coilworks' residents (docs/story/chapter-7.md, "Who lives here"): each is
 * a pet's body in a look of the Shop's.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const COILWORKS_RESIDENTS = {
  rinse: villager("Auntie Rinse", "water", "pet-shellkin-lagoon"),
  spike: villager("DJ Spike", "electric", "pet-quillpup-dj"),
  amp: villager("Amp", "electric", "pet-quillpup-rockstar"),
  // Nearly black on a storm's sky: the wire's sparks light its edge.
  ampere: villager(
    "Old Ampere",
    "water",
    "pet-shellkin-abyssal",
    [],
    undefined,
    "#9fd0ff",
  ),
  superpup: villager("Superpup", "electric", "pet-quillpup-super"),
} satisfies Record<string, Guest>;
