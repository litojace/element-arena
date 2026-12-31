/**
 * The seven notes of the Octave, in the order they are played (docs/story/
 * finale.md, "T4"): whose note each is, and its spot on the ring round the
 * middle of the floor. DO comes round again at the top, an octave up: the
 * eighth, which First Tussle sounds.
 */
import type { RaidBossId } from "../raid-roster.js";

export const OCTAVE_RING = { x: 800, y: 450, radius: 230 } as const;

export interface OctaveNote {
  name: "DO" | "RE" | "MI" | "FA" | "SOL" | "LA" | "TI";
  keeper: RaidBossId;
}
export const OCTAVE_NOTES: readonly OctaveNote[] = [
  { name: "DO", keeper: "grumblecrag" },
  { name: "RE", keeper: "tidewyrm" },
  { name: "MI", keeper: "gloomshade" },
  { name: "FA", keeper: "somnara" },
  { name: "SOL", keeper: "prismatail" },
  { name: "LA", keeper: "emberwing" },
  { name: "TI", keeper: "storm-twins" },
];

/** Where a note's spot is: the first at the top, the rest clockwise. */
export function noteSpot(index: number) {
  const turn = (index / OCTAVE_NOTES.length) * Math.PI * 2;
  return {
    x: Math.round(OCTAVE_RING.x + Math.sin(turn) * OCTAVE_RING.radius),
    y: Math.round(OCTAVE_RING.y - Math.cos(turn) * OCTAVE_RING.radius),
  };
}
