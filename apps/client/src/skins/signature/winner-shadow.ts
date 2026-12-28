import {
  BATTLE_SHADOW_FLAT,
  SHADOW_ALPHA,
  SHADOW_HALF,
  shadowShade,
} from "../../battle/fighter-shadow";
import { FOOTPRINT, MENU_GROUND_FLAT } from "../../ground";
import type { G, Stage } from "./shapes";

/** A fight draws its fighters at this scale (arena-scene.ts). */
const BATTLE_SCALE = 0.7;
const COLOR = 0x081f19;

/** Half its width in the fighter's own units, and its height over its width, seen from `flat`. */
function sizeOn(flat: number) {
  return flat === MENU_GROUND_FLAT
    ? { half: FOOTPRINT / 2, flat }
    : { half: SHADOW_HALF / BATTLE_SCALE, flat: BATTLE_SHADOW_FLAT };
}

/**
 * The fighter's own shadow, for a scene that lays a floor of its own (ice, a
 * pool, a dance floor) over the court's: that floor hides the real shadow,
 * so this puts the same one back on top, the same size, plane and soft rim
 * (fighter-shadow.ts; on the menus' stages, ground.ts). A scene without a
 * floor draws none: the court's shadow is still there.
 */
export function winnerShadow(g: G, s: Stage, flat: number, shown: number) {
  if (shown <= 0) return;
  const size = sizeOn(flat),
    steps = 8;
  // Rings from the rim inward, each adding what the fade gains there.
  let laid = 0;
  for (let i = 0; i < steps; i++) {
    const r = 1 - i / (steps * 3),
      want = SHADOW_ALPHA * shown * shadowShade(r - 1 / (steps * 6)),
      add = (want - laid) / (1 - laid),
      wide = 2 * size.half * r * s.sc;
    g.fillStyle(COLOR, add).fillEllipse(
      s.x,
      s.floor,
      wide,
      wide * size.flat,
      28,
    );
    laid = want;
  }
}
