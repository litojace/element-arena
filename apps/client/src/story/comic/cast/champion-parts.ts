/** Every rig part a comic's champions are drawn with, and how big. */
import type { SizedPart } from "../../../animation/part-sheet";
import { facingsOf, type PoseOrder } from "../comic-actors";
import type { Facing } from "../comic-types";
import { isGuest } from "./index";
import { championAssets, faceAssets, facingAssets } from "./champion";
import type { Pace } from "../pace";

/** The way every champion's rig faces as it is made (animation/rig.ts). */
const MADE_FACING: readonly Facing[] = ["down"];
/** For a view nobody sees: as big as the art. */
const UNSEEN = 1;

/**
 * The parts of `unique`, at the size each figure is painted, and those of
 * `ownLooks` at `ownLookSize`. A part both have is painted once, as the
 * first asks: a champion who is in the comic in its own look stays sharp,
 * and one made facing down whom nobody sees so has that view small.
 */
export async function championParts(
  unique: readonly PoseOrder[],
  sizes: ReadonlyMap<string, number>,
  ownLooks: readonly PoseOrder[],
  ownLookSize: number,
  pace: Pace,
): Promise<SizedPart[]> {
  const parts = new Map<string, SizedPart>();
  const add = async (
    o: PoseOrder,
    facings: readonly Facing[],
    scale: number,
  ) => {
    if (isGuest(o.who)) return;
    await pace.pause();
    const own = championAssets(o.who, o);
    const seen = facingAssets(own, o.who, new Set(facings));
    for (const asset of [...seen, ...faceAssets(o.who, o)])
      if (!parts.has(asset.key)) parts.set(asset.key, { asset, scale });
  };
  for (const o of unique) await add(o, facingsOf(o), sizes.get(o.who)!);
  for (const o of ownLooks) await add(o, facingsOf(o), ownLookSize);
  for (const o of [...unique, ...ownLooks]) await add(o, MADE_FACING, UNSEEN);
  return [...parts.values()];
}
