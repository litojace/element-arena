/**
 * A note held on the Octave's floor: its spot lit in its Keeper's colour
 * with a note head in it, in the Octave and in First Tussle after it.
 */
import { noteSpot } from "../../../../../packages/shared/src/story/octave";
import type { Fx } from "../../fx-engine";
import { NOTE_COLOURS } from "./note-colours";

/** The spot's radius (world px). */
export const HELD_NOTE = 44;
/** The floor's flattening, as a champion's ring has it (world-art.ts). */
const FLAT = 0.65;
/** Under a held note, so its colour reads on any floor. */
const BED = 0x1c1712;

/** Draw note `index` held, `light` 0 to 1. */
export function heldNote(fx: Fx, index: number, light: number) {
  if (light <= 0) return;
  const { x, y } = noteSpot(index),
    colour = NOTE_COLOURS[index],
    r = HELD_NOTE;
  const g = fx.floorSolid;
  // A dark bed first: DO's brown would be lost on a sandstone floor.
  g.fillStyle(BED, 0.42 * Math.min(1, light / 0.5)).fillEllipse(
    x,
    y,
    r * 2 + 6,
    r * 2 * FLAT + 6,
  );
  g.fillStyle(colour, 0.2 * light).fillEllipse(x, y, r * 2, r * 2 * FLAT);
  g.lineStyle(3, colour, 0.8 * light).strokeEllipse(x, y, r * 2, r * 2 * FLAT);
  g.fillStyle(colour, 0.85 * light).fillEllipse(x - 4, y + 7, 17, 12);
  g.lineStyle(3, colour, 0.85 * light).lineBetween(x + 3, y + 6, x + 3, y - 15);
}
