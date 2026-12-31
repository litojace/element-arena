import type Phaser from "phaser";
import type { Pt } from "../ultimate-fx/solids";
import { breath, lane, withLamp } from "./lamp";
import type { LightSource } from "./tones";

/** Half the width of a live line's light, and how bright it is. */
const LINE = { r: 46, power: 0.7 };
/**
 * Light on the floor under a live line the scene draws itself: Lightning
 * Rod's current, Live Wire's cable, Sunlink's ribbon. `lit` is how much of it
 * there is, `from` and `to` its ends on the floor.
 */
export function litLine(
  scene: Phaser.Scene,
  source: LightSource,
  color: number,
  from: Pt,
  to: Pt,
  lit: number,
) {
  if (lit > 0.02)
    withLamp(scene, source, color, (lamp) =>
      lane(lamp, from, to, LINE.r, LINE.power * lit * breath(lamp.fx, 3, 0.2)),
    );
}
