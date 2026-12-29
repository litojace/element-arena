// The Spire's own portrait frames (packages/shared/src/spire-items.ts), one
// file each; scripts/frame-art.mjs writes them beside the story's, by the same
// rules (story-frames/index.mjs says what an entry holds).
import { stairwellCrest, stairwellRing } from "./stairwell.mjs";

export const SPIRE_FRAMES = [
  {
    name: "spire-stairwell",
    ring: stairwellRing,
    crest: { draw: stairwellCrest, x: 97, top: -24, width: 44, height: 44 },
    glow: "#a98bf0aa",
    note: `Stairwell (the Spire, floor 10): the tower's stone stair up one side
   of a round wall, a violet lamp on a ledge. Rare: one stone, one lamp.`,
  },
];
