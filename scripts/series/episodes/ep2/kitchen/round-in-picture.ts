/** The upright box of the picture round some places of the room, in whole
 *  pixels from the picture's lower left, as the graphics chip counts them. */
import { FRAME } from "../../../engine/camera";
import { seen, type Lens, type Place } from "./lens";

/** None if one of them is beside or behind the lens: no box holds it then. */
export function roundInPicture(lens: Lens, places: readonly Place[]) {
  const all = places.map((it) => seen(lens, it));
  if (all.some(({ far }) => far <= 0)) return undefined;
  const xs = all.map(({ x, far }) => x / far),
    ys = all.map(({ y, far }) => FRAME.height - y / far);
  const x = Math.floor(Math.min(...xs)),
    y = Math.floor(Math.min(...ys));
  return {
    ...{ x, y },
    wide: Math.ceil(Math.max(...xs)) - x,
    tall: Math.ceil(Math.max(...ys)) - y,
  };
}
