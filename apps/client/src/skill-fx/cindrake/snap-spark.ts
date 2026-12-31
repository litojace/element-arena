import type { FireTones } from "../../fire/tones";
import type { G } from "../../fx-kits";
import type { Pt } from "../../ultimate-fx/solids";

/** Four points of light, the long ones along `way`; `size` from its middle (px). */
export function snapSpark(
  g: G,
  at: Pt,
  way: number,
  size: number,
  tones: FireTones,
) {
  if (size < 0.5) return;
  const star = (r: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const far = r * (i % 2 ? 0.28 : i % 4 ? 0.7 : 1),
        to = way + (i * Math.PI) / 4;
      return { x: at.x + Math.cos(to) * far, y: at.y + Math.sin(to) * far };
    });
  g.fillStyle(tones.gold, 1).fillPoints(star(size), true);
  g.fillStyle(tones.pale, 1).fillPoints(star(size * 0.6), true);
}
