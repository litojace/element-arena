/**
 * The seven notes as pictures for a fight's floor: the Keepers' note, as the
 * Plaza draws it (plaza/notes/note-mark.ts), painted once behind the loading
 * screen into one texture, a frame a note.
 */
import type Phaser from "phaser";
import { addCanvasTexture } from "../../canvas-texture";
import { NOTE_MARK, NOTE_PEN, enamel } from "../../plaza/notes/note-mark";
import { NOTE_TONES } from "./note-colours";

const KEY = "story-notes";
/** Pixels for each of the mark's own units: sharp in the closest camera. */
const SHARP = 3;
/** A note's cell, round its head's middle (the mark's units). */
const CELL = { left: 15, up: 46, wide: 42, tall: 60 };
/** The mark's cream edge: it reads on a floor of any colour. */
const EDGE = { colour: "#fff6e0", width: 4.4 };

type Paint = CanvasRenderingContext2D;

function paintNote(g: Paint, tone: string) {
  const { head, stem, shine, light } = NOTE_MARK;
  const [headPath, stemPath] = [new Path2D(head), new Path2D(stem)];
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = EDGE.colour;
  g.lineWidth = EDGE.width;
  g.stroke(stemPath);
  g.stroke(headPath);
  g.fillStyle = NOTE_PEN;
  g.fill(stemPath);
  const body = g.createLinearGradient(light.x, light.y, light.toX, light.toY);
  for (const [at, colour] of enamel(tone)) body.addColorStop(at, colour);
  g.fillStyle = body;
  g.fill(headPath);
  g.strokeStyle = NOTE_PEN;
  g.lineWidth = NOTE_MARK.edge;
  g.stroke(headPath);
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.lineWidth = NOTE_MARK.shineWidth;
  g.stroke(new Path2D(shine));
}

/** Paint them for this game; once is enough. */
export function prepareNotePictures({ textures }: Phaser.Scene) {
  if (textures.exists(KEY)) return;
  const canvas = document.createElement("canvas");
  const wide = CELL.wide * SHARP,
    tall = CELL.tall * SHARP;
  canvas.width = wide * NOTE_TONES.length;
  canvas.height = tall;
  const g = canvas.getContext("2d");
  if (!g)
    throw Error(
      `The Octave's notes: no 2D context for ${canvas.width}×${tall} px`,
    );
  NOTE_TONES.forEach((tone, i) => {
    g.setTransform(
      SHARP,
      0,
      0,
      SHARP,
      i * wide + CELL.left * SHARP,
      CELL.up * SHARP,
    );
    paintNote(g, tone);
  });
  const texture = addCanvasTexture(textures, KEY, canvas);
  NOTE_TONES.forEach((_, i) => texture?.add(i, 0, i * wide, 0, wide, tall));
}

/** Note `index`'s picture, placed by its head's middle, `size` px a unit. */
export function notePicture(scene: Phaser.Scene, index: number, size: number) {
  return scene.add
    .image(0, 0, KEY, index)
    .setOrigin(CELL.left / CELL.wide, CELL.up / CELL.tall)
    .setScale(size / SHARP);
}
