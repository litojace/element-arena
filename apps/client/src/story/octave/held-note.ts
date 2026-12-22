/**
 * A note held on the Octave's floor: its spot lit in its Keeper's colour
 * with the note standing in it, in the Octave and in First Tussle after it.
 */
import { inkedRing } from "../floor/inked-ring";
import type Phaser from "phaser";
import { noteSpot } from "../../../../../packages/shared/src/story/octave";
import type { Fx } from "../../fx-engine";
import { NOTE_COLOURS } from "./note-colours";
import { notePicture } from "./note-pictures";

/** The spot's radius (world px). */
export const HELD_NOTE = 44;
/** The floor's flattening, as a champion's ring has it (world-art.ts). */
const FLAT = 0.65;
/** Under a held note, so its colour reads on any floor. */
const BED = 0x1c1712;
/** The note: its size, and its head's middle from the spot's. */
const MARK = { size: 0.92, x: -4, y: 11 };

/** The pictures standing in a scene, made as each is first held. */
const standing = new WeakMap<
  Phaser.Scene,
  Map<number, Phaser.GameObjects.Image>
>();
function markOf(scene: Phaser.Scene, index: number, depth: number) {
  let marks = standing.get(scene);
  if (!marks) {
    standing.set(scene, (marks = new Map()));
    // The scene destroys its pictures as it stops.
    scene.events.once("shutdown", () => standing.delete(scene));
  }
  let mark = marks.get(index);
  if (!mark) {
    const { x, y } = noteSpot(index);
    mark = notePicture(scene, index, MARK.size)
      .setPosition(x + MARK.x, y + MARK.y)
      .setDepth(depth);
    marks.set(index, mark);
  }
  return mark;
}

/** Draw note `index` held, `light` 0 (not there) to 1. */
export function heldNote(fx: Fx, index: number, light: number) {
  const g = fx.floorSolid;
  if (light <= 0) {
    standing.get(g.scene)?.get(index)?.setVisible(false);
    return;
  }
  const { x, y } = noteSpot(index),
    colour = NOTE_COLOURS[index],
    r = HELD_NOTE;
  // A dark bed first: DO's brown would be lost on a sandstone floor.
  g.fillStyle(BED, 0.42 * Math.min(1, light / 0.5)).fillEllipse(
    x,
    y,
    r * 2 + 6,
    r * 2 * FLAT + 6,
  );
  g.fillStyle(colour, 0.2 * light).fillEllipse(x, y, r * 2, r * 2 * FLAT);
  inkedRing(g, {
    x,
    y,
    radius: r,
    flat: FLAT,
    colour,
    width: 3,
    alpha: 0.8 * light,
  });
  // Just over the floor's marks: whoever walks across it hides it.
  markOf(g.scene, index, g.depth + 0.001)
    .setVisible(true)
    .setAlpha(light);
}
