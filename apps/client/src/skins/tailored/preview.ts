import type { TailoredCostume } from "./types";

/**
 * The preview switch: which direction of a tailored costume is worn, by skin.
 * Nothing is worn unless a review page or script asks for it, so the game
 * draws every skin as it did (tests/unit/tailored-preview.test.ts).
 */
export type Direction = "a" | "b";
export type Directions = Record<Direction, TailoredCostume>;

const known = new Map<string, Directions>();
const asked = new Map<string, Direction>();

/** Makes a skin's directions known, for the switch to choose from. */
export function offerTailored(skin: string, directions: Directions) {
  known.set(skin, directions);
}
/** Wear one direction of a skin from now on; null: the game's own drawing. */
export function previewTailored(skin: string, direction: Direction | null) {
  if (!direction) {
    asked.delete(skin);
    return;
  }
  if (!known.has(skin))
    throw new Error(
      `previewTailored: ${skin} has no tailored directions (known: ${[...known.keys()].join(", ") || "none"})`,
    );
  asked.set(skin, direction);
}
/** The direction asked for, if any. */
export const tailoredDirection = (skin: string | null | undefined) =>
  skin ? asked.get(skin) : undefined;
/** The costume to wear in place of the skin's own, if one was asked for. */
export function tailoredFor(
  skin: string | null | undefined,
): TailoredCostume | undefined {
  const direction = tailoredDirection(skin);
  return direction && known.get(skin!)![direction];
}
