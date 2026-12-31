/** Every floor game's own drawing, by what its snapshot tells. */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import { OCTAVE_SCREEN } from "../octave/octave-screen";
import type { FloorDrawing, FloorFrame } from "./floor-drawing";

function drawingOf(state: Snapshot): FloorDrawing | undefined {
  return state.story?.octave ? OCTAVE_SCREEN : undefined;
}
export const prepareFloor = (scene: Phaser.Scene, state: Snapshot) =>
  drawingOf(state)?.prepare(scene);
export const floorWaitsFor = (scene: Phaser.Scene, state: Snapshot) =>
  drawingOf(state)?.waitsFor(scene) ?? 0;
export const drawFloor = (frame: FloorFrame) =>
  drawingOf(frame.state)?.draw(frame);
