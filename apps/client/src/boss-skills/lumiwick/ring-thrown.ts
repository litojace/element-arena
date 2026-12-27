// A Lumiwick whose fire is on its head throws its Flame Ring from there: its
// flames fly out of its hair, behind it so its face stays clear, and come down
// where the wreath starts to run.
import { lumiwickPoints } from "../../lumiwick-attack-fx";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawFlame } from "./lantern";

/** How long they fly (s), and how far out they come down (px). */
const FLIES = 0.26,
  LANDS = 96;
export function drawThrown(stage: Stage, { cast, age }: Landing) {
  const fire = lumiwickPoints(stage.fx.scene)?.fire;
  if (!fire || age >= FLIES) return;
  const k = clamp(age / FLIES),
    count = stage.low ? 6 : 12,
    high = cast.y - fire.y;
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * TAU,
      far = LANDS * easeOut(k);
    drawFlame(
      stage,
      mix(fire.x, cast.x, k) + Math.cos(a) * far,
      cast.y + Math.sin(a) * far * 0.6,
      mix(high, 0, k * k) + 8 * Math.sin(k * Math.PI),
      {
        size: 0.7,
        lean: Math.cos(a) * 1.1 * (1 - k),
        alpha: smooth(k * 6) * smooth((1 - k) * 5),
        depth: stage.behindBoss(),
        seed: i,
      },
    );
  }
}
