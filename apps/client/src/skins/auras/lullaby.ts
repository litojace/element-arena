import {
  laid,
  SHADE,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
} from "./aura-kit";
import {
  bar,
  faceOf,
  fillBalls,
  inkBalls,
  mark,
  ride,
  type Ball,
} from "./critter";
import { posed } from "./posed";
import { corners } from "./round";
import { standAt } from "./solid";

/**
 * Lullaby (Legendary, Snoozaku's raid): the fighter stands on a plush star
 * cushion that turns slowly, three sheep asleep on it.
 */
const PLUSH = {
  ink: 0x7a5a2c,
  shade: 0xe5ac4e,
  base: 0xffdd86,
  lit: 0xfff3c4,
  seam: 0xf0b95c,
  piping: 0xb9a2ee,
};
const SHEEP = {
  ink: 0x4c4376,
  wool: 0xf3eefe,
  lit: 0xffffff,
  face: 0x8d7fc4,
  blush: 0xffa8c8,
};
const HIGH = 7;
/** The star's edge at angle `b`, its point at 0: 0 on a point, 1 in a notch. */
const edge = (b: number, inner: number, outer: number) => {
  const t = Math.abs((((((b / TAU) * 5 + 0.5) % 1) + 1) % 1) - 0.5) * 2;
  // Plush points are round, and so are the notches.
  return outer - (outer - inner) * (0.5 - 0.5 * Math.cos(Math.PI * t ** 0.8));
};
/** The cushion with a point at angle `a`. */
const cushion = posed(
  (g, s, a) => {
    const n = corners(g, 25),
      all = Array.from({ length: n + 1 }, (_, i) => (i / n) * TAU),
      // Its sides and its shade show only where they face the camera: the
      // top hides the rest.
      half = Math.acos(-0.75),
      [from, to] = [-half, half].map((by) => Math.PI / 2 - a + by),
      side = [
        from,
        ...Array.from({ length: 2 * n }, (_, i) => (i / n - 1) * TAU).filter(
          (b) => b > from && b < to,
        ),
        to,
      ],
      round = (inner: number, outer: number, h: number, angles = all) =>
        angles.map((b) => {
          const r = edge(b, inner, outer);
          return laid(s, a, h)({ x: Math.cos(b) * r, y: Math.sin(b) * r });
        });
    strip(g, round(47, 63, -3, side), round(38, 54, -1, side), SHADE, 0.32);
    strip(g, round(43.4, 63.4, -1), round(41, 60, HIGH + 1.6), PLUSH.ink);
    strip(
      g,
      round(42, 62, 0.6, side),
      round(42, 62, HIGH * 0.5, side),
      PLUSH.shade,
    );
    strip(
      g,
      round(42.4, 62.4, HIGH * 0.5, side),
      round(42, 62, HIGH * 0.72, side),
      PLUSH.piping,
    );
    strip(g, round(42, 62, HIGH * 0.72), round(20, 24, HIGH + 1), PLUSH.base);
    strip(g, round(20.2, 24.2, HIGH + 1), round(0, 0, HIGH), PLUSH.lit);
    // A seam runs from its middle to each point.
    for (let i = 0; i < 5; i++) {
      const b = (i / 5) * TAU,
        at = (r: number, h: number) =>
          laid(s, a, h)({ x: Math.cos(b) * r, y: Math.sin(b) * r });
      bar(g, at(24, HIGH + 1), at(57, HIGH * 0.8), [0.9, 0.5], PLUSH.seam);
    }
  },
  { lies: true },
);

/** A sheep, asleep on its tummy: `u` the way its nose points. */
const WOOL: Ball[] = [
    { at: [-9, 0, 6], r: 6.2, high: 5.4, tone: SHEEP.wool, few: 8 },
    { at: [-4, -4.6, 6], r: 6.6, high: 6, tone: SHEEP.wool, few: 8 },
    { at: [-4, 4.6, 6], r: 6.6, high: 6, tone: SHEEP.wool, few: 8 },
    {
      at: [-3, 0, 10],
      r: 8.2,
      high: 6.6,
      tone: SHEEP.wool,
      lit: SHEEP.lit,
      few: 10,
    },
  ],
  HEAD: Ball = {
    at: [11, 0, 6.4],
    r: 6,
    high: 5.6,
    tone: SHEEP.face,
    few: 10,
  };
const sheep = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.6, wide: 1.1 }),
    head = on.at(HEAD.at),
    r = HEAD.r * k,
    ears = (grow: number, color: number) => {
      for (const side of [-1, 1])
        bar(
          g,
          on.at([10.6, side * 3.6, 9.4]),
          on.at([10, side * 9.4, 6.4]),
          [(1.5 + grow) * k, (2 + grow) * k],
          color,
          grow * k,
        );
    },
    // Going away from the camera, its head is behind its wool.
    away = Math.cos(a) < 0,
    tuft = on.at([10.6, 0, 11.4]),
    face = () => {
      fillBalls(g, on, k, [HEAD]);
      ears(0, SHEEP.face);
      mark(g, tuft, 3.2 * k, SHEEP.wool, 1, 2.4 * k);
    };
  inkBalls(g, on, k, [...WOOL, HEAD], SHEEP.ink);
  ears(1, SHEEP.ink);
  if (away) face();
  fillBalls(g, on, k, WOOL);
  if (!away) face();
  const { at, seen } = faceOf(head, r, a);
  for (const side of [-1, 1]) {
    // Closed eyes: a lid that hangs like a smile.
    const [from, low, to] = [
      at(side * 0.5 - 0.24, 0.08),
      at(side * 0.5, 0.24),
      at(side * 0.5 + 0.24, 0.08),
    ];
    const lid = Math.min(1, Math.max(0, seen * 1.6)) * 0.62 * k;
    if (lid > 0.05) {
      bar(g, from, low, [lid, lid], SHEEP.ink);
      bar(g, low, to, [lid, lid], SHEEP.ink);
    }
    mark(g, at(side * 0.62, 0.52), 0.2 * r, SHEEP.blush, seen, 0.13 * r);
  }
});

export function drawLullaby(s: AuraStage) {
  const turn = turnAt(s);
  // Its five points are the same: a fifth of a turn shows them all.
  cushion(s.back, s, s, turn % (TAU / 5), 1);
  for (const { i, a } of spread(5, turn)) {
    // One on every other point.
    if (i % 2) continue;
    const { g, p, k } = ride(s, a, 45, HIGH, [0.86, 1.04]);
    // It breathes in its sleep.
    sheep(g, s, p, a, k * (1 + 0.018 * swing(s, 3000, i / 5)));
  }
}
