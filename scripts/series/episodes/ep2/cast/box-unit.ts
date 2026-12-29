/** How large the box is in this film. */
import { BOX as DRAWN } from "../../../props/box-size";
import { BOX } from "../kitchen-map";
import { CM } from "../kitchen/surfaces";

/** One of the drawing's units, in cm: its lid stands out past each side. */
export const UNIT = (BOX.wide * CM) / (2 * (DRAWN.half + DRAWN.over));
