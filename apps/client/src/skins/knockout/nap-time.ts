/* Snoozaku's knockout finish: Nap Time (the key moment, for approval). */

import {
  EDGE_STEPS,
  TAU,
  USUAL,
  type Fallen,
  type G,
  type KnockoutFinish,
  type Pt,
} from "./finish";
import {
  arcOf,
  band,
  crescent,
  form,
  groundShadow,
  smoothLine,
  star,
  type Tone,
} from "./shapes";

const INK = 0x33265a;
const PILLOW: Tone = {
  ink: INK,
  dark: 0xb9abe6,
  base: 0xe4dcfa,
  light: 0xffffff,
};
const QUILT: Tone = {
  ink: INK,
  dark: 0x47368c,
  base: 0x6b57ba,
  light: 0x9c8ae6,
};
/** The quilt's second cloth. */
const CLOTH = { base: 0x8a63c4 };
const LINING: Tone = {
  ink: INK,
  dark: 0xa595e0,
  base: 0xcdc1f5,
  light: 0xf0eaff,
};
const GOLD: Tone = {
  ink: 0x5a3c10,
  dark: 0xe09c34,
  base: 0xffd35a,
  light: 0xfff2bd,
};
/** Which side the head lies to: 1 right, -1 left. */
const headSide = (body: Readonly<Fallen>) =>
  Math.sin(body.head.turn) < 0 ? -1 : 1;

/**
 * His quilt, spread on the floor over the fallen one's body: a flat sheet
 * from past their feet to the neck, seen from above, that swells where they
 * lie under it. A tail or a wing stays out of it. `h`: the head's side.
 */
