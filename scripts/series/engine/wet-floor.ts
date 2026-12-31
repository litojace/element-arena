/**
 * What rain leaves on a floor (rings, splashes, puddles) belongs to the floor:
 * it lies under everybody and everything that stands there, and under their
 * shadows. So it is drawn before any of them; a picture that would have it
 * over them is never drawn at all.
 */
type Sheet = Pick<CanvasRenderingContext2D, "canvas">;

/** Who or what stands in the picture that is being drawn on each sheet: the
 *  first of them. */
const standing = new WeakMap<Sheet, string>();

/** A picture begins: nobody stands in it yet. */
export const beginPicture = (c: Sheet) => void standing.delete(c);
/** From here on in this picture somebody or something stands on the floor. */
export function markStanding(c: Sheet, who: string) {
  if (!standing.has(c)) standing.set(c, who);
}
/** Draw `what` lies on the wet floor. */
export function drawOnWetFloor(c: Sheet, what: string, draw: () => void) {
  const who = standing.get(c);
  if (who)
    throw new Error(
      `${what} would lie over ${who}: what is on the wet floor is drawn before anybody stands on it`,
    );
  draw();
}
