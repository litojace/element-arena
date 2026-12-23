/**
 * A held piece in a champion's art, as its drawing marks it: all of it, or
 * the head of one drawn in two (champion-redesign/plush/base.ts, Held).
 */
const HELD = {
  all: /<g data-held="(?:1|head)">[\s\S]*?<\/g>/g,
  head: /<g data-held="head">[\s\S]*?<\/g>/g,
};
/** The layers without it, for a skin that hands its champion something else. */
export function takeOffHeld<Part extends string>(
  layers: Record<Part, string>,
  piece: keyof typeof HELD,
) {
  for (const part of Object.keys(layers) as Part[])
    layers[part] = layers[part].replace(HELD[piece], "");
}
