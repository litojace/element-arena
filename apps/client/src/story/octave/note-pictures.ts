/**
 * The seven notes as pictures for a fight's floor: the Keepers' note, as the
 * Plaza draws it (plaza/notes/note-mark.ts), painted once behind the loading
 * screen into one texture, a frame a note.
 */
import type Phaser from "phaser";
import { addCanvasTexture } from "../../canvas-texture";
import { NOTE_IDS } from "../../../../../packages/shared/src/keeper-notes";
import { litNote, noteEdge } from "../../plaza/notes/note-mark";
import { paintParts } from "../../plaza/notes/picture-parts";
import { NOTE_TONES } from "./note-colours";

const KEY = "story-notes";
/** DO to TI, as the scale has them. */
const NOTES = NOTE_IDS.slice(0, NOTE_TONES.length);
/** Pixels for each of the mark's own units: sharp in the closest camera. */
const SHARP = 3;
/** A note's cell, round its head's middle (the mark's units). */
const CELL = { left: 16, up: 36, wide: 42, tall: 52 };

/** Paint them for this game; once is enough. */
export function prepareNotePictures({ textures }: Phaser.Scene) {
  if (textures.exists(KEY)) return;
  const canvas = document.createElement("canvas");
  const wide = CELL.wide * SHARP,
    tall = CELL.tall * SHARP;
  canvas.width = wide * NOTES.length;
  canvas.height = tall;
  const g = canvas.getContext("2d");
  if (!g)
    throw Error(
      `The Octave's notes: no 2D context for ${canvas.width}×${tall} px`,
    );
  NOTES.forEach((id, i) => {
    g.setTransform(
      SHARP,
      0,
      0,
      SHARP,
      i * wide + CELL.left * SHARP,
      CELL.up * SHARP,
    );
    // (Its cream edge: it reads on a floor of any color.)
    paintParts(g, [...noteEdge(), ...litNote(id)]);
  });
  const texture = addCanvasTexture(textures, KEY, canvas);
  NOTES.forEach((_, i) => texture?.add(i, 0, i * wide, 0, wide, tall));
}

/** Note `index`'s picture, placed by its head's middle, `size` px a unit. */
export function notePicture(scene: Phaser.Scene, index: number, size: number) {
  return scene.add
    .image(0, 0, KEY, index)
    .setOrigin(CELL.left / CELL.wide, CELL.up / CELL.tall)
    .setScale(size / SHARP);
}
