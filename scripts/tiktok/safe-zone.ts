/**
 * Where a TikTok cover may put what matters (docs/tiktok.md).
 *
 * The cover is 1080 × 1920. In the feed, TikTok draws over its edges: the
 * top bar (about 120 px), the caption and buttons at the bottom (about
 * 420 px) and the action column on the right (about 140 px). On a profile
 * the grid shows the middle 3:4, 1080 × 1440 (y 240 to 1680). So the title,
 * the logo and the key art stay where both views see them: below y 240,
 * above y 1500, left of x 940. The background may run to every edge.
 */
export const COVER = { width: 1080, height: 1920 } as const;

/** The middle 3:4 a profile grid shows. */
export const GRID_CROP = {
  x: 0,
  y: (COVER.height - (COVER.width * 4) / 3) / 2,
  width: COVER.width,
  height: (COVER.width * 4) / 3,
} as const;

/** TikTok's own UI in the feed, px from each edge. */
export const FEED_UI = { top: 120, bottom: 420, right: 140 } as const;

/** Room kept from the left edge, which nothing covers, so words never touch it. */
const LEFT_MARGIN = 60;

/** The box every element marked `data-keep` must sit in. */
export const KEEP = {
  left: LEFT_MARGIN,
  top: Math.max(FEED_UI.top, GRID_CROP.y),
  right: COVER.width - FEED_UI.right,
  bottom: Math.min(
    COVER.height - FEED_UI.bottom,
    GRID_CROP.y + GRID_CROP.height,
  ),
} as const;

export type Box = { x: number; y: number; width: number; height: number };

/** Each `data-keep` box's overflow past `keep` (TikTok's KEEP by default), as words a person can act on. */
export function outsideKeep(
  name: string,
  boxes: { what: string; box: Box }[],
  keep: { left: number; top: number; right: number; bottom: number } = KEEP,
) {
  const out: string[] = [];
  for (const { what, box } of boxes) {
    const past = {
      left: keep.left - box.x,
      top: keep.top - box.y,
      right: box.x + box.width - keep.right,
      bottom: box.y + box.height - keep.bottom,
    };
    for (const [side, px] of Object.entries(past))
      if (px > 0.5)
        out.push(
          `${name}: "${what}" is ${Math.round(px)} px past the ${side} of the safe zone`,
        );
  }
  return out;
}
