/** A tail that lies along a path and slides out on it, tip first, or back: from
 *  behind its owner, where the rest of it is. */
import { alongSpine } from "../../../../../apps/client/src/champion-redesign/kit";
import type { CoilTail } from "./coil-tail";

const POINTS = 15;
/** So much of the path, as a share of it, has the tail on it by now. */
export const slidOut = (path: CoilTail, share: number): CoilTail => ({
  ...path,
  lies: path.lies && POINTS,
  spine: alongSpine(path.spine, POINTS, [0, share]).map(
    ({ x, y, half }) => [x, y, half] as const,
  ),
});
