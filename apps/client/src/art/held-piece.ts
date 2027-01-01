import type { CreaturePart } from "../creature-design";
import type { SkinArt } from "../skins/skin-art";

/**
 * A held piece in a champion's art, as its drawing marks it: all of it, or
 * the head of one drawn in two (champion-redesign/plush/base.ts, Held).
 */
const HELD = {
  all: /<g data-held="(?:1|head)">[\s\S]*?<\/g>/g,
  head: /<g data-held="head">[\s\S]*?<\/g>/g,
};
/** A held piece with a head of its own: a mallet, which a blow may grow. */
const HEADED = /<g data-held="head">/;
/** Whether an arm's drawing holds a mallet (a costume may have swapped it). */
export const holdsMallet = (arm: string) => HEADED.test(arm);
/** Whether a drawing has a held piece of the champion's own in it. */
export const holdsPiece = (svg: string) => svg.includes('<g data-held="');
/** That drawing with the mallet put away: the arm alone, sleeve and all. */
export const withoutHeld = (arm: string) => arm.replace(HELD.all, "");
/** What a skin takes off of it, from a redesigned champion or today's. */
export const pieceTakenOff = (
  { heldOff, heldOffRedesigned = heldOff, weapon }: SkinArt,
  redesigned: boolean,
): keyof typeof HELD | undefined =>
  (redesigned ? heldOffRedesigned : heldOff)
    ? "all"
    : redesigned
      ? weapon?.covered
      : undefined;
/** The one held on that layer, taken off it; "" if none is there. */
export function takeHeld<Part extends string>(
  layers: Partial<Record<Part, string>>,
  part: Part,
) {
  const layer = layers[part] ?? "",
    [held = ""] = layer.match(HELD.all) ?? [];
  if (held) layers[part] = layer.replace(HELD.all, "");
  return held;
}
/** The layers without it, for a skin that hands its champion something else. */
export function takeOffHeld<Part extends string>(
  layers: Record<Part, string>,
  piece: keyof typeof HELD,
) {
  for (const part of Object.keys(layers) as Part[])
    layers[part] = layers[part].replace(HELD[piece], "");
}

/** A skin's re-forged weapon: Astrabun's mallet handle and head. */
export function reforge(
  layers: Record<CreaturePart, string>,
  { handle, head }: { handle: string; head: string },
) {
  for (const part of ["armR", "armL"] as const)
    layers[part] = layers[part]
      .replaceAll('fill="#b37a45"', `fill="${handle}"`)
      .replaceAll('fill="#d29a5c"', `fill="${head}"`);
}
