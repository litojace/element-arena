/**
 * Paint every chapter's trail pictures (docs/story-trail.md, "Painted when
 * the game is built"). Run in a browser page by scripts/trail-paint, which
 * saves each as WebP into trail/painted/. Never loaded by the game: it
 * shows the pictures (trail-pictures.ts).
 */
import { STORY_CHAPTERS } from "../../../../../../../packages/shared/src/story/catalog";
import { paintPicture, webpOf } from "../../../comic/scenery/paint/build";
import {
  DEN_SCALE,
  type ScenePicture,
} from "../../../comic/scenery/paint/scene-picture";
import { SHOWN_H, trailFrame } from "./trail-frame";
import { FAR_W } from "./land";
import { landOf } from "./lands";

/** Every trail picture by name: each chapter's far layer and ground. */
export function trailPictures(): Record<string, ScenePicture> {
  const out: Record<string, ScenePicture> = {};
  for (const chapter of STORY_CHAPTERS) {
    const frame = trailFrame(chapter);
    out[`trail-${chapter.id}-far`] = {
      w: FAR_W,
      h: SHOWN_H,
      opaque: true,
      scale: DEN_SCALE,
      paint: (c) => landOf(chapter.id).far(c),
    };
    out[`trail-${chapter.id}-ground`] = {
      w: frame.w,
      h: SHOWN_H,
      scale: DEN_SCALE,
      paint: (c) => landOf(chapter.id).ground(c, frame),
    };
  }
  return out;
}

/** Every picture by name, as base64 WebP. `only` limits it to some names. */
export function paintTrails(only?: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, picture] of Object.entries(trailPictures())) {
    if (only?.length && !only.includes(name)) continue;
    const canvas = paintPicture(name, picture);
    out[name] = webpOf(canvas);
    canvas.width = canvas.height = 0;
  }
  return out;
}
