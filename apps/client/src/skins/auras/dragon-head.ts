import {
  drawsTriangles,
  put,
  shape,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { deg } from "./dragon-body";
import { CREAM, CREST, PAPER } from "./dragon-paper";
import { bead } from "./round";

/** How large it is drawn. */
const HEAD = 1.2;
/** The paper dragon's head, laid on its own tail, asleep: the middle of its
 *  skull at `p`, lifted a little by each `breath` in. */
export function sleepingHead(g: G, p: Pt, breath: number) {
  const few = drawsTriangles(g);
  const at = (x: number, y: number): Pt => ({
      x: p.x + x * HEAD,
      y: p.y + y * HEAD - breath,
    }),
    poly = (corners: Corner[], color: number) =>
      shape(g, put({ x: p.x, y: p.y - breath }, corners, HEAD), color),
    /** Paper points round it, longest behind. */
    mane = (grow: number, long: number, color: number, turn = 0) => {
      const N = few ? 7 : 13;
      for (let i = 0; i < N; i++) {
        const b = deg(118 + (i / (N - 1)) * 292 + turn),
          far = long + 3.4 * Math.max(0, -Math.cos(b)) + grow,
          to = (angle: number, r: number) =>
            at(Math.cos(angle) * r, Math.sin(angle) * r * 0.92 - 0.5);
        shape(g, [to(b - 0.3, 7), to(b, far), to(b + 0.3, 7)], color);
      }
    },
    horn = (side: number, grow: number, color: number) => {
      const root = at(side * 4.4, -6.4),
        mid = at(side * 7.6, -13),
        tip = at(side * 6.6, -19),
        prong = at(side * 12, -16.4);
      bar(g, root, mid, [1.5 + grow, 1.2 + grow], color);
      bar(g, mid, tip, [1.2 + grow, 0.5 + grow], color, grow);
      bar(g, mid, prong, [1.1 + grow, 0.4 + grow], color, grow);
    };
  mane(1.5, 14.4, CREST.ink);
  mane(0, 14, CREST.base);
  if (!few) mane(0, 11.4, CREST.shade, 11);
  for (const side of [-1, 1]) horn(side, 1.1, PAPER.ink);
  for (const side of [-1, 1]) horn(side, 0, CREAM.base);
  // Skull and muzzle: all the ink, then the paper.
  bead(g, at(0, 0), 11, PAPER.ink, { few: 9, high: 9.6 });
  bead(g, at(2, 4.8), 9.6, PAPER.ink, { few: 9, high: 6.4 });
  bead(g, at(0, 0), 9.8, PAPER.base, { few: 9, high: 8.4 });
  bead(g, at(-1.4, -3.2), 6.8, PAPER.lit, { few: 7, high: 4 });
  // Folds on its brow, a gold leaf between them.
  poly(
    [
      [-0.4, -8],
      [2.1, -4.8],
      [-0.2, -1.2],
      [-2.5, -4.8],
    ],
    PAPER.top,
  );
  bead(g, at(2, 4.8), 8.4, CREAM.shade, { few: 9, high: 5.2 });
  bead(g, at(1.8, 4), 7.8, CREAM.base, { few: 9, high: 4.2 });
  if (!few) bead(g, at(0.6, 2.4), 4.4, CREAM.lit, { high: 1.6 });
  for (const side of [-1, 1]) {
    // A nostril, a cheek, a shut eye and its lash.
    bead(g, at(2 + side * 2.2, 3), 0.8, PAPER.ink, { few: 4, high: 1 });
    bead(g, at(0.6 + side * 7.6, 3), 1.9, 0xff9b8a, { few: 5, high: 1.3 });
    const eye = [-2.3, -0.9, 0.9, 2.3].map((x, i) =>
      at(0.4 + side * 5 + x, -1.6 + (i === 1 || i === 2 ? 1.3 : 0)),
    );
    for (let i = 1; i < 4; i++)
      bar(g, eye[i - 1], eye[i], [0.7, 0.7], PAPER.ink, 0.3);
    bar(
      g,
      at(0.4 + side * 3, -4.6),
      at(0.4 + side * 7.2, -5),
      [0.8, 1.3],
      CREST.shade,
    );
  }
  // A paw tucked under its chin.
  bead(g, at(11.4, 9.4), 4.9, PAPER.ink, { few: 7, high: 3.9 });
  bead(g, at(11.4, 9.4), 3.7, PAPER.base, { few: 7, high: 2.7 });
  if (few) return;
  // What a match is too small to show: its toes, and its smile.
  bead(g, at(10.8, 8.5), 2.3, PAPER.lit, { high: 1.2 });
  for (const x of [8.8, 11.4, 14])
    bead(g, at(x, 11.7 - Math.abs(x - 11.4) * 0.2), 1.1, CREAM.base, {});
  const smile = [
    at(-1.4, 6.3),
    at(0.4, 7.3),
    at(2, 6.6),
    at(3.6, 7.3),
    at(5.4, 6.3),
  ];
  for (let i = 1; i < 5; i++)
    bar(g, smile[i - 1], smile[i], [0.45, 0.45], PAPER.ink, 0.2);
}
