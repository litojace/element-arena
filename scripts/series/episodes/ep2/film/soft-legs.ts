/** The shots whose near legs, seen from the side, have one soft line at knee and
 *  heel (props/soft-leg.ts). Filmed before that mend (the owner, 31 Dec), the
 *  others keep the picture the owner approved. */
const SOFT: ReadonlySet<number> = new Set([
  ...[4, 6],
  13,
  17,
  ...[24, 25, 25.5],
  ...[27, 30, 31],
  ...[44, 47],
]);
export const hasSoftLegs = (shot: number) => SOFT.has(shot);
