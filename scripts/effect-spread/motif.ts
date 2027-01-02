import type { CharacterId } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { HEAD_TOP_ART, rigPoint } from "../../apps/client/src/animation/assets";
import { stageLift } from "../../apps/client/src/fighter-art";
import { MENU_GROUND_FLAT, STAGE_FLOOR_Y } from "../../apps/client/src/ground";
import type { StageBox } from "../../apps/client/src/shop-stage/held-box";
import {
  drawMotif,
  EPIC_SIGNATURES,
  signatureFrame,
} from "../../apps/client/src/skins/epic-signature-fx";
import { legendMoments } from "../../apps/client/src/skins/legend-moments/index";
import { MOTIF_MS } from "../../apps/client/src/skins/motif-cue";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { drawnBox, FRAME, wholeBox } from "./measure";

/**
 * The champion's own motif, which some skins summon with every entrance and
 * victory, whichever scene plays (legend-moments/, `summonsMotif`): the box
 * round all it draws while its champion stands still.
 */

/** It is out a little under two seconds, but turns on the game's clock, which
 *  may be anywhere: this long shows all of its turns. */
const TURNS = (3 * MOTIF_MS) / 1000;

export const motifSkins = CHAMPION_SKINS.filter(
  ({ id }) => EPIC_SIGNATURES[id] && legendMoments(id)?.summonsMotif,
);

export function measureMotif(skin: string, champion: CharacterId): StageBox {
  const sig = EPIC_SIGNATURES[skin],
    headY =
      rigPoint("head", 100, HEAD_TOP_ART).y -
      stageLift(champion, STAGE_FLOOR_Y) / 2;
  const { left, right, up, down } = wholeBox(
    drawnBox(TURNS, ({ g }, t) => {
      const ctx: FxContext = {
        g: g as never,
        under: g as never,
        emit: () => {},
        chance: () => false,
        x: 0,
        y: 0,
        headX: 0,
        headY,
        standing: WORLD_ART.fighterFeet - headY,
        sc: 1,
        now: t * 1000,
        dt: FRAME,
        angle: Math.PI / 2,
        flat: MENU_GROUND_FLAT,
        ambient: true,
        moving: false,
        dashing: false,
        hurt: false,
        defeated: false,
        greeting: false,
        celebrating: false,
        knockedOut: false,
        ultimate: false,
      };
      drawMotif(sig, signatureFrame(ctx, sig), 1);
    }),
  );
  return { left, right, up, down };
}
