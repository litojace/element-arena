/**
 * One of a story court's painted pictures as a texture of several frames:
 * made behind the loading screen from its loaded picture, dropped with the
 * court.
 */
import type Phaser from "phaser";
import type { Rect } from "@arena/shared";
import { addCanvasTexture } from "../../canvas-texture";
import { drawCourtPicture } from "./court-pictures";

export interface SheetOf {
  /** The picture's name (story/comic/scenery/painted/). */
  picture: string;
  /** Its size and its frames, in its own units. */
  size: { w: number; h: number };
  frames: Readonly<Record<string, Rect>>;
  /** Texture pixels per unit. */
  density: number;
}

export function prepareSheet(
  scene: Phaser.Scene,
  key: string,
  { picture, size, frames, density }: SheetOf,
) {
  if (scene.textures.exists(key)) return;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(size.w * density);
  canvas.height = Math.ceil(size.h * density);
  const c = canvas.getContext("2d");
  if (c) {
    c.scale(density, density);
    drawCourtPicture(c, picture, { x: 0, y: 0, ...size });
  }
  const texture = addCanvasTexture(scene.textures, key, canvas);
  for (const [name, { x, y, w, h }] of Object.entries(frames))
    texture?.add(name, 0, x * density, y * density, w * density, h * density);
}

/** Nothing shows it any more: its canvas's memory back now. */
export function dropSheet(scene: Phaser.Scene, key: string) {
  if (!scene.textures.exists(key)) return;
  const source = scene.textures.get(key).getSourceImage();
  scene.textures.remove(key);
  if (source instanceof HTMLCanvasElement) source.width = source.height = 0;
}
