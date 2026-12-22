/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type { CharacterId } from "@arena/shared";
import {
  partLayout,
  rigAssets,
  skinSuffix,
  type RigAsset,
} from "../../../animation/assets";
import { measuredBox } from "../../../animation/rig-bounds";
import { FighterRig } from "../../../animation/rig";
import { seatedAssets } from "../../../animation/seat-cloth";
import type { RigPixels } from "../../../animation/rig-raster";
import type { SkinLook } from "../../../creature-design";
import { poseFor, type PoseOrder } from "../comic-actors";
import { emptyHandedAssets } from "./empty-hands";
import { FIGURE_MIDDLE, tiltOf, type ComicRig, type RigMaker } from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

/** The rig draws its art at half size (rig.ts): art units a rig unit. */
const ART_PER_RIG_UNIT = 2;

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

/** Of a champion's textures, those the rig draws facing `facings`. (It is
 *  made facing down, whatever way it then turns.) */
export const facingAssets = (
  assets: readonly RigAsset[],
  champion: CharacterId,
  facings: ReadonlySet<PoseOrder["facing"]>,
) => {
  const seen = [...new Set(["down", ...facings])].map((f) =>
    facingKey(champion, f),
  );
  return assets.filter((a) => seen.some((key) => a.key.startsWith(key)));
};
/** How its textures' keys start, facing one way (assets.ts, rigKey). */
const facingKey = (champion: CharacterId, facing: string) =>
  `rig-${champion}-${facing}-`;

/**
 * Where a champion's eyes are, from its measured look: their middle from the
 * joint its eyes turn on, and how wide they are from the front, in rig units.
 */
export function eyesOf(
  champion: CharacterId,
  facing: PoseOrder["facing"],
  skin: SkinLook | null,
) {
  const look = champion + skinSuffix(champion, skin);
  const seen = measuredBox(look, facing, "eyes"),
    front = measuredBox(look, "down", "eyes");
  if (!seen || !front) return undefined;
  const { box, originX, originY } = partLayout(champion, "eyes", facing, skin);
  const [x, y, w, h] = seen;
  return {
    x: (x + w / 2 - (box[0] + originX * box[2])) / ART_PER_RIG_UNIT,
    y: (y + h / 2 - (box[1] + originY * box[3])) / ART_PER_RIG_UNIT,
    width: front[2] / ART_PER_RIG_UNIT,
  };
}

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
    const seen = facingKey(champion, order.facing);
    const eyes = eyesOf(champion, order.facing, look.skin);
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
      render(
        { order, held, speed, mood, crest, reach },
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
        rig.root.setScale(order.mirrored ? -scale : scale, scale);
        rig.render(
          poseFor(order, held, speed, mood, crest, reach),
          x,
          y,
          now,
          alpha,
          false,
        );
        const tilt = tiltOf(order);
        if (tilt) rig.turn({ x, y: y - FIGURE_MIDDLE * scale }, tilt);
      },
      eyes() {
        const image = rig.picture("eyes");
        if (!eyes || !image) return undefined;
        const c = Math.cos(image.rotation),
          s = Math.sin(image.rotation);
        return {
          image,
          x: image.x + c * eyes.x - s * eyes.y,
          y: image.y + s * eyes.x + c * eyes.y,
          rotation: image.rotation,
          width: eyes.width,
          view: order.facing === "down" ? "front" : "side",
          flip: order.facing === "right",
        };
      },
      destroy: () => rig.destroy(),
    };
  };
