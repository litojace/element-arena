import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { CreaturePart, AnyMood } from "../creature-design";
import { liesOverShoulders } from "../skins/tailored/over-shoulders";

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
  "shoulder",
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

/** Whether, in front, its arms come out from under the torso. Mystowl's are its
 * wings. */
const armsUnderTorso = (id: CharacterId) =>
  redesignOf(id)?.armsUnder === true || (id === "mystowl" && !!redesignOf(id));

/**
 * The layer of what is carried on the back, as the front view draws it: behind
 * the arms, as well as the torso. Version 1's arms lie over the torso, so the
 * torso's layer does for them; on a redesigned one it crossed an arm held out.
 * A weapon worn on the back leaves its layer for the paw, so nothing shares it.
 */
export const carriedLayer = (id: CharacterId): CreaturePart =>
  !armsUnderTorso(id)
    ? "body"
    : redesignOf(id)?.backWeapon
      ? "wings"
      : "backpiece";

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
  mood: AnyMood = "normal",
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
/** The order of a head that hangs or has fallen, from the front or the side:
 *  what is round the neck goes under it, never across its eyes and mouth. */
export function chinOverScarf(order: readonly CreaturePart[]): CreaturePart[] {
  return order
    .filter((p) => p !== "scarf")
    .flatMap((p) => (p === "earFar" ? ["scarf", p] : p));
}

/**
 * The same with a raised arm over the torso, from the front and from behind:
 * its shoulder is open there, and the torso's line would cross it. What lies on
 * the shoulder (`shoulder`, a scarf, a ruff) stays over the arm. Out of a
 * costume that covers the shoulders (`liesOverShoulders`) it comes from under
 * the torso instead. `strapAgain`: its shoulder layer is a strap's end
 * (champion-redesign/over-clothes.ts), which goes under the head from behind
 * too, where a garment on that layer hangs over it.
 */
export function raisedOverTorso<Part>(
  order: readonly Part[],
  raised: Readonly<Record<"armL" | "armR", boolean>>,
  nameOf: (part: Part) => CreaturePart,
  dir: "down" | "up",
  { skin, strapAgain }: { skin?: string | null; strapAgain?: boolean } = {},
): readonly Part[] {
  if (!raised.armL && !raised.armR) return order;
  // An arm drawn by itself has no torso to lie on.
  if (!order.some((part) => nameOf(part) === "body")) return order;
  const isUp = (part: Part) => {
      const name = nameOf(part);
      return (name === "armL" || name === "armR") && raised[name];
    },
    up = order.filter(isUp),
    isStrap = (part: Part) => !!strapAgain && nameOf(part) === "shoulder",
    strap = order.filter(isStrap),
    under = liesOverShoulders(skin, dir);
  return order
    .filter((part) => !isUp(part) && !isStrap(part))
    .flatMap((part) =>
      nameOf(part) !== "body"
        ? [part]
        : under
          ? [...up, part, ...strap]
          : [part, ...up, ...strap],
    );
}
