import { mix } from "../fx-timing";
import { arc, solidShape, type G, type Stage } from "../signature/shapes";
import { rune, runes, STONE, type Place, type Uv } from "./void-stone";
import type { VoidTone } from "./void-tone";

/** The way through: a pointed arch. */
export const HALF = 50,
  SPRING = 82,
  APEX = 146;
/** Its curve from the foot to the point, on the right. */
export const CURVE: Uv[] = Array.from({ length: 9 }, (_, i) => {
  const k = i / 8;
  return [
    HALF * Math.cos((k * Math.PI) / 2) ** 0.8,
    mix(SPRING, APEX, Math.sin((k * Math.PI) / 2) ** 1.15),
  ];
});
/** One door on its hinge: `open` 0 shut to 1 swung toward us. */
export function door(
  g: G,
  s: Stage,
  at: Place,
  way: number,
  open: number,
  lit: number,
  tone: VoidTone,
  plain: boolean,
) {
  const turn = open * 2.3,
    c = Math.cos(turn),
    near = Math.sin(turn),
    // From the hinge, `u` 0 at the hinge to 1 at the edge.
    m = (l: Uv[]) =>
      l.map(([u, v]) => {
        const k = 1 - u / HALF;
        return at(
          way * (HALF - HALF * k * c),
          v * (1 + 0.1 * near * k) - 7 * near * k,
        );
      });
  if (Math.abs(c) < 0.03) return;
  const leaf: Uv[] = [[0, 0], [HALF, 0], ...CURVE.slice(0, 9)];
  solidShape(g, m(leaf), c < 0 ? STONE.base : 0x2c2a3f, STONE.ink, 1.5 * s.u);
  if (c < 0) {
    // Its inner face, lit by what it opened on.
    g.fillStyle(way > 0 ? STONE.shade : STONE.lit).fillPoints(
      m([
        [34, 4],
        [48, 4],
        [47, 84],
        [36, 112],
        [34, 108],
      ]),
      true,
    );
    g.lineStyle(2.4 * s.u, tone.rune, 0.9).strokePoints(
      m([
        [8, 8],
        [42, 8],
        [42, 84],
        [30, 106],
        [8, 122],
      ]),
      true,
      true,
    );
    if (!plain)
      runes(
        g,
        s,
        (u, v) => m([[u, v]])[0],
        [
          ...rune(2, 24, 30, 1.7),
          ...rune(3, 24, 58, 1.7),
          ...rune(4, 22, 88, 1.7),
        ],
        1,
        tone,
        0.9,
      );
    return;
  }
  // Iron bands, and the half of the seal it carries.
  for (const v of [16, 58, 96])
    (g.lineStyle(4.4 * s.u, STONE.ink).strokePoints(
      m([
        [1, v],
        [v > 90 ? 44 : 49, v],
      ]),
    ),
      g.lineStyle(2.4 * s.u, STONE.lit).strokePoints(
        m([
          [1, v + 0.6],
          [v > 90 ? 44 : 49, v + 0.6],
        ]),
      ));
  for (const r of plain ? [26] : [26, 20]) {
    const half = arc(
      { x: 0, y: 104 },
      r,
      r,
      -Math.PI / 2,
      Math.PI / 2,
      plain ? 10 : 14,
    ).map((p): Uv => [Math.max(0, p.x), p.y]);
    g.lineStyle(3.4 * s.u, STONE.ink, 0.8).strokePoints(m(half));
    if (lit > 0) {
      g.lineStyle(4.4 * s.u, tone.rune, 0.5 * lit).strokePoints(m(half));
      g.lineStyle(1.7 * s.u, tone.hot, lit).strokePoints(m(half));
    }
  }
  // Half of the seal's gem: whole while the doors are shut.
  if (lit > 0)
    for (const [size, color] of [
      [1, tone.rune],
      [0.6, tone.hot],
    ])
      g.fillStyle(color, lit).fillPoints(
        m([
          [0, 104 + 9 * size],
          [6 * size, 104],
          [0, 104 - 9 * size],
        ]),
        true,
      );
  runes(
    g,
    s,
    (u, v) => m([[u, v]])[0],
    [...rune(2, 24, 74), ...rune(0, 24, 38)],
    lit,
    tone,
    0.9,
  );
}
