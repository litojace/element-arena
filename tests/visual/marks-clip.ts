/**
 * The part of the screen marks-cut.ts judges: one rectangle round every
 * strip it looks at (7 px over each box that cuts Vietnamese words), with
 * room round it for the pixels it compares each strip's pixels with (two
 * screen pixels aside) and for the picture of each finding it logs (4 px
 * left, above and right of the strip, 36 px below its foot). Its five
 * screenshots are clipped to it: nothing outside it is ever read.
 */
export type MarksStrip = { x: number; y: number; w: number };
export type Clip = { x: number; y: number; width: number; height: number };

/** Room round the strips, in CSS px. */
export const CLIP_MARGIN = { left: 4, top: 4, right: 4, bottom: 36 };

/** The strip's height: the room over a box where a cut mark's ink shows. */
export const STRIP_HEIGHT = 7;

/** The clip, in whole CSS px inside a `view` of that size. Throws on no
 * strips, which have nothing to clip to. */
export function marksClip(
  strips: MarksStrip[],
  view: { width: number; height: number },
): Clip {
  if (!strips.length) throw new Error("marksClip: no strips to clip to");
  const left = Math.min(...strips.map((s) => s.x)) - CLIP_MARGIN.left;
  const top = Math.min(...strips.map((s) => s.y)) - CLIP_MARGIN.top;
  const right = Math.max(...strips.map((s) => s.x + s.w)) + CLIP_MARGIN.right;
  const bottom =
    Math.max(...strips.map((s) => s.y + STRIP_HEIGHT)) + CLIP_MARGIN.bottom;
  const x = Math.max(0, Math.floor(left));
  const y = Math.max(0, Math.floor(top));
  const width = Math.min(view.width, Math.ceil(right)) - x;
  const height = Math.min(view.height, Math.ceil(bottom)) - y;
  if (width < 1 || height < 1)
    throw new Error(
      `marksClip: strips ${JSON.stringify(strips)} lie outside the ${view.width}x${view.height} view`,
    );
  return { x, y, width, height };
}
