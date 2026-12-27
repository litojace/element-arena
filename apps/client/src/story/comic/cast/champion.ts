/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import {
  rigAssets,
  toldFaceAssets,
  type RigAsset,
} from "../../../animation/assets";
import { borrowedBy } from "../../../animation/mirrored-art";
import { FighterRig } from "../../../animation/rig";
import { seatedAssets } from "../../../animation/seat-cloth";
import type { RigPixels } from "../../../animation/rig-raster";
import { facingsOf, poseFor, type PoseOrder } from "../comic-actors";
import { emptied, emptyHandedAssets } from "./empty-hands";
import type { ComicRig, RigMaker } from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

/** The rig draws its art at half size (rig.ts): art units a rig unit. */
const ART_PER_RIG_UNIT = 2;

/** The arm nearest the reader, in its parts' keys (rigKey in assets.ts). */
const NEAR_ARM = /^rig-[a-z]+-(down|left|right|up)-armR\b/;

/** Its parts' pixels, and how many of them an art unit is. */
export interface ChampionArt {
  pixels: RigPixels;
  zoom: number;
}

/** The textures a pose's champion is drawn with. */
export const championAssets = (
  champion: CharacterId,
  { skin, emptyHands }: Pick<PoseOrder, "skin" | "emptyHands">,
) => {
  const own = emptyHands
    ? emptyHandedAssets(champion)
    : rigAssets(champion, skin);
  return [...own, ...seatedAssets(own)];
};

/** The story faces a pose has in its panel, in every way it looks there. */
export const faceAssets = (champion: CharacterId, order: PoseOrder) =>
  facingsOf(order).flatMap((facing) => {
    const own = toldFaceAssets(champion, order.skin, facing, order.faces ?? []);
    return order.emptyHands ? own.map((a) => emptied(a)) : own;
  });

/** Of a champion's textures, those the rig draws facing `facings`. */
export const facingAssets = (
  assets: readonly RigAsset[],
  champion: CharacterId,
  facings: ReadonlySet<PoseOrder["facing"]>,
) => {
  const starts = [...facings].map((f) => facingKey(champion, f)),
    seen = (key: string) => starts.some((start) => key.startsWith(start)),
    borrowed = borrowedBy(seen);
  return assets.filter(({ key }) => seen(key) || borrowed.has(key));
};
/** How its textures' keys start, facing one way (assets.ts, rigKey). */
const facingKey = (champion: CharacterId, facing: string) =>
  `rig-${champion}-${facing}-`;

/** The rig keeps the look it was given: a pose has no skin for these hands. */
class EmptyHandedRig extends FighterRig {
  override wear() {}
}

export const championRig =
  (
    champion: CharacterId,
    look: Pick<PoseOrder, "skin" | "emptyHands">,
    { pixels, zoom }: ChampionArt,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const assets = championAssets(champion, look);
    const Rig = look.emptyHands ? EmptyHandedRig : FighterRig;
    const rig = new Rig(scene, champion, assets);
    rig.setDepth(depth);
    let drawn = false;
    const seen = new Set(facingsOf(order));
    return {
      parts: [
        ...facingAssets(assets, champion, seen),
        ...faceAssets(champion, order),
      ].map(({ key }) => ({
        key,
        painted: zoom * ART_PER_RIG_UNIT,
        setShare: (share) => pixels.setShare(key, share),
      })),
      get lift() {
        return rig.lift;
      },
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render(frame, x, y, now, scale, alpha) {
        const { order, held, speed } = frame;
        // Seated as the panel opens: it sits already, it doesn't sit down.
        if (!drawn && held === "sit")
          rig.controller.trigger("sit", now - SEATED_MS, 0);
        drawn = true;
        rig.root.setScale(scale);
        rig.render(poseFor(order, held, speed, frame), x, y, now, alpha, false);
      },
      underArm(image) {
        const { list } = rig.root;
        const arm = list.findIndex((part) =>
          NEAR_ARM.test((part as Phaser.GameObjects.Image).texture?.key),
        );
        if (arm < 0) return false;
        // (Turning puts its parts in another order: each frame.)
        const at = list.indexOf(image);
        if (at < 0) rig.root.addAt(image, arm);
        else if (at !== arm - 1)
          rig.root.moveTo(image, at < arm ? arm - 1 : arm);
        return true;
      },
      destroy: () => rig.destroy(),
    };
  };
