import type { CharacterId } from "@arena/shared";
import { fighterBox } from "../animation/fighter-box";
import type { SkinLook } from "../creature-design";
import { STAGE_RINGS } from "../stage-light";
import type { StageBox } from "../shop-stage-camera";
import { EFFECT_BOXES } from "./effect-boxes";
import { ownScene } from "./own-scene";
import type { PieceSlot } from "./still-piece";

/** The box round every one of `boxes`. */
function roundAll(boxes: readonly StageBox[]): StageBox {
  const most = (side: keyof StageBox) => Math.max(...boxes.map((b) => b[side]));
  return {
    left: most("left"),
    right: most("right"),
    up: most("up"),
    down: most("down"),
  };
}

/**
 * All the Shop's stage shows while `champion` plays its entrance or victory:
 * the fighter through its whole move, the rings it stands on, and the scene it
 * wears there or its skin brings (own-scene.ts), from how far each was
 * measured to reach. Undefined at rest: nothing plays.
 */
export function sceneBox(
  action: string,
  champion: CharacterId,
  look: Partial<Record<PieceSlot, string | null>>,
  skin?: SkinLook | null,
): StageBox | undefined {
  if (action !== "entrance" && action !== "victory") return undefined;
  const worn = look[action],
    id = worn ?? ownScene(action, skin?.skin)?.id,
    scene = id ? EFFECT_BOXES[id] : undefined;
  return roundAll([
    fighterBox(champion, skin, action, worn),
    STAGE_RINGS,
    ...(scene ? [scene] : []),
  ]);
}
