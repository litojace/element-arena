/**
 * Where a walker's name plate is in the Plaza: their name, and the title
 * over it. What drawBody last laid out is remembered on the figure (its
 * size); where it stands is read live from the figure, so nothing is
 * measured to ask.
 */
import { PLAZA_SPRITE_PX } from "./plaza-cosmetics";
import type { CoverRect } from "./plaza-hud-cover";
import type { Figure } from "./plaza-scene-types";

/** A title's middle over its name's line, and a name's own height (px). */
const TITLE_UP = 16,
  NAME_TALL = 13,
  /** Under the line: the tails of g and y. */
  TAIL = 4;

/** The line a name is written on. */
export const nameLine = (b: Pick<Figure, "y" | "z" | "raised">) =>
  b.y - b.z - (b.raised ?? 0) - PLAZA_SPRITE_PX * 0.92 - 6;
/** Where the middle of its title sits. */
export const titleLine = (b: Pick<Figure, "y" | "z" | "raised">) =>
  nameLine(b) - TITLE_UP;

/** Remember a plate's size: its name's width and the title shown, if any. */
export function layPlate(
  b: Figure,
  name: number,
  title: { w: number; h: number } | null,
) {
  b.plateHalf = Math.max(name, title?.w ?? 0) / 2;
  b.plateTall = title ? TITLE_UP + title.h / 2 : NAME_TALL;
}

/** Its box in the Plaza (px); none before it was first drawn. */
export function plateBox(b: Figure): CoverRect | undefined {
  if (b.plateHalf === undefined || b.plateTall === undefined) return;
  const line = nameLine(b);
  return {
    x0: b.x - b.plateHalf,
    x1: b.x + b.plateHalf,
    y0: line - b.plateTall,
    y1: line + TAIL,
  };
}
