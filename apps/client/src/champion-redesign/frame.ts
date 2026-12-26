/** The game draws a champion's body and limbs at this size about its feet (FRAME). */
const FRAMED = 0.86;
const f = (n: number) => +n.toFixed(1);
/** A point of the body's own art in the finished picture's units. */
export const framed = (x: number, y: number) =>
  [f(100 + (x - 100) * FRAMED), f(172 + (y - 172) * FRAMED)] as const;
/** A point of the finished picture in the body's own art units. */
export const unframed = ([x, y]: readonly [x: number, y: number]) =>
  [100 + (x - 100) / FRAMED, 172 - (172 - y) / FRAMED] as const;
