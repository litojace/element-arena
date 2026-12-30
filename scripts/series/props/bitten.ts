/** A bite out of a chestnut: the same one wherever that nut is drawn, in the
 *  units of its art, about its middle. */
const TEETH = [
    [7.4, -4.8, 4.1],
    [2.9, -8.4, 3.3],
  ] as const,
  /** The pale inside that shows, so wide. */
  FLESH = 2.3,
  OUTLINE = "#3d1a0e";
const rounds = (grown: number, look: string) =>
  TEETH.map(
    ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + grown}" ${look}/>`,
  ).join("");

/** `art` with the bite gone; `skin` is the outline of the nut in it, whose
 *  middle is `down` below the art's. */
export const bittenOut = (art: string, skin: string, down: number) => `<defs>
<clipPath id="nut-skin"><path d="${skin}"/></clipPath>
<mask id="nut-left" maskUnits="userSpaceOnUse" x="-20" y="-24" width="40" height="40"><rect x="-20" y="-24" width="40" height="40" fill="#fff"/><g transform="translate(0 ${down})">${rounds(0, 'fill="#000"')}</g></mask>
</defs><g mask="url(#nut-left)">${art}<g clip-path="url(#nut-skin)"><g transform="translate(0 ${down})">${rounds(FLESH, `fill="${OUTLINE}"`)}${rounds(FLESH - 0.7, 'fill="#fbe3b4"')}${rounds(0.9, `fill="${OUTLINE}"`)}</g></g></g>`;
