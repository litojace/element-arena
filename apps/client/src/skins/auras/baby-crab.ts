import type { G, Pt } from "./aura-kit";
import { bar, fillBalls, inkBalls, mark, toward, type Ball } from "./critter";
import { posed } from "./posed";
import { bead } from "./round";
import { standAt, type Corner3, type Stand } from "./solid";

/**
 * Crabalot's baby (tidal.ts): a round coral crab with a sandcastle of one
 * tower on its back and a flag on top. It goes sideways, as crabs do: `u` runs
 * from claw to claw, and its face looks away from the fighter (`v`), so it
 * shows as it passes in front.
 */
const CORAL = {
  ink: 0x7c3426,
  base: 0xff9668,
  lit: 0xffcfa6,
  blush: 0xff6f6a,
  eye: 0x2c1f3a,
};
const SAND = { ink: 0x7a5426, shade: 0xd9a94f, base: 0xf7d98a, lit: 0xfff1c0 };
const FLAG = { ink: 0x1d6b52, base: 0x35c58c };
const FOAM = 0xf6ffff;
const WATER = 0x5cc7e8;

const SHELL: Ball = {
  at: [0, 0, 7],
  r: 9.6,
  high: 6.8,
  tone: CORAL.base,
  lit: CORAL.lit,
  few: 10,
};
/** A claw held up at each side, close to its shell. */
const CLAWS = [-1, 1].map((side): Ball => ({
  at: [side * 12.4, 2, 12.4],
  r: 4.6,
  high: 5.2,
  tone: CORAL.base,
  few: 7,
}));
/** A short leg at each side, splayed on the water. */
const LEGS = [-1, 1].map((side): [Corner3, Corner3] => [
  [side * 6, 0, 4],
  [side * 12, 0, 1],
]);
/** Its two eyes, bumps on top of the shell in front. */
const EYES = [-1, 1].map((side): Ball => ({
  at: [side * 4.2, 5, 12.4],
  r: 3.9,
  tone: CORAL.base,
  few: 7,
}));
/** The tower: from the shell up to its battlement, and the flag over it. */
const TOWER = { foot: 10, top: 19.6, wide: 4.9, narrow: 3.9, rim: 4.8 };

function castle(g: G, on: Stand, k: number) {
  const [foot, top, rim] = [TOWER.foot, TOWER.top, TOWER.top + 2.4].map((h) =>
      on.at([0, -1, h]),
    ),
    pole = { x: rim.x, y: rim.y - 8 * k },
    teeth = [-1, 0, 1].map((i) => ({
      x: rim.x + i * TOWER.rim * 0.76 * k,
      y: rim.y,
    })),
    tower = (grow: number, color: number, from = -1, to = 1) => {
      // A slice of its round wall, `from` its left edge `to` its right.
      const mid = (from + to) / 2,
        half = (to - from) / 2;
      bar(
        g,
        { x: foot.x + mid * TOWER.wide * k, y: foot.y },
        { x: top.x + mid * TOWER.narrow * k, y: top.y },
        [(TOWER.wide * half + grow) * k, (TOWER.narrow * half + grow) * k],
        color,
      );
    },
    // Its rim, `high` over the wall's top.
    rimOf = (grow: number, high: number, color: number) =>
      bar(
        g,
        { x: top.x, y: top.y + (1.4 + grow) * k },
        { x: rim.x, y: rim.y - high * k },
        [(TOWER.rim + grow) * k, (TOWER.rim + grow) * k],
        color,
      );
  bar(g, rim, pole, [0.75 * k, 0.75 * k], SAND.ink);
  // The flag flies to the right on both halves of the ring.
  const cloth = (grow: number, color: number) =>
    bar(
      g,
      { x: pole.x - grow * 0.4 * k, y: pole.y + 2.4 * k },
      { x: pole.x + 6.2 * k, y: pole.y + 2.7 * k },
      [(2.5 + grow) * k, (0.6 + grow) * k],
      color,
      grow * k,
    );
  cloth(0.9, FLAG.ink);
  cloth(0, FLAG.base);
  tower(1.1, SAND.ink);
  rimOf(1.1, 3.2, SAND.ink);
  tower(0, SAND.base);
  // Light from the left, shade on the right.
  tower(0, SAND.lit, -1, -0.45);
  tower(0, SAND.shade, 0.4, 1);
  rimOf(0, -0.4, SAND.base);
  // Three teeth, the dark of its rim between them.
  for (const { x, y } of teeth)
    bar(
      g,
      { x, y: y + 0.8 * k },
      { x, y: y - 2.2 * k },
      [1.3 * k, 1.3 * k],
      SAND.base,
    );
  // Its gate's window.
  bead(g, mid(foot, top, 0.72), 1.3 * k, SAND.ink, { few: 4, high: 1.9 * k });
}
const mid = (p: Pt, q: Pt, k: number): Pt => ({
  x: p.x + (q.x - p.x) * k,
  y: p.y + (q.y - p.y) * k,
});

export const babyCrab = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.8, wide: 1 }),
    seen = toward(a, 0, 1) + 0.35,
    water = on.at([0, 0, 0]),
    legs = (grow: number, color: number) => {
      for (const [hip, toe] of LEGS)
        bar(
          g,
          on.at(hip),
          on.at(toe),
          [(1.5 + grow) * k, (0.7 + grow) * k],
          color,
          grow * k,
        );
    },
    parts = [...CLAWS, SHELL, ...EYES];
  // The foam it treads up.
  bead(g, water, 15.5 * k, FOAM, { few: 6, high: 13 * k * s.flat });
  bead(g, water, 13.4 * k, WATER, { few: 6, high: 11 * k * s.flat });
  castle(g, on, k);
  legs(1, CORAL.ink);
  inkBalls(g, on, k, parts, CORAL.ink);
  legs(0, CORAL.base);
  fillBalls(g, on, k, parts);
  // The slit that makes a claw of a ball.
  CLAWS.forEach(({ at: [u, v, h] }, i) => {
    const side = i ? 1 : -1;
    bar(
      g,
      on.at([u + side * 0.4, v, h + 6]),
      on.at([u - side * 0.6, v, h + 0.6]),
      [1.5 * k, 0.3 * k],
      CORAL.ink,
    );
  });
  for (const { at, r } of EYES) {
    const eye = on.at(at);
    mark(g, eye, (r - 0.8) * k, 0xffffff, seen);
    mark(g, { x: eye.x, y: eye.y + 0.3 * k }, 1.9 * k, CORAL.eye, seen);
    mark(
      g,
      { x: eye.x - 0.7 * k, y: eye.y - 0.7 * k },
      0.7 * k,
      0xffffff,
      seen,
    );
  }
  // Under them its smile and cheeks.
  const chin = on.at([0, 8.6, 6]);
  for (const side of [-1, 1]) {
    const cheek = on.at([side * 5.4, 7, 6.6]);
    mark(g, cheek, 1.6 * k, CORAL.blush, seen, 1.1 * k);
  }
  mark(g, chin, 2.7 * k, CORAL.ink, seen, 0.75 * k);
});
