/** The rig parts a comic's champions are drawn with, and how big. */
import type { CharacterId } from "@arena/shared";
import type { RigAsset } from "../../../animation/assets";
import type { SizedPart } from "../../../animation/part-sheet";
import {
  facingsOf,
  hasMoreOn,
  inOwnLook,
  type PoseOrder,
} from "../comic-actors";
import type { Facing } from "../comic-types";
import { isGuest } from "./index";
import { championAssets, faceAssets, facingAssets } from "./champion";
import type { Pace } from "../pace";

/** The way every champion's rig faces as it is made (animation/rig.ts). */
const MADE_FACING: readonly Facing[] = ["down"];
/** For a view nobody sees: as big as the art. */
const UNSEEN = 1;

/** The drawings of each look asked about so far, by lookOf: making them is
 *  most of the work here. */
export type LookDrawings = Map<string, readonly RigAsset[]>;

/** All a comic shows, and at what sizes. */
export interface WholeCast {
  poses: readonly PoseOrder[];
  sizes: ReadonlyMap<string, number>;
  /** For the poses others are measured by (inOwnLook). */
  ownLookSize: number;
  looks: LookDrawings;
}

/** A part, and the champion it is of. */
export interface ChampionPart extends SizedPart {
  who: CharacterId;
}

type ChampionPose = PoseOrder & { who: CharacterId };
const isChampion = (o: PoseOrder): o is ChampionPose => !isGuest(o.who);

/** The own looks some of `poses` are measured by. */
const measuredBy = (poses: readonly ChampionPose[]) =>
  poses.filter(hasMoreOn).map(inOwnLook).filter(isChampion);

/** What decides a champion's textures (champion.ts, Look), as one word. */
const lookOf = (o: PoseOrder) =>
  JSON.stringify([
    o.who,
    o.skin,
    o.emptyHands,
    o.singed,
    o.bareHead,
    o.crestBent,
  ]);

/**
 * The parts the poses `seen` are drawn with, and those of the own looks some
 * are measured by. A part is painted once, as big as any pose of the whole
 * comic asks, whichever page that is on: at its figure's size, or if it is
 * only measured by, at `ownLookSize`, or if its champion is only made facing
 * that way and nobody ever sees it so, small.
 */
export async function championParts(
  seen: readonly PoseOrder[],
  { poses, sizes, ownLookSize, looks }: WholeCast,
  pace: Pace,
): Promise<ChampionPart[]> {
  const drawnWith = async (o: ChampionPose, facings: readonly Facing[]) => {
    const look = lookOf(o);
    let assets = looks.get(look);
    if (!assets) {
      await pace.pause();
      looks.set(look, (assets = championAssets(o.who, o)));
    }
    return [
      ...facingAssets(assets, o.who, new Set(facings)),
      ...faceAssets(o.who, o),
    ];
  };

  const champions = seen.filter(isChampion);
  const wanted = new Set<string>();
  for (const o of [...champions, ...measuredBy(champions)])
    for (const { key } of await drawnWith(o, [...facingsOf(o), ...MADE_FACING]))
      wanted.add(key);

  const parts = new Map<string, ChampionPart>();
  const add = async (
    o: ChampionPose,
    facings: readonly Facing[],
    scale: number,
  ) => {
    for (const asset of await drawnWith(o, facings))
      if (wanted.has(asset.key) && !parts.has(asset.key))
        parts.set(asset.key, { asset, scale, who: o.who });
  };
  const here = new Set(champions.map((o) => o.who));
  const cast = poses.filter(isChampion).filter((o) => here.has(o.who));
  const ownLooks = measuredBy(cast);
  for (const o of cast) await add(o, facingsOf(o), sizes.get(o.who)!);
  for (const o of ownLooks) await add(o, facingsOf(o), ownLookSize);
  for (const o of [...cast, ...ownLooks]) await add(o, MADE_FACING, UNSEEN);
  return [...parts.values()];
}
