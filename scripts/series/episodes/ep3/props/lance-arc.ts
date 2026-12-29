/** Static Lance off the tail and up into the neon cat: one arc, white at its
 *  heart, with a few thin branches that end in the air. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { upright, type Thing } from "../roof/placed-art";

const DENSE = 3,
  ROOM = 60,
  STEPS = 26;
/** From the outside in: how wide, in cm, and how strong. */
const STROKES = [
  ["#5cc8ff", 74, 0.07],
  ["#5cc8ff", 42, 0.13],
  ["#8fdcff", 22, 0.3],
  ["#2f7fd0", 9.4, 1],
  ["#bdf0ff", 6.6, 1],
  ["#ffffff", 3.4, 1],
] as const;
type Spot = readonly [number, number];

/** Both ends in one plane; `high`: how far it bows up over the line between;
 *  `strong`: 0 gone to 1 all of it, as it comes and fades. */
export function lanceArc(
  from: Place,
  to: Place,
  high: number,
  strong = 1,
): Thing {
  const x0 = Math.min(from.x, to.x),
    top = Math.max(from.up, to.up) + high,
    foot = Math.min(from.up, to.up),
    w = Math.abs(to.x - from.x) * CM + 2 * ROOM,
    h = (top - foot) * CM + 2 * ROOM,
    { canvas, c } = newCanvas(w * DENSE, h * DENSE),
    luck = rng(23);
  const pen = ({ x, up }: { x: number; up: number }): Spot => [
    (x - x0) * CM + ROOM,
    (top - up) * CM + ROOM,
  ];
  const a = pen(from),
    b = pen(to),
    over: Spot = [
      (a[0] + b[0]) / 2,
      Math.min(a[1], b[1]) - high * CM * 0.9 + ROOM * 0.2,
    ];
  const line = Array.from({ length: STEPS + 1 }, (_, i): Spot => {
    const k = i / STEPS,
      off = i % STEPS ? 13 * (luck() * 2 - 1) : 0,
      on = (n: 0 | 1) =>
        (1 - k) ** 2 * a[n] + 2 * k * (1 - k) * over[n] + k ** 2 * b[n];
    return [on(0) + off * 0.6, on(1) + off];
  });
  const branches = [6, 12, 18].map((i): Spot[] => {
    const [x, y] = line[i],
      side = luck() < 0.5 ? -1 : 1;
    return [
      [x, y],
      [x - 14, y + side * 17],
      [x - 20, y + side * 25],
      [x - 40, y + side * 39],
    ];
  });
  c.scale(DENSE, DENSE);
  c.lineCap = c.lineJoin = "round";
  const stroke = (spots: readonly Spot[], size: number) => {
    for (const [color, wide, alpha] of STROKES) {
      c.globalAlpha = alpha * strong;
      c.strokeStyle = color;
      c.lineWidth = wide * size;
      c.beginPath();
      for (const it of spots) c.lineTo(...it);
      c.stroke();
    }
  };
  for (const it of branches) stroke(it, 0.42);
  stroke(line, 1);
  return (lens) => [
    upright(
      lens,
      { canvas, x: -ROOM, y: -ROOM, w, h },
      { at: { x: x0, y: from.y, up: top }, own: 1.25, moves: true, layer: 5 },
    ),
  ];
}
