import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { CreaturePart } from "../creature-design";

/** A champion's parts, from back to front in the front view. The side and
 * back views' order is `profilePartOrder` (../creature-profile.ts). */
export const creatureParts: CreaturePart[] = [
  "tail",
  "wings",
  "backpiece",
  "legL",
  "legR",
  "body",
  "armL",
  "armR",
  // Drawn behind the head in front too: ears that tuck behind it (Pyranda).
  "earFar",
  "head",
  "ears",
  "eyes",
  "scarf",
  "flame",
  "hat",
];

/**
 * The parts from back to front as the front view draws them. Mystowl's wings
 * are its arms, folded at its sides, so its back piece (a cape's torn corners,
 * a pack's tubes) belongs behind them; every other back piece lies before a
 * ring that spins. On redesigned bodies only: today's look stays as it is.
 */
export function frontPartOrder(id: CharacterId): CreaturePart[] {
  if (id !== "mystowl" || !redesignOf(id)) return creatureParts;
  return [
    "tail",
    "backpiece",
    ...creatureParts.filter((p) => p !== "tail" && p !== "backpiece"),
  ];
}
