/**
 * Spots that a drawing marks as it is made, to learn what of it is seen in the
 * end: a frame with the marks and the same frame without them differ where a
 * mark shows. For engine/hidden-ends.ts (marks nobody may see) and
 * engine/subjects.ts (marks everybody must see).
 */
import type { Point } from "./arms";
import type { Studio } from "./studio";

/** Nothing in the film has this color. */
export const MARK_INK = "#ff00ff";
/** How much more of that color a spot has where a mark shows, whatever light is
 *  on it. (A rig asked twice for one moment has eased on a little: an edge
 *  may have moved.) */
const MARKED = 24;

/** Spots all along or all over a thing, in the picture's own points. */
export interface Marked {
  spots: Point[];
}
/** Of a thing's spots, how many show, and how many are in the picture at
 *  all. */
export interface MarksSeen {
  shows: number;
  inPicture: number;
}
/** How much of the marks' color is in the point at `at`. */
const inked = ({ data }: ImageData, at: number) =>
  Math.min(data[at], data[at + 2]) - data[at + 1];
const picture = ({ c }: Studio) =>
  c.getImageData(0, 0, c.canvas.width, c.canvas.height);

/** What `draw` marks while `marking` is on, and how much of each shows. */
export async function measureMarks<T extends Marked>(
  studio: Studio,
  draw: () => Promise<void>,
  marking: { on(): T[]; off(): void },
): Promise<(T & MarksSeen)[]> {
  await draw();
  const plain = picture(studio);
  const marked = marking.on();
  try {
    await draw();
  } finally {
    marking.off();
  }
  const now = picture(studio),
    { width, height } = now;
  return marked.map((it) => {
    const seen = it.spots
      .map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }))
      .filter(({ x, y }) => x >= 0 && y >= 0 && x < width && y < height);
    const changed = seen.filter(({ x, y }) => {
      const at = (y * width + x) * 4;
      return inked(now, at) > Math.max(0, inked(plain, at) + MARKED);
    });
    return { ...it, shows: changed.length, inPicture: seen.length };
  });
}
