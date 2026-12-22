/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import type { RigPixels } from "../../../animation/rig-raster";
import type { SkinLook } from "../../../creature-design";
import { poseFor } from "../comic-actors";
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

export const championRig =
  (
    champion: CharacterId,
    skin: SkinLook | null,
    { pixels, zoom }: ChampionArt,
  ): RigMaker =>
  (scene, depth, order): ComicRig => {
    const assets = rigAssets(champion, skin);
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
      destroy: () => rig.destroy(),
    };
  };
