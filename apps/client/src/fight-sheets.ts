// The painted sheets a fight's skills draw from: fire, and the storm cloud's
// fog. The scene loads and prepares them here, whatever they are.
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import type { BattleQuality } from "./battle-quality";
import { prepareFightFire } from "./fire/fight-fire";
import { queueFireSheets } from "./fire/fire-sheet";
import type { Fx } from "./fx-engine";
import { prepareStormFog, queueStormFog } from "./storm-fog/sheet";

/** In a scene's preload. */
export function queueFightSheets(scene: Phaser.Scene) {
  queueFireSheets(scene);
  queueStormFog(scene);
}
/** In a scene's create, and when somebody new comes in. */
export function prepareFightSheets(
  fx: Fx,
  state: Snapshot,
  level: BattleQuality,
) {
  prepareFightFire(fx, state, level);
  prepareStormFog(fx, state, level);
}
