/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import { seatedAssets } from "../../../animation/seat-cloth";
import type { RigPixels } from "../../../animation/rig-raster";
import { facingsOf, poseFor, type PoseOrder } from "../comic-actors";
import { emptyHandedAssets } from "./empty-hands";
import { FIGURE_MIDDLE, tiltOf, type ComicRig, type RigMaker } from "./guest";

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

/** Of a champion's textures, those that show it facing `facings`. */
export const facingAssets = (
  assets: readonly RigAsset[],
  champion: CharacterId,
  facings: readonly PoseOrder["facing"][],
) => {
  const seen = facings.map((f) => facingKey(champion, f));
  return assets.filter((a) => seen.some((key) => a.key.startsWith(key)));
};
/** Those a pose needs loaded: the ways it looks, and down, which the rig is
 *  made facing whatever way it then turns. */
export const poseAssets = (champion: CharacterId, order: PoseOrder) =>
  facingAssets(championAssets(champion, order), champion, [
    "down",
    ...facingsOf(order),
  ]);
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
    const shown = facingAssets(assets, champion, facingsOf(order));
    return {
      parts: shown.map(({ key }) => ({
        key,
        painted: zoom * ART_PER_RIG_UNIT,
        setShare: (share) => pixels.setShare(key, share),
      })),
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render(frame, x, y, now, scale, alpha) {
        const { order, held, speed } = frame;
        // Seated as the panel opens: it sits already, it doesn't sit down.
        if (!drawn && held === "sit")
          rig.controller.trigger("sit", now - SEATED_MS, 0);
        drawn = true;
        rig.root.setScale(order.mirrored ? -scale : scale, scale);
        rig.render(poseFor(order, held, speed, frame), x, y, now, alpha, false);
        const tilt = tiltOf(order);
        if (tilt) rig.turn({ x, y: y - FIGURE_MIDDLE * scale }, tilt);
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
