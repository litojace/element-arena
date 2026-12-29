// The Spire's own portrait frames (packages/shared/src/spire-items.ts), one
// file each; scripts/frame-art.mjs writes them beside the story's, by the same
// rules (story-frames/index.mjs says what an entry holds).
import { stairwellCrest, stairwellRing } from "./stairwell.mjs";
import { topFloorCrest, topFloorRing } from "./top-floor.mjs";

export const SPIRE_FRAMES = [
  {
    name: "spire-stairwell",
    ring: stairwellRing,
    crest: { draw: stairwellCrest, x: 97, top: -24, width: 44, height: 44 },
    glow: "#a98bf0aa",
    note: `Stairwell (the Spire, floor 10): the tower's stone stair up one side
   of a round wall, a violet lamp on a ledge. Rare: one stone, one lamp.`,
  },
  {
    name: "spire-top-floor",
    ring: topFloorRing,
    crest: { draw: topFloorCrest, x: 50, top: -34, width: 54, height: 40 },
    glow: "#ffd98acc",
    note: `Top Floor (the Spire, floor 60): two flights of marble steps with gold
   rails, a wall of lit windows, the tower's top room under its violet dome.
   Legendary: the Stairwell's good end.`,
  },
];
