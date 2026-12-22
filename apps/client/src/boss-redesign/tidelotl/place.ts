// Where a feature of Tidelotl's head shows in each view (kit/on-skin.ts).
import { onSkin } from "../kit/on-skin";
import { PEARL_Y, type Lie } from "./pearl";
import { HEAD, HEAD_VIEWS, PEARL } from "./shape";

export const { skinAt, onHead, skinAlong } = onSkin(HEAD, HEAD_VIEWS);

/** How the pearl's shell lies on the brow in a view: turned with the head. */
export function pearlLie(view: number): Lie {
  const [above, below] = [8, -8].map((up) =>
      onHead(view, PEARL.x, PEARL.y + up),
    ),
    lean = Math.atan2(below.x - above.x, below.y - above.y),
    { wide } = onHead(view, PEARL.x, PEARL.y),
    out = (1 - wide) * 9;
  return {
    // From the side it would be a sliver: enough of it is kept to be a shell.
    wide: Math.max(0.42, wide),
    lean,
    ball: { x: Math.cos(lean) * out, y: PEARL_Y - Math.sin(lean) * out },
  };
}
