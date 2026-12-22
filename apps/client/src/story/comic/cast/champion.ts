/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import type { RigPixels } from "../../../animation/rig-raster";
import { poseFor, type PoseOrder } from "../comic-actors";
import { bentSproutAssets } from "./bent-sprout";
import { bareHeadedAssets } from "./bare-head";
import { emptyHandedAssets } from "./empty-hands";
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

/** What of a pose decides which textures its champion is drawn with. */
type Look = Pick<PoseOrder, "skin" | "emptyHands" | "bareHead" | "crestBent">;

/** The textures a pose's champion is drawn with. */
export function championAssets(
  champion: CharacterId,
  { skin, emptyHands, bareHead, crestBent }: Look,
) {
  if (emptyHands) return emptyHandedAssets(champion);
  if (bareHead) return bareHeadedAssets(champion);
  return crestBent ? bentSproutAssets() : rigAssets(champion, skin);
}

/** The rig keeps the look it was given: no skin has these parts. */
class AlteredRig extends FighterRig {
  override wear() {}
}

export const championRig =
  (
    champion: CharacterId,
    look: Look,
    { pixels, zoom }: ChampionArt,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const assets = championAssets(champion, look);
    const altered = look.emptyHands || look.bareHead || look.crestBent;
    const Rig = altered ? AlteredRig : FighterRig;
    const rig = new Rig(scene, champion, assets);
    rig.setDepth(depth);
    let drawn = false;
    // (Keys as assets.ts makes them: rig-<champion>-<facing>-<part>.)
    const seen = [order.facing, ...(order.turnsFrom ?? [])].map(
      (facing) => `rig-${champion}-${facing}-`,
    );
    return {
      parts: assets
        .filter((a) => seen.some((prefix) => a.key.startsWith(prefix)))
        .map(({ key }) => ({
          key,
          painted: zoom * ART_PER_RIG_UNIT,
          setShare: (share) => pixels.setShare(key, share),
        })),
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render(
        { order, held, speed, mood, crest, lean },
        x,
        y,
        now,
        scale,
        alpha,
      ) {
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
        if (lean) rig.root.rotation += (lean * Math.PI) / 180;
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
