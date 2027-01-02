/** How much an upright thing that faces outward at angle `a` of the ring is in
 *  the light, 0 to 1: it falls from the front, a little from the left. */
export const lightOn = (a: number) =>
  0.5 + 0.5 * (-0.62 * Math.cos(a) + 0.42 * Math.sin(a) + 0.2);
