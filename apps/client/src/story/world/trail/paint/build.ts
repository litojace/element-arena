/**
 * Paint every chapter's trail pictures (docs/story-trail.md, "Painted when
 * the game is built"). Run in a browser page by scripts/trail-paint, which
 * saves each as WebP into trail/painted/. Never loaded by the game: it
 * shows the pictures (trail-pictures.ts).
 */
import { STORY_CHAPTERS } from "../../../../../../../packages/shared/src/story/catalog";
import type { StoryChapter } from "../../../../../../../packages/shared/src/story/types";
import { paintPicture, webpOf } from "../../../comic/scenery/paint/build";
import {
  DEN_SCALE,
  type ScenePicture,
} from "../../../comic/scenery/paint/scene-picture";
import { SHOWN_H, trailFrame } from "./trail-frame";
import { FAR_W } from "./land";
import { landOf } from "./lands";
import { BEFORE } from "../trail-turns";

/** One chapter's pictures by name: its far layer and ground, and those it
 * shows until its place turns. */
export function chapterPictures(
  chapter: StoryChapter,
): Record<string, ScenePicture> {
  const out: Record<string, ScenePicture> = {};
  const frame = trailFrame(chapter);
  const { before, ...after } = landOf(chapter.id);
  for (const [layers, when] of [
    [after, ""],
    [before ?? {}, BEFORE],
  ] as const) {
    const { far, ground } = layers;
    if (far)
      out[`trail-${chapter.id}-far${when}`] = {
        w: FAR_W,
        h: SHOWN_H,
        opaque: true,
        scale: DEN_SCALE,
        paint: far,
      };
    if (ground)
      out[`trail-${chapter.id}-ground${when}`] = {
        w: frame.w,
        h: SHOWN_H,
        scale: DEN_SCALE,
        paint: (c) => ground(c, frame),
      };
  }
  return out;
}

/** Chapters whose land is modeled in Blender instead (scripts/trail-blender). */
export const MODELED: readonly string[] = [
  "c1",
  "c2",
  "c3",
  "c4",
  "c5",
  "c6",
  "c7",
  "finale",
];

/** Every trail picture painted here, by name. */
export const trailPictures = (): Record<string, ScenePicture> =>
  Object.assign(
    {},
    ...STORY_CHAPTERS.filter((c) => !MODELED.includes(c.id)).map(
      chapterPictures,
    ),
  );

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
