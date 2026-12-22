/** A champion in a comic: the game's own rig (animation/rig.ts). */
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../../animation/assets";
import { FighterRig } from "../../../animation/rig";
import type { SkinLook } from "../../../creature-design";
import { poseFor } from "../comic-actors";
import { FIGURE_MIDDLE, tiltOf, type ComicRig, type RigMaker } from "./guest";

/** Longer than sitting down takes (animation/champion-sits.ts). */
const SEATED_MS = 1000;

export const championRig =
  (champion: CharacterId, skin: SkinLook | null): RigMaker =>
  (scene, depth): ComicRig => {
    const rig = new FighterRig(scene, champion, rigAssets(champion, skin));
    rig.setDepth(depth);
    let drawn = false;
    return {
      trigger: (move, now, ms) => {
        rig.trigger(move, now, ms);
      },
      render({ order, held, speed, mood }, x, y, now, scale, alpha) {
        // Seated as the panel opens: it sits already, it doesn't sit down.
        if (!drawn && held === "sit")
          rig.controller.trigger("sit", now - SEATED_MS, 0);
        drawn = true;
        rig.root.setScale(scale);
        rig.render(poseFor(order, held, speed, mood), x, y, now, alpha, false);
        const tilt = tiltOf(order);
        if (tilt) rig.turn({ x, y: y - FIGURE_MIDDLE * scale }, tilt);
      },
      destroy: () => rig.destroy(),
    };
  };
