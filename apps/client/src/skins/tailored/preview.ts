import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../../champion-redesign/registry";
import type { TailoredCostume } from "./types";

/**
 * Which tailored costume a skin wears: the direction the game settled on, or
 * the one a review page or script asks for. They are cut for the 2.0 bodies,
 * so a champion brought back as it was in version 1 (champion-redesign/
 * in-use.ts) wears the skin's drawing from before.
 */
export type Direction = "a" | "b";
export type Directions = Record<Direction, TailoredCostume>;
/** What a review can ask for: a direction, or the skin's drawing from before. */
export type Asked = Direction | "untailored";

const known = new Map<string, Directions & { worn: Direction }>();
const asked = new Map<string, Asked>();

/** Makes a skin's directions known; `worn` is the one the game draws. */
export function offerTailored(
  skin: string,
  worn: Direction,
  directions: Directions,
) {
  known.set(skin, { ...directions, worn });
}
/** Draw a skin as asked from now on; null: as the game does. */
export function previewTailored(skin: string, direction: Asked | null) {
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
/** The direction worn, if the skin has a tailored costume. */
export function tailoredDirection(
  skin: string | null | undefined,
): Direction | undefined {
  const costumes = skin ? known.get(skin) : undefined;
  if (!costumes) return undefined;
  const shown = asked.get(skin!) ?? costumes.worn,
    champion = skin!.slice(0, skin!.indexOf("-")) as CharacterId;
  return shown === "untailored" || !redesignOf(champion) ? undefined : shown;
}
/** The costume to wear in place of the skin's own drawing, if it has one. */
export function tailoredFor(
  skin: string | null | undefined,
): TailoredCostume | undefined {
  const direction = tailoredDirection(skin);
  return direction && known.get(skin!)![direction];
}
