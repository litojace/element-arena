import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { fireTones } from "../../fire/tones";
import { fxFor } from "../../fx-engine";
import type { Follow, Shot } from "../../fx-kits";
import { flameStroke, reachLine } from "./flame-stroke";

/** One claw's mark: how far out it runs and how much of the arc it cuts, both
 * as shares of the reach, how wide it is (px) and how far behind the first. */
interface Claw {
  out: number;
  arc: number;
  wide: number;
  late: number;
}
/** They shed their embers at this share of it. */
const SHEDS = 0.35;

/**
 * A swipe of flaming claws, the marks side by side; the first runs round the
 * true edge of the reach. They cut across fast, then the whole swipe stands a
 * moment, so it is seen in a crowd, and fades. `lasts` in ms.
 */
export const clawSwipe = (lasts: number, claws: readonly Claw[]) =>
  function swipe(
    scene: Phaser.Scene,
    a: Ability,
    x: number,
    y: number,
    angle: number,
    color: number,
    shot: Shot,
    at?: Follow,
  ) {
    const fx = fxFor(scene),
      tones = fireTones(color, "molten"),
      spread = Math.acos(a.arc ?? 0.2),
      // Over its shoulder and down, whichever way it faces.
      turn = Math.cos(angle) < 0 ? -1 : 1,
      end = angle + turn * spread * 0.8;
    let shed = false;
    shot(lasts, (k) =>
      // Last on the ground's layer: over the painted zones, and under every
      // fighter and every warning line.
      fx.afterFighters(() => {
        const me = at?.() ?? { x, y },
          alpha = smoothstep(0, 0.07, k) * (1 - smoothstep(0.62, 1, k));
        if (!shed && k > SHEDS) {
          shed = true;
          fx.burst({
            x: me.x + Math.cos(end) * a.range * 0.94,
            y: me.y + Math.sin(end) * a.range * 0.94,
            z: 4,
            count: 2,
            kind: "ember",
            color: [tones.gold, tones.body],
            speed: [50, 110],
            angle: end + turn * 1.2,
            spread: 0.5,
            up: [40, 90],
            life: [0.16, 0.24],
            size: [1.2, 1.8],
            grav: 200,
          });
        }
        reachLine(
          fx.ground,
          { me, reach: a.range, angle, spread },
          tones,
          alpha,
        );
        for (const s of claws) {
          const way = (u: number) =>
            angle + turn * spread * s.arc * (2 * u - 1);
          flameStroke(
            fx.ground,
            {
              me,
              reach: a.range * s.out,
              tail: way(fx.reduced ? 0.04 : 0.55 * smoothstep(0.35, 1, k)),
              head: way(
                fx.reduced
                  ? 0.96
                  : 0.3 + 0.7 * smoothstep(-0.12, 0.32, k - s.late),
              ),
              wide: s.wide,
              alpha,
            },
            tones,
          );
        }
      }),
    );
  };
