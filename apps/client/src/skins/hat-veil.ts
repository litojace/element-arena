import { redesignOf } from "../champion-redesign/registry";
import { curveThrough, headSpan, type Cone } from "./head-fit";
import type { Kit } from "./modern-designs";

type Point = [number, number];
const r1 = (v: number) => Math.round(v * 10) / 10;

/** How far off the head the gauze hangs, and how long it is. */
const EASE = 3;
const LENGTH = 27;

/**
 * A veil of thin gauze on a cone hat's brim, for a redesigned head: it hangs
 * from the rear half of the rim, follows the head's own outline and ends in a
 * curved hem with a few soft folds. From the front it is behind the head.
 * Null on today's bodies.
 */
export function brimVeil(
  k: Pick<Kit, "id" | "side" | "back" | "path" | "line">,
  cone: Cone,
) {
  if (!redesignOf(k.id)) return null;
  if (!k.side && !k.back) return "";
  const from = cone.y + 1,
    hem = from + LENGTH;
  const edge = (side: 0 | 1): Point[] =>
    Array.from({ length: 6 }, (_, i) => {
      const y = from + (LENGTH * i) / 5;
      const out = headSpan(k, y)[side] + (side ? EASE : -EASE);
      const rim = cone.x + (side ? 1 : -1) * (cone.w - 3);
      // It leaves the rim and settles on the head.
      return [
        r1(i ? out : side ? Math.max(rim, out) : Math.min(rim, out)),
        r1(y),
      ];
    });
  // The two sides it hangs between: in profile the back of the head, and a line behind the ear.
  const rear = k.side < 0 ? 1 : 0;
  const near: Point[] = edge(rear);
  const far: Point[] = k.back
    ? edge(rear ? 0 : 1)
    : near.map(([, y], i) => [r1(cone.x - k.side * (6 + i * 1.6)), y]);
  const [ax] = near[5],
    [bx] = far[5];
  const at = (t: number) => ax + (bx - ax) * t;
  const sag = k.back ? 9 : 5;
  const low = (t: number) => r1(hem + sag * 4 * t * (1 - t));
  const outline =
    curveThrough(near) +
    `Q${r1(at(0.25))} ${r1(low(0.25) + 2)} ${r1(at(0.5))} ${low(0.5)}Q${r1(at(0.75))} ${r1(low(0.75) + 2)} ${bx} ${hem}` +
    curveThrough([...far].reverse()).replace("M", "L") +
    "Z";
  const folds = (k.back ? [0.2, 0.4, 0.6, 0.8] : [0.3, 0.64])
    .map((t) => {
      const top = near[0][0] + (far[0][0] - near[0][0]) * t;
      return `M${r1(top)} ${from + 5}Q${r1((top + at(t)) / 2 + 1.5)} ${from + LENGTH / 2} ${r1(at(t))} ${low(t) - 2}`;
    })
    .join("");
  return (
    k.path(outline, "#ffffff4d", "#ffffffb0", 1) +
    k.line(folds, "#ffffff70", 1.1)
  );
}
