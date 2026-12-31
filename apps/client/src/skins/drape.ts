/**
 * Long cloth, marked in a costume's art (an áo dài's panels): it hangs past
 * the waist while its champion stands, and folds away under one who sits
 * (animation/seat-cloth.ts), or it lay on the ground like a tongue (22 Dec).
 */
const HANGING = '<g data-drape="1">';
const TUCKED = '<g data-drape="1" display="none">';

/** A small thing hung low on the body (a ring of keys), which comes up under
 *  its champion's seat rather than go into the ground. */
const LOW = /<g data-seat-lift="([\d.]+)">/g;

/** `svg`, part of a costume's body, as cloth that hangs past the seat. */
export const drape = (svg: string) => `${HANGING}${svg}</g>`;
/** `svg`, hung on a costume's body, `lift` art units higher while it sits. */
export const liftedSeated = (svg: string, lift: number) =>
  `<g data-seat-lift="${lift}">${svg}</g>`;
/** Whether a part is drawn another way on a seated champion. */
export const seatsApart = (svg: string) =>
  svg.includes(HANGING) || svg.search(LOW) >= 0;
export const hasDrape = (svg: string) => svg.includes(HANGING);
/** A part's drawing on a seated champion: long cloth tucked away, what hangs
 *  low lifted. */
export const seatedArt = (svg: string) =>
  svg
    .replaceAll(HANGING, TUCKED)
    .replace(LOW, '<g data-seat-lift="$1" transform="translate(0 -$1)">');
