/**
 * The people of Hearthhollow (chapter 6, "Who lives here" in its document
 * on claude/story-design), in looks of the Shop's pets: the soup kitchen's
 * cook, a would-be dragon, the village's eldest, the smith, a festival kid
 * and the courier.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const HEARTHHOLLOW_PEOPLE = {
  ladle: villager("Auntie Ladle", "fire", "pet-shellkin-classic"),
  puff: villager("Puff", "fire", "pet-quillpup-dragonling"),
  maple: villager("Granny Maple", "fire", "pet-sproutling-maple"),
  bellows: villager("Old Bellows", "fire", "pet-quillpup-inferno"),
  petal: villager("Petal", "fire", "pet-sproutling-festival"),
  zip: villager("Zip", "fire", "pet-quillpup-rocket"),
} satisfies Record<string, Guest>;
