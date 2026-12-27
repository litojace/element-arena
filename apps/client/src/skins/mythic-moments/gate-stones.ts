import { easeIn, easeOut, mix, span } from "../fx-timing";
import { aboveFloor } from "../signature/pens";
import {
  contactShadow,
  solidShape,
  TAU,
  type G,
  type Stage,
} from "../signature/shapes";
import { placed, rune, runes, standing, STONE, type Uv } from "./void-stone";
import type { VoidTone } from "./void-tone";

/** Where each stands, on the floor behind the fighters beside it. */
const FOOT = { x: 142, y: -15 };
/** The ring its chain is held by, on its face toward the gate. */
const RING: Uv = [-7, 62];
export const anchorRing = (way: number) => ({
  x: way * (FOOT.x + RING[0]),
  y: FOOT.y - RING[1],
});

/** From the gate's side (left) round to the far one. */
const OUTLINE: Uv[] = [
  [-23, 0],
  [-20, 12],
  [-18, 66],
  [-10, 82],
  [3, 94],
  [15, 78],
  [18, 50],
  [21, 10],
  [23, 0],
];

/** The two standing stones that hold the gate's chains: they rise with it, lean
 *  in as the chains strain and rock back as they burst (`burst`, s). */
export function anchors(
  g: G,
  s: Stage,
  t: number,
  burst: number,
  lit: number,
  tone: VoidTone,
  plain: boolean,
) {
  const up = easeOut(span(t, 0.08, 0.36)) * (1 - easeIn(span(t, 2.08, 2.5)));
  if (up <= 0) return;
  const freed = t - burst,
    // Radians toward the gate.
    lean =
      freed < 0
        ? 0.05 * span(t, 0.42, burst)
        : mix(-0.05, 0.05, Math.exp(-freed * 9) * Math.cos(freed * 16)),
    pen = aboveFloor(g, s.at({ x: 0, y: FOOT.y + 1 }).y);
  for (const way of [-1, 1]) {
    const foot = { x: way * FOOT.x, y: FOOT.y + (1 - up) * 100 },
      stone = standing(s, foot, -way * lean),
      m = (l: Uv[]) =>
        placed(
          stone,
          l.map(([u, v]): Uv => [way * u, v]),
        );
    contactShadow(g, s, { x: way * FOOT.x, y: FOOT.y, w: 27 }, up);
    solidShape(pen, m(OUTLINE), STONE.base, STONE.ink, 1.8 * s.u);
    // Light from the upper left, on both alike.
    const side: Uv[] = [
      [9, 1],
      [7, 50],
      [3, 91],
      [14, 77],
      [17, 50],
      [20, 10],
      [21, 1],
    ];
    pen.fillStyle(way < 0 ? STONE.lit : STONE.shade).fillPoints(m(side), true);
    pen.fillStyle(way < 0 ? STONE.shade : STONE.lit).fillPoints(
      m([
        [-21, 1],
        [-18, 12],
        [-16, 65],
        [-9, 80],
        [2, 91],
        [-3, 78],
        [-9, 62],
        [-11, 12],
        [-12, 1],
      ]),
      true,
    );
    if (!plain)
      for (const crack of [
        [
          [20, 34],
          [10, 30],
          [4, 22],
        ],
        [
          [-18, 30],
          [-9, 26],
        ],
      ] as Uv[][])
        pen.lineStyle(1.1 * s.u, STONE.ink, 0.8).strokePoints(m(crack));
    runes(
      pen,
      s,
      (u, v) => stone(way * u, v),
      [
        ...rune(4, -1, 44),
        ...rune(0, -1, 27),
        ...(plain ? [] : rune(2, 0, 11, 0.8)),
      ],
      lit,
      tone,
    );
    const ring = Array.from({ length: 14 }, (_, i): Uv => {
      const a = (i / 14) * TAU;
      return [RING[0] + 5.5 * Math.cos(a), RING[1] + 6 * Math.sin(a)];
    });
    for (const [wide, color] of [
      [5, STONE.ink],
      [2.4, STONE.lit],
    ])
      pen.lineStyle(wide * s.u, color).strokePoints(m(ring), true, true);
  }
}
