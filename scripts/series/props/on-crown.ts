/**
 * Where the box stands on Voltkit's head, and which way it looks there: the
 * numbers only, for scenes and tests. props/box-on-head.ts draws it.
 */
/** How high on it the box stands, against how tall it is. */
const ON_CROWN = 0.729;
/** From the side its crown goes ahead as far as it leans, this much of its
 *  height for each radian. */
const LEANS_AHEAD = 0.4;
/** The box's foot on one that stands at `x`, `y` and is so `tall`, and leans
 *  so far to the picture's right, in radians. */
export const onCrown = (
  { x, y, tall }: { x: number; y: number; tall: number },
  leans = 0,
) => ({
  x: x + LEANS_AHEAD * leans * tall,
  y: y - ON_CROWN * tall,
});

/** So much of its head's own lean the box on it goes along with. */
export const RIDES = 0.5;

/** The game's heads "from the side" are really turned so far, in degrees: there
 *  the eye, both lenses and both ears of a solid head are where the drawing has
 *  them (box-3d/worn_head.py). */
export const FROM_THE_SIDE = 58;
export type Facing = "down" | "up" | "left" | "right";
/** How far a head that faces so is turned: the box on it is turned as far
 *  (`turn` in props/box-view.ts), or it looks twisted on that head. */
export const HEAD_TURNS: Readonly<Record<Facing, number>> = {
  ...{ down: 0, up: 180 },
  ...{ left: FROM_THE_SIDE, right: -FROM_THE_SIDE },
};
