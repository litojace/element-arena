/**
 * The hall answers the song: each note, once it is held, wakes its part of
 * the root court in its colour (court/court-lights.ts), in the Octave and
 * in First Tussle after it, whose own note lights the whole hall.
 */
import type Phaser from "phaser";
import { ramp } from "../fawnfare/step-line";
import { lightCourt } from "../court/court-lights";
import { EIGHTH_COLOUR, NOTE_COLOURS } from "./note-colours";

/** How long a part takes to come alight (s): long after the note's own mark. */
const WAKES = 1.4;

/** Note `index` (0 is DO, 7 the eighth) held for `seconds`; undefined: not yet. */
export function lightHall(
  scene: Phaser.Scene,
  index: number,
  seconds: number | undefined,
) {
  const colour = NOTE_COLOURS[index] ?? EIGHTH_COLOUR;
  lightCourt(
    scene,
    index,
    colour,
    seconds === undefined ? 0 : ramp(seconds / WAKES),
  );
}
