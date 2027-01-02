/**
 * The Crystal Hollow, its court's violet stone and teal, violet and amber
 * crystals (scripts/comic-blender/hollow). Teal light lies on the wall behind
 * the Echoes: violet themselves, they need it to be seen.
 *
 * The cast stands at 15 to 17, a second row at 22, before the crystals.
 */
import type { Backdrop, Floor } from "./backdrop";

/** The cave's floor, the crystals along its wall. */
const FLOOR: Floor = {
  eye: 40,
  wall: 30,
  things: [
    { what: "the left crystals", from: 600, to: 878, foot: 23.5 },
    { what: "the small left crystals", from: 878, to: 1010, foot: 22.5 },
    { what: "the small right crystals", from: 2657, to: 2757, foot: 22.5 },
    { what: "the right crystals", from: 2757, to: 2970, foot: 23.8 },
    { what: "the far right crystals", from: 2970, to: 3192, foot: 22.5 },
  ],
};

export const HOLLOW_BACKDROPS = {
  hollow: {
    layers: {
      far: [{ picture: "hollow-far" }],
      mid: [
        { picture: "hollow-mid" },
        { picture: "hollow-glow", motion: "breathe" },
      ],
    },
    ground: "painted",
    floor: FLOOR,
    light: "dim",
  },
} satisfies Record<string, Backdrop>;
