/**
 * The sheep of the premiere (story/premiere/film.ts): of the cast, though
 * none of them says a word. One has its chest to the left, one to the right:
 * `facing` is where it turns its head ("down": to us), and its body stays.
 *
 * It grazes in the pose `sit`, sings in `victory` and stands in any other.
 */
import type { Guest } from "./guest";

const sheep = (chest: "left" | "right"): Guest => ({
  name: "Baa",
  element: "earth",
  prepare: async (_seen, _rest, sharp) =>
    (await import("./sheep-rig")).prepareSheep(chest, sharp),
});

export const SHEEP = {
  "sheep-left": sheep("left"),
  "sheep-right": sheep("right"),
} satisfies Record<string, Guest>;
