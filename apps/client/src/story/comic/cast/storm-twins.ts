/** The Storm Twins, chapter 7's Keepers: the raid's own Fizz and Crackle. */
import type { Guest } from "./guest";

export const STORM_TWINS = {
  fizz: {
    name: "Fizz",
    element: "electric",
    prepare: async () => (await import("./storm-twins-rig")).prepareTwin(0),
  },
  crackle: {
    name: "Crackle",
    element: "water",
    prepare: async () => (await import("./storm-twins-rig")).prepareTwin(1),
  },
} satisfies Record<string, Guest>;
