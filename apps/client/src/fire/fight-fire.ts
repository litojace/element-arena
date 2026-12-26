// The fires one fight can have: its fighters', in their skins' colors, and its
// boss's. Made behind the loading screen.
import type { Snapshot } from "@arena/shared";
import type { BattleQuality } from "../battle-quality";
import { skillColorOf } from "../battle/scene-draw";
import { LANTERN } from "../boss-skills/lumiwick/palette";
import type { Fx } from "../fx-engine";
import { fireTones, type FireTones } from "../ultimate-fx/flames";
import { prepareFire } from "./fire-sheet";

/** The most pictures of fire a frame of a fight shows at once. */
const PICTURES = 96;
/** Lumiwick's: a candle's, on lantern light. */
export const LANTERN_FIRE: FireTones = {
  ink: LANTERN.line,
  deep: LANTERN.flame[0],
  body: LANTERN.flame[1],
  gold: LANTERN.flame[2],
  pale: LANTERN.flame[3],
};
const BURNS = new Set(["cindrake", "pyranda"]);

/** In a scene's create. */
export function prepareFightFire(
  fx: Fx,
  state: Snapshot,
  level: BattleQuality,
) {
  prepareFire(
    fx.scene,
    [
      ...state.players
        .filter((p) => BURNS.has(p.character))
        .flatMap((p) => {
          const color = skillColorOf(p);
          return color === undefined ? [] : [fireTones(color)];
        }),
      ...(state.raid?.boss === "emberwing" ? [LANTERN_FIRE] : []),
    ],
    level,
  );
  fx.preparePictures(PICTURES);
}
