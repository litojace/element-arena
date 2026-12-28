/** The box on Voltkit's head: on its crown just above its goggles, not on the
 *  tips of its ears, which it presses aside. */

/** How high on it the box stands, against how tall it is. */
const ON_CROWN = 0.755;
/** From the side its crown goes ahead as far as it leans, this much of its
 *  height for each radian. */
const LEANS_AHEAD = 0.4;
/** How far both ears are pressed outward, from the front, in radians. */
export const EARS_OUT = 0.95;

/** The box's foot on one that stands at `x`, `y` and is so `tall`, and leans
 *  so far to the picture's right, in radians. */
export const onCrown = (
  { x, y, tall }: { x: number; y: number; tall: number },
  leans = 0,
) => ({ x: x + LEANS_AHEAD * leans * tall, y: y - ON_CROWN * tall });
