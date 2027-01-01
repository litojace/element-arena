// The fires one fight can have: its fighters', in their skins' colors, and its
// boss's. Made behind the loading screen.
import type { Snapshot } from "@arena/shared";
import type { BattleQuality } from "../battle-quality";
import { performers } from "../battle/scene-draw";
import { LANTERN_FIRE } from "../boss-skills/lumiwick/palette";
import type { Fx } from "../fx-engine";
import { coldFire } from "../skill-fx/duskveil/cold-flame";
import { prepareFires } from "./fire-sheet";
import { COALS, FIRE, fireTones, type FireTones } from "./tones";

/**
 * About the most pictures of fire on one frame: three blasts of Chestnut Storm
 * at once. A fuller one makes a few more, of the same texture.
 */
const PICTURES = 160;
/** Tornadoes that may burn at once: each is one strip (wound.ts). */
const STRIPS = 2;
/** What each champion that burns can set alight, in a color of its own. */
const FIRES: Partial<Record<string, (color: number) => FireTones[]>> = {
  // Its ultimate burns as the sun does, whatever it wears.
  cindrake: (color) => [FIRE, fireTones(color, "molten")],
  pyranda: (color) => [COALS, fireTones(color, "coals")],
  duskveil: (color) => [coldFire(color)],
};

/** Every fire this fight can have. */
export const firesOf = (state: Snapshot): FireTones[] => [
  ...performers(state).flatMap(
    ({ champion, color }) => FIRES[champion]?.(color) ?? [],
  ),
  ...(state.raid?.boss === "emberwing" ? [LANTERN_FIRE] : []),
];
/** In a scene's create, and when somebody new comes in. */
export function prepareFightFire(
  fx: Fx,
  state: Snapshot,
  level: BattleQuality,
) {
  const fires = firesOf(state);
  if (!fires.length) return;
  prepareFires(fx.scene, fires, level);
  fx.preparePictures(PICTURES);
  fx.prepareStrips(STRIPS);
}
