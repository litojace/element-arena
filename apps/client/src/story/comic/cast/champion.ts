/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import { seatedAssets } from "../../../animation/seat-cloth";
import type { RigPixels } from "../../../animation/rig-raster";
import { poseFor, type PoseOrder } from "../comic-actors";
import { glassesOnChampion } from "./champion-glasses";
import { emptyHandedAssets } from "./empty-hands";
import { singedAssets } from "./singed-yuzu";
import {
  ART_PER_RIG_UNIT,
  FIGURE_MIDDLE,
  tiltOf,
  type ComicRig,
  type RigMaker,
} from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

/** Its parts' pixels, and how many of them an art unit is. */
export interface ChampionArt {
  pixels: RigPixels;
  zoom: number;
}

/** What of a pose its textures depend on. */
type Look = Pick<PoseOrder, "skin" | "emptyHands" | "singed">;

/** Its own look, or its skin, with what a comic changes in the drawing. */
function drawnAssets(champion: CharacterId, look: Look) {
  if (look.emptyHands) return emptyHandedAssets(champion);
  if (look.singed) return singedAssets(champion);
  return rigAssets(champion, look.skin);
}
/** The textures a pose's champion is drawn with. */
export const championAssets = (champion: CharacterId, look: Look) => {
  const own = drawnAssets(champion, look);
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

/** The rig keeps the drawing it was given: a pose has no skin for that. */
class RedrawnRig extends FighterRig {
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
    const Rig = look.emptyHands || look.singed ? RedrawnRig : FighterRig;
    const rig = new Rig(scene, champion, assets);
    rig.setDepth(depth);
    let drawn = false;
    const seen = facingKey(champion, order.facing);
    const worn = glassesOnChampion(champion, order.facing, look.skin);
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
      glassesOn() {
        const over = worn && rig.picture(worn.part);
        if (!over) return [];
        const c = Math.cos(over.rotation),
          s = Math.sin(over.rotation);
        return worn.at.map(({ x, y, flip }) => ({
          over,
          x: over.x + c * x - s * y,
          y: over.y + s * x + c * y,
          rotation: over.rotation,
          width: worn.width,
          flip,
        }));
      },
      destroy: () => rig.destroy(),
    };
  };
