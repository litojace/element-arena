/**
 * The ringing notes after dark (docs/keeper-notes.md, "What you see"): the
 * night's tint would gray them, so each keeps its own color and throws a small
 * soft light of it on the stone round its foot. They come and go as the note
 * does, never a blink. Drawn from the notes as they were drawn this frame.
 *
 * Graphics Low has no light map and no glow: there the note's own colors are
 * laid over it once more before the tint (`nightLift`, notes-art.ts).
 */
import { keeperNote } from "../../../../../packages/shared/src/keeper-notes";
import { GFX } from "../../hub-art/gfx";
import { RIM_HEAD } from "./note-places";
import { noteGlow, type NoteMark } from "./notes-art";

/** How far round a note the night lifts (px): its ball and its flag. */
const LIT_ROUND = 40;
/** The light on the stone: its size (1: the glow's own 48 px), how flat it
 * lies there and how strong it is at most. */
const ON_STONE = { size: 0.66, flat: 0.6, alpha: 0.62 };

/** What keeps its color in the night's map. A note on the rim bobs, but its
 * light stands still: the map is painted again only when a light moves. */
export const nightLights = (marks: readonly NoteMark[]) =>
  marks.map(({ x, y, alpha, rim }) => ({
    x,
    y: rim ? rim.foot.y - RIM_HEAD - 4 : y - 4,
    r: LIT_ROUND,
    k: alpha,
  }));

/** Each rim note's light on the stone, over the night: `night` 0..1. */
export function drawNightShine(
  g: CanvasRenderingContext2D,
  marks: readonly NoteMark[],
  night: number,
) {
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const { id, alpha, rim } of marks) {
    const k = alpha * night * ON_STONE.alpha;
    if (!rim || k <= 0.005) continue;
    g.save();
    g.translate(rim.foot.x, rim.foot.y + 2);
    g.scale(1, ON_STONE.flat);
    GFX.blit(g, noteGlow(keeperNote(id).color), 0, 0, ON_STONE.size, false, k);
    g.restore();
  }
  g.restore();
}
