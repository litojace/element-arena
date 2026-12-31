import { hash, leave, mix, pop, span } from "../fx-timing";
import {
  curveAt,
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/** Ripe rice springing up where the Golden Buffalo stamps
 *  (golden-buffalo.ts): bent stalks, heavy ears, a blade or two at the foot. */
const STALK = { ink: 0x5b5410, base: 0xa8b53a, shade: 0x7c8a26 };
const GRAIN = { ink: 0x7a4408, base: 0xffcf4a, lit: 0xfff2b0 };

/** Every stalk: where it stands, how tall, which way its ear hangs. */
interface Stalk {
  x: number;
  y: number;
  tall: number;
  way: number;
}
const EACH_SIDE = 7;
export const RICE: Stalk[] = [-1, 1].flatMap((way) =>
  Array.from({ length: EACH_SIDE }, (_, i) => ({
    x: way * mix(way < 0 ? 58 : 50, 102, i / (EACH_SIDE - 1)),
    y: 3 + 5 * hash(i * 7 + way),
    tall: mix(34, 52, hash(i * 3 + 5 * way)),
    way: way * (i % 3 === 1 ? -0.55 : 1),
  })),
);

/** One stalk, up since `t` (s): it overshoots and sways to rest, and has sunk
 *  back into the ground at `to`. */
function stalk(
  g: G,
  s: Stage,
  r: Stalk,
  i: number,
  t: number,
  to: number,
  plain: boolean,
) {
  const up = pop(span(t, 0, 0.26)) * leave(t, to - 0.3, to);
  if (up <= 0.02) return;
  // It grows whole: as short a leaf as the stalk it is on.
  const grown = Math.min(1, up),
    way = r.way * grown,
    sway =
      grown *
      (3 * Math.sin(t * 5 + i) + 9 * Math.exp(-3 * t) * Math.sin(t * 16 + i)),
    h = r.tall * up,
    line: Pt[] = [
      { x: r.x, y: r.y },
      { x: r.x + way * 2 + sway * 0.3, y: r.y - h * 0.6 },
      { x: r.x + way * 8 + sway * 0.8, y: r.y - h },
      { x: r.x + way * 19 + sway, y: r.y - h * 0.94 },
      { x: r.x + way * 26 + sway, y: r.y - h * 0.66 },
    ],
    at = line.map(s.at);
  // Blades at its foot.
  for (const side of plain ? [Math.sign(r.way)] : [-1, 1])
    solidShape(
      g,
      limb(
        [
          at[0],
          s.at({ x: r.x + side * 7 * grown, y: r.y - h * 0.34 }),
          s.at({ x: r.x + side * 16 * grown + sway * 0.4, y: r.y - h * 0.42 }),
        ],
        (k) => mix(2.4, 0.3, k) * s.u,
        5,
      ),
      STALK.shade,
      STALK.ink,
      0.8 * s.u,
    );
  solidShape(
    g,
    limb(at, (k) => mix(1.7, 0.8, k) * s.u, 10),
    STALK.base,
    STALK.ink,
    0.9 * s.u,
  );
  // The ear: grains two by two along the bend.
  const grains = plain ? 4 : 6;
  for (let j = 0; j < grains; j++)
    for (const side of [-1, 1]) {
      const k = mix(0.56, 1, j / (grains - 1)),
        p = curveAt(at, k),
        q = curveAt(at, k - 0.04),
        along = Math.atan2(p.y - q.y, p.x - q.x),
        o = turned(p, along + side * 0.62 - Math.PI / 2, s.u * Math.min(1, up));
      solidShape(
        g,
        [o(0, 0), o(2.4, 3.4), o(0, 8), o(-2.4, 3.4)],
        side < 0 ? GRAIN.lit : GRAIN.base,
        GRAIN.ink,
        0.8 * s.u,
      );
    }
}

/** The whole field, outward from `hoof`, `t` seconds after it came down;
 *  gone at `to`. */
export function drawRice(
  g: G,
  s: Stage,
  t: number,
  to: number,
  hoof: number,
  plain: boolean,
) {
  for (const [i, r] of RICE.entries()) {
    if (plain && i % EACH_SIDE === 3) continue;
    const far = Math.abs(r.x - hoof) / 150;
    stalk(g, s, r, i, t - 0.32 * far, to - 0.32 * far, plain);
  }
}
