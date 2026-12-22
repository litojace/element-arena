/**
 * Names under a floor game's bare words. Its notes and line stand on nothing
 * (story-notes.css), so a fighter's name sliding under them made both
 * unreadable: the name fades as it nears them. Measured when the words change
 * size, never in a frame.
 */
import type { Snapshot } from "@arena/shared";
import { eighthButton } from "./floor-rules";

/** A box over the arena, in its own CSS px. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** A name is gone where it meets the words, whole this far under them (px). */
const FADES = 14;

let words: Box | undefined;

/** How much of a name shows, `plate` and the words' boxes given: 0 to 1. */
export function shownUnder(plate: Box, over: Box | undefined) {
  if (!over || plate.right <= over.left || plate.left >= over.right) return 1;
  return Math.max(0, Math.min(1, (plate.top - over.bottom) / FADES));
}

/**
 * How much of a fighter's name shows in this room: its plate, `size` big,
 * stands on `bottom`, centred on `x`.
 */
export const floorPlate = (
  state: Snapshot,
  x: number,
  bottom: number,
  size: { w: number; h: number },
) =>
  eighthButton(state)
    ? shownUnder(
        {
          left: x - size.w / 2,
          right: x + size.w / 2,
          top: bottom - size.h,
          bottom,
        },
        words,
      )
    : 1;

/** Keep where `hud`'s words lie over the `arena`, from now on. */
export function watchFloorWords(hud: HTMLElement, arena: HTMLElement) {
  const line = hud.querySelector<HTMLElement>("[data-line]")!;
  const row = hud.querySelector<HTMLElement>("[data-notes]")!;
  const measure = () => {
    const from = arena.getBoundingClientRect();
    const boxes = [row, line].map((node) => node.getBoundingClientRect());
    words = {
      left: Math.min(...boxes.map((b) => b.left)) - from.left,
      right: Math.max(...boxes.map((b) => b.right)) - from.left,
      top: Math.min(...boxes.map((b) => b.top)) - from.top,
      bottom: Math.max(...boxes.map((b) => b.bottom)) - from.top,
    };
  };
  const sizes = new ResizeObserver(measure);
  for (const node of [arena, row, line]) sizes.observe(node);
}
