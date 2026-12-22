/**
 * Inkpurr, chapter 3's Keeper, and its copies: the raid boss's own art and
 * rig. The real one is the one with a shadow, once somebody brings a light
 * (its `light`: how strongly the shadow falls); a copy never has one.
 */
import type { Guest } from "./guest";

/** Its tail carries a moon higher than a champion's head. */
const TOP = 170;

const body = {
  element: "shadow",
  girth: 1.2,
  room: { top: TOP },
} satisfies Partial<Guest>;

export const INKPURR_GUESTS = {
  inkpurr: {
    ...body,
    name: "Inkpurr",
    keeper: true,
    // Its shadow, cast from a lantern at its side.
    room: { top: TOP, right: 230, bottom: 130 },
    prepare: async () => (await import("./inkpurr-rig")).prepareInkpurr(),
  },
  inkpurrCopy: {
    ...body,
    name: { line: "story.ch3.copy" },
    prepare: async () =>
      (await import("./inkpurr-rig")).prepareInkpurr({ copy: true }),
  },
} satisfies Record<string, Guest>;
