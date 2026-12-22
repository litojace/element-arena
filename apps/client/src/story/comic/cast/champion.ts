/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type { CharacterId } from "@arena/shared";
import {
  rigAssets,
  skinSuffix,
  type RigAsset,
} from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import type { RigPixels } from "../../../animation/rig-raster";
import type { Facing } from "../../../animation/controller";
import { poseFor, type PoseOrder } from "../comic-actors";
import { isGuest } from ".";
import { FIGURE_MIDDLE, tiltOf, type ComicRig, type RigMaker } from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

/** The rig draws its art at half size (rig.ts): art units a rig unit. */
const ART_PER_RIG_UNIT = 2;

/** Its layers, their pixels, and how many of them an art unit is. */
export interface ChampionArt {
  assets: RigAsset[];
  pixels: RigPixels;
  zoom: number;
}

/** One look of one champion: its art is shared by its poses. */
export const lookKey = ({ who, skin }: PoseOrder) =>
  who + skinSuffix(who as CharacterId, skin);

/**
 * The layers of every champion look among `orders`, by lookKey: only the
 * sides it is seen from, and the front, which a rig is built from
 * (FighterRig). A comic's fighter mostly shows one side, and reading the
 * other sides' drawings was most of the wait for a comic to open.
 */
export function championSets(orders: readonly PoseOrder[]) {
  const sides = new Map<string, { order: PoseOrder; facings: Set<Facing> }>();
  for (const order of orders) {
    if (isGuest(order.who)) continue;
    const key = lookKey(order);
    const look = sides.get(key) ?? {
      order,
      facings: new Set<Facing>(["down"]),
    };
    look.facings.add(order.facing);
    sides.set(key, look);
  }
  return new Map(
    [...sides].map(([key, { order, facings }]) => [
      key,
      rigAssets(order.who as CharacterId, order.skin, [...facings]),
    ]),
  );
}

export const championRig =
  (champion: CharacterId, { assets, pixels, zoom }: ChampionArt): RigMaker =>
  (scene, depth, order): ComicRig => {
    const rig = new FighterRig(scene, champion, assets);
    rig.setDepth(depth);
    let drawn = false;
    // (Keys as assets.ts makes them: rig-<champion>-<facing>-<part>.)
    const seen = `rig-${champion}-${order.facing}-`;
    return {
      parts: assets
        .filter((a) => a.key.startsWith(seen))
        .map(({ key }) => ({
          key,
          painted: zoom * ART_PER_RIG_UNIT,
          setShare: (share) => pixels.setShare(key, share),
        })),
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render({ order, held, speed, mood, crest }, x, y, now, scale, alpha) {
        // Seated as the panel opens: it sits already, it doesn't sit down.
        if (!drawn && held === "sit")
          rig.controller.trigger("sit", now - SEATED_MS, 0);
        drawn = true;
        rig.root.setScale(scale);
        rig.render(
          poseFor(order, held, speed, mood, crest),
          x,
          y,
          now,
          alpha,
          false,
        );
        const tilt = tiltOf(order);
        if (tilt) rig.turn({ x, y: y - FIGURE_MIDDLE * scale }, tilt);
      },
      destroy: () => rig.destroy(),
    };
  };