function quilt(g: G, body: Readonly<Fallen>, h: number, floor: number) {
  const at = (u: number, y: number): Pt => ({ x: h * u, y });
  const { head } = body,
    // Their usual reach, without what sticks out.
    usual = [...body.edge].sort((a, b) => a - b)[EDGE_STEPS / 2],
    n = h * head.x - head.r * 0.5,
    feet = Math.min(h * body.x - usual * 0.8, n - 24),
    foot = feet - 24,
    peak = head.y - head.r * 0.12,
    tall = floor - peak,
    // Its far hem on the floor, behind them; the near one is in front.
    far = floor - Math.min(15, tall * 0.5),
    near = floor + 19,
    wide = n + 1 - foot;
  // Along the far hem, then up and over them.
  const line = smoothLine(
    [
      at(foot + 3, far + 1),
      at(foot + 10, far - 1.6),
      at(feet - 2, far),
      at(feet + 5, far - tall * 0.16),
      at(feet + (n - feet) * 0.5, peak + tall * 0.06),
      at(n - 8, peak - 1),
      at(n, peak),
    ],
    6,
  );
  // The turned-back edge: over the bulge, then flat on the floor.
  const across = smoothLine(
    [
      at(n, peak),
      at(n + 6, peak + tall * 0.4),
      at(n + 5, peak + tall * 0.85),
      at(n + 3, floor + 8),
      at(n + 4, near),
    ],
    6,
  );
  const hem = smoothLine(
    [
      at(n + 4, near),
      at(foot + wide * 0.8, near - 2.4),
      at(foot + wide * 0.62, near + 1.4),
      at(foot + wide * 0.42, near - 2),
      at(foot + wide * 0.2, near + 1.2),
      at(foot - 7, near - 0.6),
      at(foot - 3.4, floor + 9),
      at(foot - 2.6, floor),
      at(foot + 3, far + 1),
    ],
    5,
  );
  groundShadow(g, h * (foot + wide / 2), floor + 12, wide * 1.2, 1.5);
  // A gold bobble on a thread at each corner on the floor.
  for (const [u, side] of [
    [foot - 7, -1],
    [n + 3, 1],
  ]) {
    g.lineStyle(1.6, GOLD.ink, 1).lineBetween(
      h * u,
      near - 2,
      h * (u + side * 4),
      near + 1.6,
    );
    form(
      g,
      arcOf(h * (u + side * 5.6), near + 2.6, 2.9, 2.7, 0, TAU, 10),
      GOLD,
      1.3,
    );
  }
  form(g, [...line, ...across, ...hem], QUILT, 2.3);
  // Where they lie under it: lit on top, a crease round its foot.
  g.fillStyle(QUILT.light, 0.34).fillPoints(
    [
      ...smoothLine([
        at(feet + 9, floor - tall * 0.42),
        at(feet + (n - feet) * 0.55, peak + tall * 0.16),
        at(n - 3, peak + 3),
      ]),
      ...smoothLine([
        at(n + 1, peak + tall * 0.6),
        at(feet + (n - feet) * 0.55, peak + tall * 0.68),
        at(feet + 9, floor - tall * 0.42),
      ]),
    ],
    true,
  );
  g.lineStyle(2, QUILT.dark, 0.75).strokePoints(
    smoothLine(
      [
        at(feet + 1, far + 3),
        at(feet + 1, floor - 1),
        at(feet + (n - feet) * 0.4, floor + 8),
        at(n - 2, floor + 9),
      ],
      6,
    ),
  );
  // Stitched in patches, that follow what is under it: `k` from the feet to
  // the neck, `v` from its far edge to its near one.
  const patch = (k: number, v: number): Pt => {
    const u = foot + wide * k,
      p = line.reduce((a, b) =>
        Math.abs(h * b.x - u) < Math.abs(h * a.x - u) ? b : a,
      );
    return at(u + 7 * k * v * (1 - v) * 4, p.y + (near - p.y) * v);
  };
  // Each patch is stuffed: every other one of a second cloth, each lit on
  // its upper left and dark down in the seam.
  const seams = [0.04, 0.27, 0.52, 0.76, 0.98],
    rows = [0.06, 0.38, 0.7, 0.93],
    cell = (k0: number, k1: number, v0: number, v1: number) => [
      patch(k0, v0),
      patch((k0 + k1) / 2, v0),
      patch(k1, v0),
      patch(k1, v1),
      patch((k0 + k1) / 2, v1),
      patch(k0, v1),
    ];
  for (let c = 0; c < seams.length - 1; c++)
    for (let r = 0; r < rows.length - 1; r++) {
      const [k0, k1, v0, v1] = [seams[c], seams[c + 1], rows[r], rows[r + 1]],
        dk = k1 - k0,
        dv = v1 - v0;
      if ((c + r) % 2)
        g.fillStyle(CLOTH.base, 0.8).fillPoints(cell(k0, k1, v0, v1), true);
      g.fillStyle(LINING.light, 0.2).fillPoints(
        cell(k0 + dk * 0.14, k1 - dk * 0.34, v0 + dv * 0.12, v1 - dv * 0.42),
        true,
      );
    }
  for (const [w, color, a, off] of [
    [2.6, QUILT.dark, 0.7, 0.9],
    [1.1, LINING.light, 0.75, 0],
  ]) {
    g.lineStyle(w, color, a);
    const seam = (pts: Pt[]) =>
      g.strokePoints(
        smoothLine(
          pts.map((p) => ({ x: p.x + off, y: p.y + off })),
          4,
        ),
      );
    for (const k of seams.slice(1, -1))
      seam([0.05, 0.35, 0.65, 0.92].map((v) => patch(k, v)));
    for (const v of rows.slice(1, -1))
      seam([0.05, 0.28, 0.52, 0.76, 0.96].map((k) => patch(k, v)));
  }
  // Its thickness along the near hem, and the folds that run up from it.
  const front = hem.slice(0, 26);
  g.fillStyle(QUILT.dark, 1).fillPoints(
    band(
      front.map((p) => ({ x: p.x, y: p.y - 1.6 })),
      () => 3.2,
    ),
    true,
  );
  g.lineStyle(1.3, LINING.base, 0.9).strokePoints(
    front.map((p) => ({ x: p.x, y: p.y - 3.8 })),
  );
  for (const [k, tilt, high] of [
    [0.8, -3, 13],
    [0.42, 2.5, 15],
    [0.16, 3, 10],
  ]) {
    const x = foot + wide * k,
      fold = smoothLine([
        at(x, near - 3),
        at(x + tilt * 0.3, near - high * 0.5),
        at(x + tilt, near - high),
      ]);
    g.fillStyle(INK, 0.4).fillPoints(
      band(fold, (t) => 4.2 * (1 - t)),
      true,
    );
    g.fillStyle(LINING.light, 0.5).fillPoints(
      band(
        fold.map((p) => ({ x: p.x - 2.6, y: p.y })),
        (t) => 2.2 * (1 - t),
      ),
      true,
    );
  }
  g.fillStyle(GOLD.base, 1);
  for (const [k, v, r] of [
    [0.4, 0.55, 5],
    [0.16, 0.53, 3.8],
    [0.62, 0.84, 4],
  ]) {
    const p = patch(k, v);
    g.fillPoints(star(p.x, p.y, r, 0.46), true);
  }
  // Turned back at the neck.
  g.fillStyle(INK, 0.3).fillPoints(
    band(
      across.map((p) => ({ x: p.x - h * 3.4, y: p.y + 1 })),
      () => 7,
    ),
    true,
  );
  form(
    g,
    band(across, (k) => 7 + 4 * Math.sin(k * Math.PI)),
    LINING,
    1.9,
  );
  // Creased where it folds over.
  g.lineStyle(1.2, INK, 0.35);
  for (const k of [0.3, 0.52, 0.76]) {
    const p = across[Math.round(k * (across.length - 1))];
    g.lineBetween(p.x - h * 3.4, p.y - 0.6, p.x + h * 1.6, p.y + 1.6);
  }
}

