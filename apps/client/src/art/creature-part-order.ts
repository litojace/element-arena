import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { CreaturePart, Mood } from "../creature-design";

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

/** The same where the arms hang from under the torso (Redesign.armsUnder). */
const ARMS_UNDER: CreaturePart[] = creatureParts.flatMap((part) =>
  part === "body"
    ? (["armL", "armR", "body"] as const)
    : part === "armL" || part === "armR"
      ? []
      : [part],
);

/**
 * The parts from back to front as the front view draws them. Mystowl's wings
 * are its arms, folded at its sides, so its back piece (a cape's torn corners,
 * a pack's tubes) belongs behind them; every other back piece lies before a
 * ring that spins. On redesigned bodies only: today's look stays as it is.
 *
 * A beaten head hangs, and its chin rests on whatever is round the neck,
 * which would hide the mouth: the scarf goes under the head.
 */
export function frontPartOrder(
  id: CharacterId,
  mood: Mood = "normal",
): CreaturePart[] {
  const order = ownOrder(id);
  return mood === "beaten" ? chinOverScarf(order) : order;
}
function ownOrder(id: CharacterId): CreaturePart[] {
  const design = redesignOf(id);
  if (design?.armsUnder === true) return ARMS_UNDER;
  if (id !== "mystowl" || !design) return creatureParts;
  return [
    "tail",
    "backpiece",
    ...creatureParts.filter((p) => p !== "tail" && p !== "backpiece"),
  ];
}
function chinOverScarf(order: readonly CreaturePart[]): CreaturePart[] {
  return order
    .filter((p) => p !== "scarf")
    .flatMap((p) => (p === "earFar" ? ["scarf", p] : p));
}
