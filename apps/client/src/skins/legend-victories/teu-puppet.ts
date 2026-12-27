import { leave, mix, pop, span } from "../fx-timing";
import {
  disc,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * Chú Tễu, the water puppet who opens every show: a laughing boy of rosy
 * lacquered wood, tufts of hair on a shaved head, a round bare belly in a
 * small open vest, a red loincloth. He stands out of the water from the shins.
 */
const INK = 0x3a160c,
  SKIN = 0xf49a74,
  SKIN_LIT = 0xffc3a0,
  SKIN_DEEP = 0xd9704e,
  /** The lacquer's shine. */
  GLOSS = 0xfff3e4,
  HAIR = 0x241613,
  RED = 0xd92f2b,
  RED_LIT = 0xff6a52,
  RED_DEEP = 0xa91d20,
  GOLD = 0xf6c145;
/** How far below his hips the water is, and his size. */
const SHINS = 9,
  SIZE = 0.92;

/** He comes up out of the water at `home` from `from` seconds on, rocks and
 *  waves. `g` cuts him off at the water. */
export function drawTeu(
  g: G,
  s: Stage,
  home: Pt,
  t: number,
  [from, to]: [number, number],
) {
  const up = pop(span(t, from, from + 0.26)) * leave(t, to, to + 0.26);
  if (up <= 0) return;
  const u = s.u * SIZE,
    lift = SHINS * SIZE - mix(58, 0, up) - 1.2 * Math.sin(t * 6),
    at = turned(
      s.at({ x: home.x, y: home.y - lift }),
      0.07 * Math.sin(t * 7),
      u,
    ),
    dot = (x: number, y: number, r: number, tone: number, a = 1) => {
      const c = at(x, y);
      g.fillStyle(tone, a);
      disc(g, c.x, c.y, r * u);
    },
    shape = (pts: Pt[], tone: number) => solidShape(g, pts, tone, INK, 1.3 * u),
    line = (wide: number, tone: number, pts: Pt[], a = 1) =>
      g.lineStyle(wide * u, tone, a).strokePoints(pts),
    /** A round of lacquered wood: ink, shade below, light above, a shine. */
    wood = (x: number, y: number, r: number) => {
      dot(x, y, r + 1.3, INK);
      dot(x, y, r, SKIN_DEEP);
      dot(x - r * 0.07, y - r * 0.09, r * 0.9, SKIN);
      dot(x - r * 0.24, y - r * 0.3, r * 0.5, SKIN_LIT);
    };

  // Legs, down into the water.
  for (const x of [-5, 5])
    shape(
      [at(x - 2.9, -2), at(x + 2.9, -2), at(x + 2.6, 14), at(x - 2.6, 14)],
      SKIN,
    );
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
  // Loincloth, belly, and the flap that hangs in front.
  shape([at(-9, 3), at(-10.5, -8), at(10.5, -8), at(9, 3), at(0, 0.6)], RED);
  wood(0, -15, 10.5);
  dot(0, -11, 0.9, INK);
  // The vest, open over the belly, edged in gold.
  for (const way of [-1, 1]) {
    shape(
      [
        at(way * 4, -25.4),
        at(way * 9.6, -23.4),
        at(way * 12, -10),
        at(way * 7.4, -8.6),
        at(way * 7, -16),
      ],
      way < 0 ? RED : RED_DEEP,
    );
    line(1.5, GOLD, [
      at(way * 4.4, -24.4),
      at(way * 7.2, -16),
      at(way * 7.8, -9.4),
    ]);
  }
  shape([at(-10.4, -9), at(10.4, -9), at(10, -5.4), at(-10, -5.4)], GOLD);
  shape([at(-3.8, -5.8), at(3.8, -5.8), at(3, 4.6), at(-3, 4.6)], RED);
  line(1.2, RED_LIT, [at(-1.8, -4.4), at(-1.4, 3)]);

  // The waving arm, open hand up.
  const arm = turned(at(9, -21), -0.95 + 0.42 * Math.sin(t * 12), u);
  shape([arm(0, -2.7), arm(11, -2.3), arm(11, 2.3), arm(0, 2.7)], SKIN);
  line(1, GLOSS, [arm(2, -1.1), arm(9, -0.9)], 0.8);
  const hand = arm(13, 0);
  g.fillStyle(INK);
  disc(g, hand.x, hand.y, 4.5 * u);
  g.fillStyle(SKIN_LIT);
  disc(g, hand.x, hand.y, 3.2 * u);

  // Three tufts on a shaved head, the side ones tied in red.
  for (const way of [-1, 1]) {
    const tuft = turned(at(way * 7.4, -42), way * 0.62, u);
    shape(
      [
        tuft(-2.4, 0),
        tuft(-3.4, -5),
        tuft(0, -7.4),
        tuft(3.4, -5),
        tuft(2.4, 0),
      ],
      HAIR,
    );
    line(2, RED, [tuft(-2.4, -0.6), tuft(2.4, -0.6)]);
  }
  wood(0, -33.5, 11);
  shape([at(-3, -43.8), at(0, -46.6), at(3, -43.8), at(0, -40.4)], HAIR);
  line(1.5, GLOSS, [at(-8, -36), at(-6.6, -39), at(-4.6, -40.8)], 0.9);
  // The laughing face: arched eyes, red cheeks, a wide open mouth.
  for (const x of [-4.5, 4.5]) {
    line(1.5, INK, [at(x - 2.4, -34), at(x, -36.6), at(x + 2.4, -34)]);
    dot(x * 1.55, -30.6, 2.1, 0xe2503f, 0.85);
  }
  shape(
    [at(-4.6, -31), at(4.6, -31), at(2.6, -26.6), at(-2.6, -26.6)],
    0x8c1519,
  );
  g.fillStyle(0xffffff).fillPoints(
    [at(-3.6, -30.8), at(3.6, -30.8), at(3, -29.4), at(-3, -29.4)],
    true,
  );
}