export const napTime: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 150, h: 116, feet: 0.82 },
  cues: [],
  full(behind, front, _t, _rich, body = USUAL) {
    const { head } = body,
      h = headSide(body),
      floor = Math.max(2, head.y + head.r * 0.72);
    // One plump pillow, under the head only: four corners out round it,
    // its sides pulled in between them and dented where the head lies.
    const w = head.r * 0.92 + 11,
      px = head.x + h * head.r * 0.3,
      py = floor - 5,
      at = (u: number, v: number): Pt => ({ x: px + h * u * w, y: py + v });
    groundShadow(behind, px, py + 15, w * 2.1, 1.5);
    form(
      behind,
      smoothLine(
        [
          at(-1.02, -17),
          at(-0.6, -14),
          at(0, -10),
          at(0.56, -15),
          at(1, -21),
          at(1.08, -18),
          at(0.97, -8),
          at(0.96, 6),
          at(1.12, 17),
          at(1.02, 20.5),
          at(0.5, 18),
          at(-0.3, 18.6),
          at(-1, 20),
          at(-1.02, -17),
        ],
        6,
      ),
      PILLOW,
      2.1,
    );
    // Its shaded underside, a seam of piping, and the head's own shade.
    behind
      .fillStyle(0x7d6cc0, 0.4)
      .fillPoints(
        [
          ...smoothLine([at(-1, 12), at(0.2, 11), at(0.92, 9), at(1.08, 17)]),
          ...smoothLine([at(1, 19), at(0.5, 16.8), at(-0.3, 17.4), at(-1, 19)]),
        ],
        true,
      );
    behind
      .lineStyle(1.2, 0x7d6cc0, 0.7)
      .strokePoints(
        smoothLine([
          at(0.94, -16),
          at(0.89, -7),
          at(0.88, 6),
          at(1, 15.4),
          at(0.5, 14.6),
          at(-0.3, 15),
          at(-1, 16),
        ]),
      );
    behind
      .fillStyle(INK, 0.22)
      .fillEllipse(head.x + h * 4, floor - 1, head.r * 1.9, 13);
    // Creases where it gives under them.
    behind.lineStyle(1.5, INK, 0.35);
    behind.strokePoints(smoothLine([at(0.98, -16), at(0.82, -9), at(0.7, -6)]));
    behind.strokePoints(smoothLine([at(1, 15), at(0.82, 10), at(0.62, 9.6)]));
    quilt(front, body, h, floor);
    // One snore bubble out of the mouth: the floor shows through it.
    const { mouth } = head,
      r = 11,
      by = mouth.y - 10,
      bx = mouth.x - h * 12;
    front.fillStyle(0xe8f8ff, 0.16).fillCircle(bx, by, r);
    front.lineStyle(2.6, 0x4f9fcc, 0.55).strokeCircle(bx, by, r);
    front.lineStyle(1.5, 0xc4ecff, 1).strokeCircle(bx, by, r);
    front
      .lineStyle(2.4, 0xffffff, 0.95)
      .strokePoints(arcOf(bx, by, r * 0.68, r * 0.68, 3.5, 4.5));
    front
      .fillStyle(0xffffff, 0.9)
      .fillCircle(bx + r * 0.42, by + r * 0.46, 1.4);
    front.lineStyle(1.3, 0x8fd0f2, 1).strokeCircle(mouth.x, mouth.y, 2.4);
    // The moon off his cap, and a star.
    const up = Math.max(-86, head.y - head.r - 20);
    form(front, crescent(head.x + h * 6, up, 9.5), GOLD, 1.8);
    form(front, star(head.x - h * 16, up - 3, 4.4, 0.46), GOLD, 1.3);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
