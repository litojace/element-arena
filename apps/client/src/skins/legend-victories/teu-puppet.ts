import { mix, pop, span } from "../fx-timing";
import {
  disc,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * Chú Tễu, the water puppet who opens every show: a round laughing face under
 * two side buns, a bare round belly, a red loincloth and its sash.
 */
const INK = 0x3a160c,
  SKIN = 0xf4ac70,
  SKIN_LIT = 0xffcf9c,
  HAIR = 0x241613,
  RED = 0xd92f2b,
  RED_LIT = 0xff6a52,
  GOLD = 0xf6c145;

/** He comes up out of the water at `home` from `from` seconds on, rocks and
 *  waves. `g` cuts him off at the water. */
export function drawTeu(g: G, s: Stage, home: Pt, t: number, from: number) {
  const up = pop(span(t, from, from + 0.26));
  if (up <= 0) return;
  const at = turned(
      s.at({ x: home.x, y: home.y + mix(58, 0, up) + 1.2 * Math.sin(t * 6) }),
      0.07 * Math.sin(t * 7),
      s.u,
    ),
    ball = (x: number, y: number, r: number, tone: number, line = 1.3) => {
      const c = at(x, y);
      if (line) {
        g.fillStyle(INK);
        disc(g, c.x, c.y, (r + line) * s.u);
      }
      g.fillStyle(tone);
      disc(g, c.x, c.y, r * s.u);
    },
    shape = (pts: Pt[], tone: number) =>
      solidShape(g, pts, tone, INK, 1.3 * s.u),
    line = (wide: number, tone: number, pts: Pt[]) =>
      g.lineStyle(wide * s.u, tone).strokePoints(pts);

  // The arm on his hip, behind the belly.
  shape(
    [
      at(-9, -21),
      at(-16, -14),
      at(-9, -8),
      at(-7, -11),
      at(-11, -14),
      at(-6, -18),
    ],
    SKIN,
  );
  // Loincloth: wrapped hips, and the flap that hangs in front.
  shape([at(-9.5, 4), at(-10.5, -8), at(10.5, -8), at(9.5, 4)], RED);
  ball(0, -15, 10.5, SKIN);
  ball(-2.5, -17, 5.6, SKIN_LIT, 0);
  ball(0, -11.4, 0.9, INK, 0);
  shape(
    [at(-10.6, -9.6), at(10.6, -9.6), at(10.2, -5.8), at(-10.2, -5.8)],
    GOLD,
  );
  shape([at(-4, -6), at(4, -6), at(3.2, 5), at(-3.2, 5)], RED);
  line(1.2, RED_LIT, [at(-1.8, -4.4), at(-1.4, 3.4)]);
  // The sash's loose end at his side.
  shape([at(7, -7), at(10.4, -7), at(12.6, 1), at(9, 2)], GOLD);

  // The waving arm, open hand up.
  const arm = turned(at(9, -21), -0.95 + 0.42 * Math.sin(t * 12), s.u);
  shape([arm(0, -2.7), arm(11, -2.3), arm(11, 2.3), arm(0, 2.7)], SKIN);
  const hand = arm(13, 0);
  g.fillStyle(INK);
  disc(g, hand.x, hand.y, 4.5 * s.u);
  g.fillStyle(SKIN_LIT);
  disc(g, hand.x, hand.y, 3.2 * s.u);

  // Two buns tied in red at the sides of a shaven head, a lock in front.
  for (const way of [-1, 1]) {
    ball(way * 10.6, -42, 4.3, HAIR);
    ball(way * 8.6, -40.4, 1.9, RED, 0);
  }
  ball(0, -33.5, 11, SKIN);
  ball(-3, -37, 5, SKIN_LIT, 0);
  shape([at(-3.4, -43.6), at(0, -46), at(3.4, -43.6), at(0, -39.4)], HAIR);
  // The laughing face: arched brows and eyes, red cheeks, a wide open mouth.
  for (const x of [-4.5, 4.5]) {
    line(1.4, INK, [at(x - 2.4, -34), at(x, -36.6), at(x + 2.4, -34)]);
    ball(x * 1.55, -30.6, 2.1, 0xec6a4a, 0);
  }
  shape(
    [at(-4.6, -31), at(4.6, -31), at(2.6, -26.6), at(-2.6, -26.6)],
    0x9c1d1f,
  );
  g.fillStyle(0xffffff).fillPoints(
    [at(-3.6, -30.8), at(3.6, -30.8), at(3, -29.4), at(-3, -29.4)],
    true,
  );
}
