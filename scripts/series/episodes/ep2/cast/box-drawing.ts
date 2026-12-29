/** The one place where episode 2 draws the box: held, on a head, alone or in
 *  the air, all come here. The middle of its foot's near edge is at 0, 0, in
 *  its own units. */
import { markBox, type Marking } from "../../../engine/subjects";
import type { Box } from "../../../props/box";
import type { BoxState } from "../../../props/box-in-view";
import { drawBoxFrom } from "../../../props/box-picture";
import type { BoxView } from "../../../props/box-view";

/** `view`: where from; its lid is shut all through the episode. */
export function drawTheBox(
  pen: Marking,
  box: Box,
  view: BoxView,
  state: Pick<BoxState, "plank" | "roll"> = {},
) {
  const seen = drawBoxFrom(pen.c, box, view, { ...state, lid: 0 });
  markBox(pen, seen);
  return seen;
}
