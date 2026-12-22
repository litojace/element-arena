/**
 * The elements' colors as numbers a canvas can take: the client's --el-*
 * tokens (apps/client/src/ui/tokens.css), which a page reads by name. Change
 * both together; tests/unit/element-tones.test.ts holds them to each other.
 */
export const ELEMENT_TONES = {
  Electric: "#ffd84a",
  Fire: "#ff7a45",
  Water: "#4fb3ff",
  Aura: "#7fe7ff",
  Light: "#fff1a8",
  Psychic: "#c47dff",
  Earth: "#c8955a",
  Shadow: "#8a6bff",
  Nature: "#7fcf6a",
} as const satisfies Readonly<Record<string, string>>;
export type ElementName = keyof typeof ELEMENT_TONES;

/** An element's color; throws on a name that isn't one. */
export function elementTone(element: string) {
  const tone = (ELEMENT_TONES as Readonly<Record<string, string>>)[element];
  if (!tone) throw new Error(`element-tones: no element "${element}"`);
  return tone;
}
