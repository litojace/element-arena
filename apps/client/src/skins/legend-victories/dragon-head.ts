import {
  curveAt,
  disc,
  limb,
  roundOff,
  solidShape,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

const RED = { ink: 0x4a0b16, base: 0xe02f3f, lit: 0xff7f72, shade: 0xa51729 };
const GOLD = { ink: 0x6a3606, base: 0xffc63a, lit: 0xfff0a8, shade: 0xe08f1e };
const CREAM = 0xfff6df;

/**
 * Facing -x, its neck at `o`, `size` 1 about 40 units long. `gape` 0 to 1
 * opens the jaw; `way` 1 faces -x, -1 turns it round, between them it is
 * seen foreshortened.
 */
export function dragonHead(
  g: G,
  s: Stage,
  o: Pt,
  turn: number,
  size: number,
  {
    gape = 0.6,
    t = 0,
    way = 1,
    plain = false,
  }: { gape?: number; t?: number; way?: number; plain?: boolean },
) {
  const cos = Math.cos(turn),
    sin = Math.sin(turn),
    at = (x: number, y: number) =>
      s.at({
        x: o.x + way * (x * cos - y * sin) * size,
        y: o.y + (x * sin + y * cos) * size,
      }),
    pts = (list: number[][]) => list.map(([x, y]) => at(x, y)),
    line = 1.5 * s.u * size,
    u = s.u * size;
  // The mane: flames of silk streaming back from cheek and crown.
  for (const [x, y, dx, dy, w] of [
    [2, -13, 25, -9, 7],
    [6, -7, 28, -1, 7.5],
    [5, 1, 25, 9, 7],
    [0, 8, 17, 15, 6],
  ]) {
    const sway = 2.5 * Math.sin(t * 9 + y);
    const flame = limb(
      pts([
        [x, y],
        [x + dx * 0.45, y + dy * 0.35 - 2],
        [x + dx, y + dy + sway],
      ]),
      (k) => w * (1 - k) * u + 0.3,
      7,
    );
    solidShape(g, flame, RED.base, RED.ink, line);
    if (!plain)
      g.fillStyle(GOLD.base).fillPoints(
        limb(
          pts([
            [x, y - 1],
            [x + dx * 0.45, y + dy * 0.35 - 3],
            [x + dx * 0.8, y + dy * 0.8 + sway * 0.8],
          ]),
          (k) => w * 0.3 * (1 - k) * u + 0.2,
          6,
        ),
        true,
      );
  }
  // Two antlers swept back.
  for (const [x, dy] of [
    [1, -2],
    [-5, 0],
  ]) {
    const horn = pts([
      [x, -12],
      [x + 5, -21 + dy],
      [x + 15, -26 + dy],
    ]);
    solidShape(
      g,
      limb(horn, (k) => (2.8 - 2 * k) * u, 7),
      CREAM,
      GOLD.ink,
      line,
    );
    solidShape(
      g,
      limb(
        pts([
          [x + 5, -20 + dy],
          [x + 4, -26 + dy],
          [x + 7, -29 + dy],
        ]),
        (k) => (1.9 - 1.3 * k) * u,
        4,
      ),
      CREAM,
      GOLD.ink,
      line * 0.8,
    );
  }
  // The lower jaw, hinged at the cheek, a red beard behind it.
  const jaw = 0.62 * gape,
    jx = -2,
    jy = 5,
    low = (x: number, y: number): number[] => [
      jx + (x - jx) * Math.cos(jaw) + (y - jy) * Math.sin(jaw),
      jy - (x - jx) * Math.sin(jaw) + (y - jy) * Math.cos(jaw),
    ];
  solidShape(
    g,
    limb(
      pts([low(-17, 8), low(-15, 14), low(-19, 19)]),
      (k) => 3.6 * (1 - k) * u + 0.3,
      5,
    ),
    RED.base,
    RED.ink,
    line * 0.8,
  );
  solidShape(
    g,
    limb(
      pts([low(-9, 9), low(-6, 16), low(-9, 22)]),
      (k) => 4 * (1 - k) * u + 0.3,
      5,
    ),
    RED.base,
    RED.ink,
    line * 0.8,
  );
  solidShape(
    g,
    roundOff(
      pts([
        low(2, 2),
        low(-14, 4),
        low(-23, 2.5),
        low(-24, 6),
        low(-14, 11),
        low(0, 12),
      ]),
      3,
    ),
    GOLD.shade,
    GOLD.ink,
    line,
  );
  g.fillStyle(RED.shade).fillPoints(
    pts([[2, 2], [-14, 3], low(-20, 4), low(-10, 5.5), low(0, 6)]),
    true,
  );
  if (gape > 0.2)
    solidShape(
      g,
      limb(
        pts([low(-3, 4.5), low(-13, 2), low(-22, -1)]),
        (k) => (2.4 - 1.4 * k) * u,
        6,
      ),
      RED.lit,
      RED.ink,
      line * 0.5,
    );
  // Skull and snout, the nose turned up.
  solidShape(
    g,
    roundOff(
      pts([
        [9, -9],
        [0, -16],
        [-9, -13],
        [-17, -9],
        [-24, -12],
        [-29, -8],
        [-28, -1],
        [-18, 3],
        [-6, 5],
        [6, 7],
        [11, 0],
      ]),
      4,
    ),
    GOLD.base,
    GOLD.ink,
    line,
  );
  g.fillStyle(GOLD.lit).fillPoints(
    roundOff(
      pts([
        [4, -12],
        [-1, -14.5],
        [-9, -11.5],
        [-17, -7.5],
        [-24, -10],
        [-22, -7],
        [-14, -6],
        [-4, -9],
      ]),
      3,
    ),
    true,
  );
  g.fillStyle(RED.base).fillPoints(
    roundOff(
      pts([
        [-28, -2],
        [-18, 1],
        [-6, 3],
        [5, 5],
        [4, 7],
        [-7, 5.4],
        [-19, 3.4],
      ]),
      2,
    ),
    true,
  );
  // Teeth.
  g.fillStyle(CREAM);
  for (const x of [-25, -19, -13])
    g.fillPoints(
      pts([
        [x - 2, 0.5 + (x + 25) * 0.13],
        [x, 6 + (x + 25) * 0.1],
        [x + 2, 1.2 + (x + 25) * 0.13],
      ]),
      true,
    );
  // Nostril, cheek whorl.
  disc(g.fillStyle(RED.ink), at(-25, -7).x, at(-25, -7).y, 1.5 * u);
  // The eye: big and round under a white brow.
  const e = at(-7, -8);
  disc(g.fillStyle(RED.ink), e.x, e.y, 6 * u);
  disc(g.fillStyle(0xffffff), e.x, e.y, 5 * u);
  const p = at(-8.6, -7.6);
  disc(g.fillStyle(0x23141a), p.x, p.y, 3 * u);
  disc(g.fillStyle(0xffffff), p.x - 1 * u, p.y - 1.2 * u, 1.1 * u);
  solidShape(
    g,
    limb(
      pts([
        [-15, -14],
        [-8, -17.5],
        [1, -13],
      ]),
      (k) => (1.2 + 2 * Math.sin(Math.PI * k)) * u,
      7,
    ),
    CREAM,
    RED.ink,
    line * 0.7,
  );
  // Whiskers off the snout, in the wind.
  for (const [y, dy] of [
    [-4, -9],
    [0, 3],
  ]) {
    const w = 2 * Math.sin(t * 8 + y);
    g.lineStyle(2.6 * u, RED.ink).strokePoints(whisker(pts, y, dy, w));
    g.lineStyle(1.3 * u, GOLD.lit).strokePoints(whisker(pts, y, dy, w));
  }
}
const whisker = (
  pts: (l: number[][]) => Pt[],
  y: number,
  dy: number,
  w: number,
) => {
  const line = pts([
    [-25, y],
    [-33, y + dy * 0.4],
    [-30, y + dy + w],
    [-38, y + dy * 1.5 + w],
  ]);
  return Array.from({ length: 9 }, (_, i) => curveAt(line, i / 8));
};
