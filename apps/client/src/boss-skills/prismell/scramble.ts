// The mirrors about to turn: small rose gems leave its shell for each of them,
// one after another, for as long as they flash.
import { PRISMATAIL } from "../../../../../packages/shared/src/raid-prismatail";
import { clamp, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { shellOf } from "./glass";

const ROSE = 0xff8fc8;
export function drawScramble(stage: Stage) {
  // The mirrors flash all the same.
  if (stage.calm) return;
  const { top } = shellOf(stage),
    { boss, low } = stage;
  for (const m of stage.state.raid!.mirrors ?? []) {
    if (!m.scrambleAt || m.scrambleAt <= stage.time || boss.hp <= 0) continue;
    const since = PRISMATAIL.scramble.warn - (m.scrambleAt - stage.time);
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const u = clamp((since - i * 0.26) / 0.62);
      if (u <= 0 || u >= 1) continue;
      stage.put(
        `gem-${Math.floor(u * 12) % 4}`,
        mix(top.x, m.x, u),
        mix(boss.y, m.y, u),
        mix(boss.y - top.y, 34, u) + 50 * Math.sin(u * Math.PI),
        {
          scale: 0.4,
          tint: ROSE,
          turn: u * 5,
          alpha: smooth(u * 6) * smooth((1 - u) * 5),
          clear: true,
        },
      );
    }
  }
}
