/** The box on the doorstep, the door, and the lamp behind us: alike from when it
 *  is found until it is lifted. */
import { onStep } from "./box-views";

export const ON_STEP = { x: 630, y: 562, half: 50 } as const;
export const ON_STEP_SEEN = onStep(ON_STEP);
/** How much further the door drifts, as a share of its swing, once it is open:
 *  with all three in the picture, no half of a knob is left at its edge. */
export const DRIFTS = 0.12;
/** The lamp in the room, never quite still. */
export const roomsLamp = (t: number) =>
  0.92 - 0.05 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9));
