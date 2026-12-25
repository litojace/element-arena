/**
 * Long cloth, marked in a costume's art (an áo dài's panels): it hangs past
 * the waist while its champion stands, and folds away under one who sits
 * (animation/seat-cloth.ts), or it lay on the ground like a tongue (22 Dec).
 */
const HANGING = '<g data-drape="1">';
const TUCKED = '<g data-drape="1" display="none">';

/** `svg`, part of a costume's body, as cloth that hangs past the seat. */
export const drape = (svg: string) => `${HANGING}${svg}</g>`;
export const hasDrape = (svg: string) => svg.includes(HANGING);
/** A part's drawing with its long cloth tucked away. */
export const tuckDrapes = (svg: string) => svg.replaceAll(HANGING, TUCKED);
