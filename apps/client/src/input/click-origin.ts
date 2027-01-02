/**
 * Whether a finger or the mouse made this click, and not a key, a controller
 * or a screen reader. Most browsers count a pointer's clicks in `detail` and
 * leave it 0 for a key, but not all: a finger that lifts after a long hold can
 * count 0 as well. Its `pointerType` tells then (empty for a key).
 */
export const byPointer = (event: MouseEvent) =>
  event.detail > 0 || !!(event as Partial<PointerEvent>).pointerType;
