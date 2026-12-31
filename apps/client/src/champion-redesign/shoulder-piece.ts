import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { framed } from "./frame";
import { redesignOf, redesignPivot, type Layers } from "./registry";

/** About how far the near arm is up in profile when it is raised (degrees). */
const UP = 66;

/**
 * What lies on the near shoulder has a layer of its own over the arm
 * (Redesign.shoulderPiece). A costume's thing in that paw, a shield or a
 * plank, hangs in front of both, so there the piece goes back on the arm,
 * under it. On a raised arm it is turned back by what it shouldn't take of the
 * turn. `arm` is the arm as it was before it took anything.
 */
export function underWhatIsHeld(
  id: CharacterId,
  dir: Facing,
  layers: Layers,
  arm: string,
  raised: boolean,
) {
  const share = redesignOf(id)?.shoulderPiece?.share,
    piece = layers.shoulder,
    dressed = layers.armR;
  if (!share || !piece || !dressed) return;
  const over = dressed.indexOf(arm) + arm.length,
    back = (dir === "right" ? 1 : -1) * UP * (1 - share),
    [x, y] = framed(...redesignPivot(id, dir, "armR")!);
  layers.armR =
    dressed.slice(0, over) +
    (raised
      ? `<g transform="rotate(${back.toFixed(1)} ${x} ${y})">${piece}</g>`
      : piece) +
    dressed.slice(over);
  layers.shoulder = "";
}
