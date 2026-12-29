import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../../champion-redesign/registry";
import type { TailoredCostume } from "./types";

/**
 * Which skins wear a tailored costume in place of the drawing from before, and
 * the switch a review uses to see that drawing beside it. They are cut for the
 * 2.0 bodies, so a champion brought back as it was in version 1
 * (champion-redesign/in-use.ts) wears the drawing from before.
 */
const known = new Map<string, TailoredCostume>();
const takenOff = new Set<string>();

/** Makes a skin's tailored costume known: the game draws it from now on. */
export function offerTailored(skin: string, costume: TailoredCostume) {
  known.set(skin, costume);
}
/** Every skin with a tailored costume. */
export const tailoredSkins = () => [...known.keys()];
/** Whether it hangs a flap over the root of a tail, on the shoulders' layer. */
const hangsFlap = ({ overTail }: TailoredCostume) => {
  const way = typeof overTail === "function" ? overTail(1) : overTail;
  return !!way && "flap" in way;
};
/** Whether any tailored costume a champion can wear lies on its shoulders. */
export const dressesShoulders = (champion: CharacterId) =>
  !!redesignOf(champion) &&
  [...known].some(
    ([skin, costume]) =>
      (costume.onShoulders || hangsFlap(costume)) &&
      skin.startsWith(`${champion}-`),
  );
/** For a review: draws a skin as it was before, or as the game does again. */
export function previewUntailored(skin: string, untailored: boolean) {
  if (!known.has(skin))
    throw new Error(
      `previewUntailored: ${skin} has no tailored costume (known: ${[...known.keys()].join(", ") || "none"})`,
    );
  if (untailored) takenOff.add(skin);
  else takenOff.delete(skin);
}
/** The costume to wear in place of the skin's own drawing, if it has one. */
export function tailoredFor(
  skin: string | null | undefined,
): TailoredCostume | undefined {
  const costume = skin ? known.get(skin) : undefined;
  if (!costume || takenOff.has(skin!)) return undefined;
  const champion = skin!.slice(0, skin!.indexOf("-")) as CharacterId;
  return redesignOf(champion) ? costume : undefined;
}
