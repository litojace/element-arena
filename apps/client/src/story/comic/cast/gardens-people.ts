/**
 * The people of Inkwell Gardens (chapter 3), in looks of the Shop's pets:
 * the night watch, the lamplighter, a kid who still glows a little, the
 * teahouse's keeper and its oldest regular.
 */
import type { Guest } from "./guest";
import { villager } from "./villagers";

export const GARDENS_PEOPLE = {
  ash: villager("Ash", "shadow", "pet-quillpup-ash"),
  /** The lantern on its back is out; `wickLit`: burning again. */
  wick: villager("Wick", "shadow", "pet-shellkin-lantern", [], {
    trim: "#4d5a70",
  }),
  wickLit: villager("Wick", "shadow", "pet-shellkin-lantern"),
  glim: villager("Glim", "shadow", "pet-sproutling-firefly"),
  matcha: villager("Matcha", "shadow", "pet-sproutling-tea"),
  oldPlum: villager("Old Plum", "shadow", "pet-shellkin-plum"),
} satisfies Record<string, Guest>;
