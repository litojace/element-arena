/**
 * The people of Inkwell Gardens (chapter 3), in looks of the Shop's pets:
 * the night watch, the lamplighter, a kid who still glows a little, the
 * teahouse's keeper and its oldest regular.
 */
import type { Carried } from "./carried";
import type { Guest } from "./guest";
import { villager } from "./villagers";

/** On its belly, under its chin, where a gardener keeps them. */
const SHEARS: Carried = {
  picture: "gardens-shears",
  at: { front: { x: 40, y: 73.5, w: 20 } },
};
/** What the hedges have left in its quills today. */
const LEAVES: Carried = {
  picture: "gardens-quill-leaves",
  at: { front: { x: 14, y: 8, w: 72 }, side: { x: 26, y: 8, w: 66 } },
};

export const GARDENS_PEOPLE = {
  ash: villager("Ash", "shadow", "pet-quillpup-ash"),
  /** The lantern on its back is out; `wickLit`: burning again. */
  wick: villager("Wick", "shadow", "pet-shellkin-lantern", [], {
    trim: "#4d5a70",
  }),
  wickLit: villager("Wick", "shadow", "pet-shellkin-lantern"),
  /** A gardener. Not the gardener. */
  bramble: villager("Bramble", "nature", "pet-quillpup-blueberry", [
    SHEARS,
    LEAVES,
  ]),
  glim: villager("Glim", "shadow", "pet-sproutling-firefly"),
  matcha: villager("Matcha", "shadow", "pet-sproutling-tea"),
  oldPlum: villager("Old Plum", "shadow", "pet-shellkin-plum"),
} satisfies Record<string, Guest>;
