/**
 * What holds Skye's airship: a rope from each end of its gondola down to the
 * post under it, slack as a moored ship's are.
 */
import { css, ink, pen, type Ctx } from "../../../../comic/scenery/paint/brush";
import {
  DUSK,
  HEIGHTS,
  lit,
} from "../../../../comic/scenery/paint/heights-light";
import type { Placement } from "../trail-placement";
import { ART_BOXES, HEIGHTS_SHAPES } from "./shapes";

/** The gondola's two ends, in the airship painter's own units. */
const CLEATS = [-56, 58].map((x) => [x, 110] as const);
/** How high up a post its rope is made fast. */
const FAST = 22;

/** Where each end of the gondola of the airship placed at `p` hangs. */
export function cleatsOf(p: Placement): [number, number][] {
  const box = ART_BOXES.airship;
  const k = (HEIGHTS_SHAPES.airship.w * p.k) / box.w;
  return CLEATS.map(([x, y]) => [
    p.x + (x - (box.x + box.w / 2)) * k,
    p.y + (y - (box.y + box.h)) * k,
  ]);
}

/** Each moored airship's ropes, a post apiece, west to west. */
export function moorings(c: Ctx, placements: readonly Placement[]) {
  const posts = placements
    .filter((p) => p.kind === "bollard")
    .sort((a, b) => a.x - b.x);
  for (const ship of placements.filter((p) => p.kind === "airship"))
    cleatsOf(ship).forEach(([x, y], i) => {
      const post = posts[i];
      if (!post)
        throw new Error(
          `story trail: the airship at x ${Math.round(x)} has ${posts.length} posts to moor to, it needs ${CLEATS.length}`,
        );
      const px = post.x,
        py = post.y - FAST * post.k;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + (px - x) * 0.25, y + (py - y) * 0.85, px, py);
      ink(c, 3.6, 0.7);
      c.lineWidth = pen(2.2);
      c.strokeStyle = css(lit(HEIGHTS.rope, 0.2, DUSK));
      c.stroke();
    });
}
